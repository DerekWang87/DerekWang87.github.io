(function () {
  "use strict";

  var OPTOUT_KEY = "cedeno-analytics-optout";
  var ALLOWED = {
    page_view: 1,
    page_engaged: 1,
    lang_switch: 1,
    cta_click: 1,
    outbound_click: 1,
    contact_mailto_click: 1,
    form_start: 1,
    form_validation_error: 1,
    form_submit_attempt: 1,
    form_submit_result: 1,
    video_sound_toggle: 1,
    video_progress: 1,
    d2_hotspot_click: 1,
    d2_effector_select: 1,
    room_footprint_interact: 1,
    d2_subnav_click: 1,
    estimator_adjust: 1,
    estimator_form_open: 1,
    contact_intent_select: 1,
  };

  var EMAIL_RE = /@/;
  var PHONE_RE = /\+?\d[\d\s().-]{7,}/;

  var scriptEl = document.currentScript;
  var endpoint = (scriptEl && scriptEl.getAttribute("data-endpoint")) || "/api/collect";

  var params = new URLSearchParams(window.location.search || "");
  if (params.get("cedeno_optout") === "1") {
    try {
      localStorage.setItem(OPTOUT_KEY, "1");
    } catch (e) {}
  } else if (params.get("cedeno_optout") === "0") {
    try {
      localStorage.removeItem(OPTOUT_KEY);
    } catch (e) {}
  }

  var isOptedOut = false;
  try {
    isOptedOut = localStorage.getItem(OPTOUT_KEY) === "1";
  } catch (e) {}

  var host = (window.location.hostname || "").toLowerCase();
  var proto = window.location.protocol || "";
  var isDebugHost =
    proto === "file:" ||
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".github.io");
  var mode = isDebugHost ? "debug" : "live";
  var showDebugHud = params.get("cedeno_debug") === "1";

  if (!window.__cedenoAnalyticsEvents) {
    window.__cedenoAnalyticsEvents = [];
  }

  function cleanStr(val, maxLen) {
    if (val == null) return "";
    var s = String(val).replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLen || 120);
    if (EMAIL_RE.test(s) || PHONE_RE.test(s)) return "";
    return s;
  }

  function sanitizeProps(raw) {
    if (!raw || typeof raw !== "object") return {};
    var out = {};
    var keys = Object.keys(raw);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var v = raw[k];
      if (typeof v === "boolean" || (typeof v === "number" && isFinite(v))) {
        out[k] = v;
      } else if (typeof v === "string") {
        var c = cleanStr(v, 120);
        if (c !== "") out[k] = c;
      }
    }
    return out;
  }

  function getLang() {
    var p = window.location.pathname || "/";
    if (p.indexOf("/de/") === 0 || p === "/de") return "de";
    if (p.indexOf("/en/") === 0 || p === "/en") return "en";
    var dl = (document.documentElement.lang || "").toLowerCase();
    return dl.indexOf("de") === 0 ? "de" : "en";
  }

  function getPageGroup(p) {
    if (p === "/" || p === "/en/" || p === "/de/") return "home";
    if (/^\/(en|de)\/d2\/?$/.test(p)) return "d2";
    if (/^\/(en|de)\/d2\//.test(p)) return "d2_tech";
    if (/^\/(en|de)\/solutions\//.test(p)) return "solutions";
    if (/^\/(en|de)\/experience\//.test(p)) return "experience";
    if (/^\/(en|de)\/partner\//.test(p)) return "partner";
    if (/^\/(en|de)\/resources\//.test(p)) return "resources";
    if (/^\/(en|de)\/(company|why-us)\//.test(p)) return "company";
    if (/^\/(en|de)\/contact\//.test(p)) return "contact";
    return "legal";
  }

  function getViewportBucket() {
    var w = window.innerWidth || 1024;
    if (w < 768) return "mobile";
    if (w < 1024) return "tablet";
    return "desktop";
  }

  function detectAiEngine(refHost) {
    if (!refHost) return "none";
    if (refHost === "chatgpt.com" || refHost === "chat.openai.com") return "chatgpt";
    if (refHost === "perplexity.ai" || refHost.endsWith(".perplexity.ai")) return "perplexity";
    if (refHost === "claude.ai") return "claude";
    if (refHost === "gemini.google.com") return "gemini";
    if (refHost === "copilot.microsoft.com") return "copilot";
    if (refHost === "you.com" || refHost === "phind.com" || refHost === "kagi.com") return "other_ai";
    return "none";
  }

  function classifyChannel(refHost, aiEngine, utmMedium) {
    var m = (utmMedium || "").toLowerCase();
    if (m === "qr") return "qr_offline";
    if (m === "outbound" || m === "email" || m === "dm") return "outbound";
    if (aiEngine !== "none") return "ai_search";
    if (refHost && /(google|bing|duckduckgo|ecosia|qwant|yahoo|baidu|yandex)\./i.test(refHost)) {
      return "organic_search";
    }
    if (
      m === "social" ||
      (refHost && /(linkedin|instagram|youtube|facebook|x\.com|twitter|t\.co|tiktok)\./i.test(refHost))
    ) {
      return "social";
    }
    if (refHost) return "referral";
    return "direct";
  }

  function initAttribution() {
    var refHost = "";
    try {
      if (document.referrer) {
        var u = new URL(document.referrer);
        if (u.hostname && u.hostname !== host) {
          refHost = u.hostname.toLowerCase();
        }
      }
    } catch (e) {}

    var utmSource = cleanStr(params.get("utm_source"), 80);
    var utmMedium = cleanStr(params.get("utm_medium"), 80);
    var utmCampaign = cleanStr(params.get("utm_campaign"), 80);
    var utmContent = cleanStr(params.get("utm_content"), 80);
    var aiEngine = detectAiEngine(refHost);
    var channelGroup = classifyChannel(refHost, aiEngine, utmMedium);

    return {
      entry_path: cleanStr(window.location.pathname || "/", 160),
      entry_lang: getLang(),
      referrer_domain: cleanStr(refHost, 120),
      ai_engine: aiEngine,
      channel_group: channelGroup,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      utm_content: utmContent,
      touched_estimator: false,
      demo_type: "",
    };
  }

  var attr = initAttribution();

  var hudListEl = null;
  var hudCountEl = null;
  function updateDebugHud(ev) {
    if (!showDebugHud) return;
    if (!hudListEl) mountDebugHud();
    if (!hudListEl) return;
    if (hudCountEl) {
      hudCountEl.textContent = String(window.__cedenoAnalyticsEvents.length);
    }
    var item = document.createElement("div");
    item.style.cssText = "padding:3px 0;border-bottom:1px solid rgba(255,255,255,0.1);font-size:11px;word-break:break-word;";
    item.textContent = ev.event_name + " " + JSON.stringify(ev.props || {});
    hudListEl.insertBefore(item, hudListEl.firstChild);
    while (hudListEl.children.length > 8) {
      hudListEl.removeChild(hudListEl.lastChild);
    }
  }

  function mountDebugHud() {
    if (!showDebugHud || !document.body || document.getElementById("cedeno-analytics-debug")) return;
    var wrap = document.createElement("div");
    wrap.id = "cedeno-analytics-debug";
    wrap.style.cssText =
      "position:fixed;bottom:14px;left:14px;z-index:99999;background:rgba(12,18,28,0.94);color:#e2e8f0;font-family:ui-monospace,monospace;font-size:12px;border:1px solid rgba(255,255,255,0.2);border-radius:10px;padding:8px 10px;max-width:340px;box-shadow:0 8px 24px rgba(0,0,0,0.35);";

    var header = document.createElement("div");
    header.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;";
    header.innerHTML =
      '<span><strong>Cedeno Analytics</strong> (' +
      mode +
      ') · <span id="cedeno-dbg-cnt">0</span></span>';

    var btnWrap = document.createElement("span");
    var toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.textContent = "−";
    toggleBtn.style.cssText = "background:none;border:none;color:#94a3b8;cursor:pointer;font-size:14px;padding:0 4px;";
    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "×";
    closeBtn.style.cssText = "background:none;border:none;color:#94a3b8;cursor:pointer;font-size:14px;padding:0 4px;";
    btnWrap.appendChild(toggleBtn);
    btnWrap.appendChild(closeBtn);
    header.appendChild(btnWrap);

    var list = document.createElement("div");
    list.style.cssText = "margin-top:6px;max-height:180px;overflow:auto;";

    toggleBtn.addEventListener("click", function () {
      var hidden = list.style.display === "none";
      list.style.display = hidden ? "block" : "none";
      toggleBtn.textContent = hidden ? "−" : "+";
    });
    closeBtn.addEventListener("click", function () {
      wrap.remove();
    });

    wrap.appendChild(header);
    wrap.appendChild(list);
    document.body.appendChild(wrap);
    hudListEl = list;
    hudCountEl = document.getElementById("cedeno-dbg-cnt");
  }

  function sendPayload(payload) {
    var body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      try {
        var blob = new Blob([body], { type: "application/json" });
        if (navigator.sendBeacon(endpoint, blob)) return;
      } catch (e) {}
    }
    if (window.fetch) {
      fetch(endpoint, {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: body,
      }).catch(function () {});
    }
  }

  function track(eventName, props) {
    if (isOptedOut || !ALLOWED[eventName]) return;
    var path = cleanStr(window.location.pathname || "/", 160) || "/";
    var ev = {
      event_name: eventName,
      ts: Date.now(),
      page_path: path,
      page_group: getPageGroup(path),
      lang: getLang(),
      viewport_bucket: getViewportBucket(),
      channel_group: attr.channel_group || "direct",
      ai_engine: attr.ai_engine || "none",
      referrer_domain: attr.referrer_domain || "",
      utm_source: attr.utm_source || "",
      utm_medium: attr.utm_medium || "",
      utm_campaign: attr.utm_campaign || "",
      utm_content: attr.utm_content || "",
      props: sanitizeProps(props),
    };

    window.__cedenoAnalyticsEvents.push(ev);
    if (mode === "debug") {
      if (window.console && console.debug) {
        console.debug("[CedenoAnalytics]", ev.event_name, ev.props);
      }
    } else {
      sendPayload(ev);
    }
    updateDebugHud(ev);
  }

  function getAttributionSummary() {
    return {
      channel_group: attr.channel_group || "direct",
      ai_engine: attr.ai_engine || "none",
      referrer_domain: attr.referrer_domain || "",
      utm_source: attr.utm_source || "",
      utm_medium: attr.utm_medium || "",
      utm_campaign: attr.utm_campaign || "",
      entry_path: attr.entry_path || "/",
      entry_lang: attr.entry_lang || "en",
      touched_estimator: Boolean(attr.touched_estimator),
      demo_type: attr.demo_type || "",
    };
  }

  function markEstimatorTouched() {
    if (!attr.touched_estimator) {
      attr.touched_estimator = true;
    }
  }

  function setDemoType(val) {
    var c = cleanStr(val, 40);
    if (c) {
      attr.demo_type = c;
    }
  }

  function getOptOutState() {
    return isOptedOut;
  }

  function refreshOptOutControls() {
    var btns = document.querySelectorAll("[data-analytics-optout-toggle]");
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      var bLang = (btn.getAttribute("data-optout-lang") || getLang() || "en").toLowerCase().indexOf("de") === 0 ? "de" : "en";
      btn.setAttribute("aria-pressed", isOptedOut ? "true" : "false");
      if (bLang === "de") {
        btn.textContent = isOptedOut ? "Anonyme Messung aktivieren" : "Anonyme Messung deaktivieren";
      } else {
        btn.textContent = isOptedOut ? "Enable anonymous measurement" : "Disable anonymous measurement";
      }
    }
    var statuses = document.querySelectorAll("[data-analytics-optout-status]");
    for (var j = 0; j < statuses.length; j++) {
      var st = statuses[j];
      var sLang = (st.getAttribute("data-optout-lang") || getLang() || "en").toLowerCase().indexOf("de") === 0 ? "de" : "en";
      if (sLang === "de") {
        st.textContent = isOptedOut
          ? "Status: Opt-out aktiv (Messung in diesem Browser deaktiviert)."
          : "Status: Die anonyme, cookiefreie Messung ist derzeit aktiv.";
      } else {
        st.textContent = isOptedOut
          ? "Status: Opt-out active (measurement disabled in this browser)."
          : "Status: Anonymous cookieless measurement is currently active.";
      }
    }
  }

  function setOptOut(flag) {
    var next = Boolean(flag);
    isOptedOut = next;
    try {
      if (next) {
        localStorage.setItem(OPTOUT_KEY, "1");
      } else {
        localStorage.removeItem(OPTOUT_KEY);
      }
    } catch (e) {}
    refreshOptOutControls();
    return isOptedOut;
  }

  window.CedenoAnalytics = {
    track: track,
    getAttributionSummary: getAttributionSummary,
    markEstimatorTouched: markEstimatorTouched,
    setDemoType: setDemoType,
    isOptedOut: getOptOutState,
    setOptOut: setOptOut,
    mode: mode,
  };

  // --- Engagement & Scroll Tracking (E02) ---
  var visibleMs = 0;
  var lastVisibleStart = document.visibilityState === "hidden" ? null : Date.now();
  var maxScrollPct = 0;
  var engagedSent = false;

  function updateScroll() {
    var doc = document.documentElement;
    var h = (doc.scrollHeight || 0) - (window.innerHeight || 0);
    if (h <= 0) {
      maxScrollPct = Math.max(maxScrollPct, 100);
      return;
    }
    var pct = Math.min(100, Math.round(((window.scrollY || 0) / h) * 100));
    if (pct > maxScrollPct) maxScrollPct = pct;
  }

  function getScrollBucket(pct) {
    if (pct >= 90) return 90;
    if (pct >= 75) return 75;
    if (pct >= 50) return 50;
    if (pct >= 25) return 25;
    return 0;
  }

  function getDurationBucket(sec) {
    if (sec >= 120) return "120+";
    if (sec >= 60) return "60-119";
    if (sec >= 30) return "30-59";
    if (sec >= 15) return "15-29";
    return "0-14";
  }

  function flushEngaged() {
    if (engagedSent) return;
    engagedSent = true;
    if (lastVisibleStart !== null) {
      visibleMs += Date.now() - lastVisibleStart;
      lastVisibleStart = null;
    }
    updateScroll();
    track("page_engaged", {
      duration_bucket: getDurationBucket(Math.round(visibleMs / 1000)),
      max_scroll_pct: getScrollBucket(maxScrollPct),
    });
  }

  window.addEventListener("scroll", updateScroll, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      if (lastVisibleStart !== null) {
        visibleMs += Date.now() - lastVisibleStart;
        lastVisibleStart = null;
      }
      flushEngaged();
    } else {
      lastVisibleStart = Date.now();
    }
  });
  window.addEventListener("pagehide", flushEngaged);

  // --- DOM Ready & Delegated Listeners ---
  function onReady() {
    if (showDebugHud) mountDebugHud();
    refreshOptOutControls();
    track("page_view", {
      is_entry: (window.CedenoAnalytics && window.__cedenoAnalyticsEvents.length === 0) || false,
      hash_intent: cleanStr((window.location.hash || "").replace(/^#/, ""), 60),
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }

  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

  function propagateUtmsToLink(anchor) {
    if (!anchor || !anchor.getAttribute) return;
    var rawHref = anchor.getAttribute("href");
    if (!rawHref) return;
    var lower = rawHref.trim().toLowerCase();
    if (lower.indexOf("mailto:") === 0 || lower.indexOf("tel:") === 0 || lower.indexOf("javascript:") === 0 || rawHref.charAt(0) === "#") {
      return;
    }
    var hasUtm = false;
    for (var i = 0; i < UTM_KEYS.length; i++) {
      if (params.get(UTM_KEYS[i])) {
        hasUtm = true;
        break;
      }
    }
    if (!hasUtm) return;
    try {
      var targetUrl = new URL(anchor.href, window.location.href);
      if (targetUrl.origin !== window.location.origin) return;
      if (targetUrl.pathname === window.location.pathname && targetUrl.hash && rawHref.indexOf("#") === 0) return;
      var changed = false;
      for (var j = 0; j < UTM_KEYS.length; j++) {
        var k = UTM_KEYS[j];
        var v = params.get(k);
        if (v && !targetUrl.searchParams.has(k)) {
          targetUrl.searchParams.set(k, v);
          changed = true;
        }
      }
      if (changed) {
        anchor.href = targetUrl.toString();
      }
    } catch (err) {}
  }

  document.addEventListener("click", function (e) {
    var target = e.target && e.target.closest ? e.target : null;
    if (!target) return;

    var optoutBtn = target.closest("[data-analytics-optout-toggle]");
    if (optoutBtn) {
      setOptOut(!getOptOutState());
      return;
    }

    var navLink = target.closest("a[href]");
    if (navLink) {
      propagateUtmsToLink(navLink);
    }

    // E03: lang_switch
    var langBtn = target.closest(".language-switch .lang-button[data-lang]");
    if (langBtn) {
      track("lang_switch", {
        from_lang: getLang(),
        to_lang: cleanStr(langBtn.getAttribute("data-lang"), 8),
      });
      return;
    }

    // E06: contact_mailto_click
    var mailtoEl = target.closest('a[href^="mailto:"]');
    if (mailtoEl) {
      var placement = "inline";
      if (mailtoEl.closest("header, .site-header")) placement = "header";
      else if (mailtoEl.closest("footer, .site-footer")) placement = "footer";
      else if (mailtoEl.closest(".contact-card, .contact-info-card")) placement = "contact_card";
      else if (getPageGroup(window.location.pathname) === "legal") placement = "legal";
      track("contact_mailto_click", { placement: placement });
      return;
    }

    // E05: outbound_click
    var extLink = target.closest('a[href^="http"]');
    if (extLink) {
      try {
        var u = new URL(extLink.href);
        if (u.hostname && !/^(www\.)?cedeno-tech\.de$/i.test(u.hostname) && u.hostname !== host) {
          var oType = "other";
          if (u.hostname.indexOf("thespa.belbo.com") !== -1) oType = "estrel_belbo_booking";
          else if (u.hostname.indexOf("linkedin.com") !== -1) oType = "social_linkedin";
          else if (u.hostname.indexOf("instagram.com") !== -1) oType = "social_instagram";
          else if (u.hostname.indexOf("youtube.com") !== -1 || u.hostname.indexOf("youtu.be") !== -1) oType = "social_youtube";
          track("outbound_click", { outbound_type: oType, target_host: cleanStr(u.hostname, 80) });
        }
      } catch (err) {}
    }

    // E04: cta_click
    var ctaEl = target.closest('[data-track="cta"], .nav-cta');
    if (ctaEl) {
      var ctaId = ctaEl.getAttribute("data-track-id") || (ctaEl.classList.contains("nav-cta") ? "nav_cta" : "cta");
      var ctaPos = ctaEl.getAttribute("data-track-pos") || (ctaEl.closest("header") ? "header" : "body");
      var targetPath = "";
      if (ctaEl.tagName === "A" && ctaEl.getAttribute("href")) {
        targetPath = cleanStr(ctaEl.getAttribute("href").split("?")[0], 100);
      }
      track("cta_click", { cta_id: ctaId, cta_pos: ctaPos, target_path: targetPath });
    }

    // E16: d2_subnav_click
    var subnavLink = target.closest(".d2-subnav a, .d2-tech-nav a");
    if (subnavLink) {
      track("d2_subnav_click", {
        nav_target: cleanStr(subnavLink.getAttribute("href") || subnavLink.textContent, 80),
        is_mobile_menu: Boolean(subnavLink.closest(".mobile-nav, .nav-drawer")),
      });
    }

    // E19a: contact_intent_select (intent tab)
    var intentTab = target.closest("[data-intent]");
    if (intentTab) {
      track("contact_intent_select", {
        control_type: "intent_tab",
        value: cleanStr(intentTab.getAttribute("data-intent"), 40),
      });
    }
  });

  // E19b: contact_intent_select (demo_type radio)
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t && t.name === "demo_type") {
      setDemoType(t.value);
      track("contact_intent_select", {
        control_type: "demo_card",
        value: cleanStr(t.value, 40),
      });
    }
  });

  // E07: form_start (once per form instance)
  var startedForms = new WeakSet();
  function handleFormStart(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var form = t.closest("#lead-form, [data-estimator-form]");
    if (!form || startedForms.has(form)) return;
    startedForms.add(form);
    var formKind = form.getAttribute("data-form-kind") || (form.hasAttribute("data-estimator-form") ? "estimator" : "contact");
    track("form_start", {
      form_kind: cleanStr(formKind, 24),
      first_field: cleanStr(t.name || t.id || "unknown", 40),
    });
  }
  document.addEventListener("focusin", handleFormStart);
  document.addEventListener("input", handleFormStart);
})();
