(function (root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }

  if (root) {
    root.CedenoLeadCapture = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  const ENDPOINT = "/api/lead";
  const FIRST_TOUCH_KEY = "cedeno-first-touch";

  function clean(value) {
    return String(value == null ? "" : value).trim();
  }

  function readFirstTouchSummary() {
    try {
      if (typeof sessionStorage === "undefined") return "";
      const raw = sessionStorage.getItem(FIRST_TOUCH_KEY);
      if (!raw) return "";
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return "";
      const parts = [];
      ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach((key) => {
        const val = clean(parsed[key]);
        if (val) parts.push(`${key}=${val}`);
      });
      const ref = clean(parsed.referrer);
      if (ref) parts.push(`ref=${ref}`);
      return parts.join("&");
    } catch {
      return "";
    }
  }

  function buildSourceWithAttribution(rawSource) {
    const base = clean(rawSource);
    const ft = readFirstTouchSummary();
    if (!ft) return base;
    if (base.includes("ft[")) return base;
    return base ? `${base} | ft[${ft}]` : `ft[${ft}]`;
  }

  function buildMessageWithPartnerDetails(source) {
    const baseMessage = clean(source.message);
    const extras = [];
    const companyWebsite = clean(source.company_website);
    const targetTerritory = clean(source.target_territory);
    const customerBase = clean(source.customer_base);

    if (companyWebsite) extras.push(`Website: ${companyWebsite}`);
    if (targetTerritory) extras.push(`Target Territory: ${targetTerritory}`);
    if (customerBase) extras.push(`Primary Customer Base: ${customerBase}`);

    if (!extras.length) return baseMessage;
    return baseMessage
      ? `${extras.join(" | ")} | Notes: ${baseMessage}`
      : extras.join(" | ");
  }

  function buildLeadPayload(fields, context) {
    const source = fields || {};
    const page = context || {};

    return {
      name: clean(source.name),
      email: clean(source.email),
      company: clean(source.company),
      country_city: clean(source.country_city),
      type: clean(source.type),
      product: clean(source.product),
      phone: clean(source.phone),
      company_website: clean(source.company_website),
      target_territory: clean(source.target_territory),
      customer_base: clean(source.customer_base),
      message: buildMessageWithPartnerDetails(source),
      website: clean(source.website),
      form_kind: clean(page.formKind || source.form_kind) || "contact",
      estimator: page.estimator || source.estimator || null,
      language: clean(page.language) === "de" ? "de" : "en",
      source: buildSourceWithAttribution(page.source)
    };
  }

  async function submitLead(payload, fetchImpl) {
    const send = fetchImpl || fetch;
    const res = await send(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    });

    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (!res.ok || !data || data.ok !== true) {
      const errMsg =
        (data && data.error) ||
        `Submission failed with HTTP ${res.status}`;
      const err = new Error(errMsg);
      err.status = res.status;
      err.fields = (data && data.fields) || [];
      throw err;
    }

    return data;
  }

  return {
    ENDPOINT,
    buildLeadPayload,
    submitLead
  };
});
