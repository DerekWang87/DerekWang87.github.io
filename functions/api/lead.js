/**
 * Cloudflare Pages Function: POST /api/lead
 * Same-origin verifiable lead capture proxy with validation, sanitisation,
 * per-isolate rate limiting, honeypot protection, and upstream confirmation.
 */

const DEFAULT_UPSTREAM_URL =
  "https://script.google.com/macros/s/AKfycbwh_jfTdW4ni21YRDG4NMo40ZFqNE9xVPkUNZdJYuamfpMxaJ6XMS6g_s4HL8ZoBEdUaA/exec";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const MAX_BODY_BYTES = 16 * 1024;
const rateBuckets = new Map();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function cleanText(value, maxLen) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLen);
}

function getClientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function isRateLimited(ip) {
  const now = Date.now();
  const entry = rateBuckets.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_MAX_REQUESTS;
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: "POST, OPTIONS",
      "Cache-Control": "no-store",
    },
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const contentLength = Number(request.headers.get("Content-Length") || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: "Payload too large." }, 413);
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ ok: false, error: "Unable to read request body." }, 400);
  }

  if (rawBody.length > MAX_BODY_BYTES) {
    return jsonResponse({ ok: false, error: "Payload too large." }, 413);
  }

  let data;
  try {
    data = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON payload." }, 400);
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return jsonResponse({ ok: false, error: "Invalid request structure." }, 400);
  }

  // Honeypot field: silently accept spam traps without forwarding
  if (cleanText(data.website, 200)) {
    return jsonResponse({ ok: true, id: "ignored" }, 200);
  }

  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return jsonResponse(
      { ok: false, error: "Too many requests. Please try again shortly." },
      429
    );
  }

  const name = cleanText(data.name, 120);
  const email = cleanText(data.email, 160);
  const company = cleanText(data.company, 160);
  const countryCity = cleanText(data.country_city, 160);
  const type = cleanText(data.type, 120);
  const product = cleanText(data.product, 160);
  const phone = cleanText(data.phone, 60);
  const message = cleanText(data.message, 2000);
  const language = data.language === "de" ? "de" : "en";
  const source = cleanText(data.source, 400);
  const allowedKinds = new Set(["contact", "partner", "estimator"]);
  const formKind = allowedKinds.has(data.form_kind) ? data.form_kind : "contact";

  const invalidFields = [];
  if (name.length < 2) invalidFields.push("name");
  if (!EMAIL_RE.test(email)) invalidFields.push("email");
  if (invalidFields.length > 0) {
    return jsonResponse(
      { ok: false, error: "Please check required fields.", fields: invalidFields },
      400
    );
  }

  const leadId =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `lead_${Date.now()}`;
  const submittedAt = new Date().toISOString();

  const estimatorSummary =
    data.estimator && typeof data.estimator === "object"
      ? cleanText(JSON.stringify(data.estimator), 600)
      : "";

  const upstreamPayload = new URLSearchParams({
    lead_id: leadId,
    submitted_at: submittedAt,
    form_kind: formKind,
    name,
    email,
    company,
    country_city: countryCity,
    type,
    product,
    phone,
    message: estimatorSummary
      ? `${message}${message ? " | " : ""}Estimator: ${estimatorSummary}`.slice(0, 2000)
      : message,
    language,
    source,
    status: "new",
  });

  const upstreamUrl = env?.LEAD_WEBHOOK_URL || DEFAULT_UPSTREAM_URL;
  let upstreamOk = false;

  try {
    const upstreamRes = await fetch(upstreamUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      },
      body: upstreamPayload.toString(),
      redirect: "follow",
    });
    upstreamOk = upstreamRes.ok;
  } catch (err) {
    console.error("Upstream lead forward error", err);
    upstreamOk = false;
  }

  if (!upstreamOk) {
    return jsonResponse(
      {
        ok: false,
        error: "Unable to confirm submission. Please retry or email info@cedeno-tech.de.",
      },
      502
    );
  }

  // Optional immediate owner notification via Resend when configured in Pages env
  if (env?.RESEND_API_KEY && env?.NOTIFY_EMAIL) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: env.NOTIFY_FROM || "Cedeno Website <noreply@cedeno-tech.de>",
          to: [env.NOTIFY_EMAIL],
          reply_to: email,
          subject: `[Cedeno ${formKind.toUpperCase()}] ${name}${company ? ` (${company})` : ""}`,
          text: [
            `Lead ID: ${leadId}`,
            `Submitted: ${submittedAt}`,
            `Form: ${formKind} (${language.toUpperCase()})`,
            `Name: ${name}`,
            `Email: ${email}`,
            company ? `Company: ${company}` : "",
            countryCity ? `Country/City: ${countryCity}` : "",
            type ? `Organisation Type: ${type}` : "",
            product ? `Main Interest: ${product}` : "",
            phone ? `Phone: ${phone}` : "",
            message ? `Message: ${message}` : "",
            estimatorSummary ? `Estimator: ${estimatorSummary}` : "",
            source ? `Source URL: ${source}` : "",
          ]
            .filter(Boolean)
            .join("\n"),
        }),
      });
    } catch (notifyErr) {
      console.error("Optional email notification error", notifyErr);
    }
  }

  return jsonResponse({ ok: true, id: leadId }, 200);
}
