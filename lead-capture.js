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

  function clean(value) {
    return String(value == null ? "" : value).trim();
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
      message: clean(source.message),
      website: clean(source.website),
      form_kind: clean(page.formKind || source.form_kind) || "contact",
      estimator: page.estimator || source.estimator || null,
      attribution:
        page.attribution ||
        source.attribution ||
        (typeof window !== "undefined" &&
        window.CedenoAnalytics &&
        typeof window.CedenoAnalytics.getAttributionSummary === "function"
          ? window.CedenoAnalytics.getAttributionSummary()
          : null),
      language: clean(page.language) === "de" ? "de" : "en",
      source: clean(page.source)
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
