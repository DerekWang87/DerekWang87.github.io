/* ── Wave 1: Cookie-less First-Touch UTM & Referrer Attribution (sessionStorage) ── */
(function initFirstTouchAttribution() {
  const storageKey = "cedeno-first-touch";
  try {
    if (sessionStorage.getItem(storageKey)) return;
  } catch {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const utm_source = (params.get("utm_source") || "").trim();
  const utm_medium = (params.get("utm_medium") || "").trim();
  const utm_campaign = (params.get("utm_campaign") || "").trim();
  const utm_content = (params.get("utm_content") || "").trim();

  let referrer = "";
  if (document.referrer) {
    try {
      const refUrl = new URL(document.referrer);
      if (refUrl.origin !== window.location.origin) {
        referrer = `${refUrl.hostname}${refUrl.pathname}`.slice(0, 160);
      }
    } catch {
      referrer = "";
    }
  }

  if (!utm_source && !utm_medium && !utm_campaign && !utm_content && !referrer) {
    return;
  }

  const record = {
    utm_source,
    utm_medium,
    utm_campaign,
    utm_content,
    referrer,
    landing_path: window.location.pathname,
    captured_at: new Date().toISOString()
  };

  try {
    sessionStorage.setItem(storageKey, JSON.stringify(record));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
})();

const body = document.body;
const isLegalPage = body.classList.contains("legal-page");
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
const glow = document.querySelector(".cursor-glow");
const langButtons = document.querySelectorAll(".lang-button");
const langLinks = document.querySelectorAll("a.lang-link");
const pathLangMatch = window.location.pathname.match(/^\/(en|de)(?:\/|$)/);
let currentLang = pathLangMatch
  ? pathLangMatch[1]
  : ((document.documentElement.lang || "").toLowerCase().startsWith("de") ? "de" : "en");

function isGermanPage() {
  const htmlLang = (document.documentElement.lang || "").toLowerCase();
  return htmlLang.startsWith("de") || /^\/de(?:\/|$)/.test(window.location.pathname) || currentLang === "de";
}

const dictionary = {
  en: {
    menuOpen: "Menu",
    menuClose: "Close",
    formButton: "Submit Enquiry",
    formSubmitting: "Sending...",
    leadSaved: (name) => `Thank you, ${name}. A member of our team will review your enquiry and contact you directly.`,
    leadErrorHtml:
      'We could not confirm delivery right now. Your inputs have been preserved — please retry or email <a href="mailto:info@cedeno-tech.de">info@cedeno-tech.de</a>.',
    validation: {
      nameRequired: "Please enter your name.",
      emailRequired: "Please enter your email address.",
      emailInvalid: "Please enter a valid email address.",
      companyRequired: "Please enter your company or organisation.",
      countryCityRequired: "Please enter your country and city.",
      typeRequired: "Please select an organisation or partner type.",
      productRequired: "Please select your main interest."
    }
  },
  de: {
    menuOpen: "Menü",
    menuClose: "Schließen",
    formButton: "Anfrage senden",
    formSubmitting: "Wird gesendet...",
    leadSaved: (name) => `Vielen Dank, ${name}. Ein Mitglied unseres Teams prüft Ihre Anfrage und meldet sich direkt bei Ihnen.`,
    leadErrorHtml:
      'Die Übermittlung konnte derzeit nicht bestätigt werden. Ihre Eingaben bleiben erhalten — bitte versuchen Sie es erneut oder schreiben Sie an <a href="mailto:info@cedeno-tech.de">info@cedeno-tech.de</a>.',
    validation: {
      nameRequired: "Bitte geben Sie Ihren Namen ein.",
      emailRequired: "Bitte geben Sie Ihre geschäftliche E-Mail-Adresse ein.",
      emailInvalid: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      companyRequired: "Bitte geben Sie Ihr Unternehmen oder Ihre Organisation ein.",
      countryCityRequired: "Bitte geben Sie Land und Stadt ein.",
      typeRequired: "Bitte wählen Sie eine Organisations- oder Partnerart aus.",
      productRequired: "Bitte wählen Sie Ihr Hauptanliegen aus."
    }
  }
};

function getUiCopy() {
  const activeLang = isGermanPage() ? "de" : "en";
  return dictionary[activeLang] || dictionary.en;
}

navToggle?.addEventListener("click", () => {
  const open = body.classList.toggle("nav-open");
  const copy = getUiCopy();
  navToggle.textContent = open ? copy.menuClose : copy.menuOpen;
});

nav?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    body.classList.remove("nav-open");
    if (navToggle) navToggle.textContent = getUiCopy().menuOpen;
  }
});

window.addEventListener("pointermove", (event) => {
  if (!glow) return;
  glow.style.setProperty("--x", `${event.clientX}px`);
  glow.style.setProperty("--y", `${event.clientY}px`);
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.02, rootMargin: "0px 0px -12px 0px" }
);

(function initScrollReveal() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const blockSelectors = [
    ".page-hero",
    ".section-head",
    ".airy-head",
    ".wide-figure",
    ".d2-overview-showcase",
    ".effector-carousel",
    ".home-video-showcase",
    ".home-berlin-preview",
    ".berlin-live-card",
    ".scenarios-rail-head",
    ".home-testimonials-head",
    ".spec-showcase",
    ".spec-group",
    ".airy-split",
    ".split-feature",
    ".privacy-callout",
    ".placeholder-note",
    ".table-wrap",
    ".note-block",
    ".quote-form",
    ".cta-band"
  ];

  const staggerGroups = [
    ".airy-metrics",
    ".card-grid",
    ".solution-cards",
    ".airy-grid-3",
    ".airy-grid-4",
    ".airy-points",
    ".d2-overview-grid",
    ".imitation-grid",
    ".pilot-metrics",
    ".scorecard-grid",
    ".brochure-strip",
    ".scenarios-rail",
    ".home-testimonials-grid",
    ".spec-kpi-grid",
    ".route-grid",
    ".step-list",
    ".doc-list",
    ".faq-list"
  ];

  document.querySelectorAll(blockSelectors.join(",")).forEach((el) => {
    el.classList.add("reveal");
  });

  document.querySelectorAll(staggerGroups.join(",")).forEach((group) => {
    Array.from(group.children).forEach((child, index) => {
      child.classList.add("reveal");
      const delay = Math.min(index, 5) * 90;
      child.style.setProperty("--reveal-delay", `${delay}ms`);
    });
  });

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
})();

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (node && value) node.textContent = value;
}

function applyLanguage(lang, persist = true) {
  const nextLang = dictionary[lang] ? lang : "en";
  const copy = dictionary[nextLang];
  currentLang = nextLang;
  if (persist) {
    try {
      localStorage.setItem("cedeno-lang", nextLang);
    } catch {}
  }
  document.documentElement.lang = nextLang;
  langButtons.forEach((button) => {
    const active = button.dataset.lang === nextLang;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });

  setText(".nav-toggle", body.classList.contains("nav-open") ? copy.menuClose : copy.menuOpen);
  clearFormValidity();
}

if (!isLegalPage) {
  langButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetLang = button.dataset.lang || "en";
      try {
        localStorage.setItem("cedeno-lang", targetLang);
      } catch {}
      if (pathLangMatch) {
        const nextPath = window.location.pathname.replace(/^\/(en|de)(?=\/|$)/, `/${targetLang}`);
        if (nextPath !== window.location.pathname) {
          window.location.href = nextPath + window.location.search + window.location.hash;
          return;
        }
      }
      applyLanguage(targetLang, true);
    });
  });

  langLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetLang = link.dataset.lang || (/^\/de(?:\/|$)/.test(link.pathname) ? "de" : "en");
      try {
        localStorage.setItem("cedeno-lang", targetLang);
      } catch {}
    });
  });

  applyLanguage(currentLang, false);
}

/* ── Deterministic ?intent= & [data-intent] Contact / Partner Form Routing ── */
(function initFormIntentRouting() {
  const interestSelect = document.querySelector('#lead-form select[name="product"]');
  const enquirySection = document.querySelector("#enquiry");

  const intentToOptions = {
    "video-intro": ["15-Min Video Walkthrough", "15-Min.-Video-Walkthrough"],
    "berlin-demo": ["Berlin Live Demo (THE Spa)", "Live-Demo Berlin (THE Spa)"],
    demo: ["Berlin Live Demo (THE Spa)", "Live-Demo Berlin (THE Spa)"],
    fibo: ["FIBO Meeting", "FIBO-Termin"],
    discuss: ["Discuss a Venue Project", "Standortprojekt besprechen"],
    estimator: ["Business Case Estimate", "Wirtschaftlichkeitsberechnung"],
    partner: ["Partnership", "Partnerschaft"],
    support: ["Support", "Bestandskunden-Support"]
  };

  const intentPills = Array.from(document.querySelectorAll(".intent-pill[data-intent]"));

  function syncIntentPills(activeKey) {
    if (!intentPills.length) return;
    const normalized = String(activeKey || "").trim().toLowerCase();
    const mappedKey =
      normalized === "berlin-demo" || normalized === "demo"
        ? "video-intro"
        : normalized === "support"
          ? "partner"
          : normalized;
    intentPills.forEach((pill) => {
      const pillIntent = (pill.getAttribute("data-intent") || "").trim().toLowerCase();
      const active = pillIntent === normalized || pillIntent === mappedKey;
      pill.classList.toggle("is-active", active);
      pill.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function selectProductByIntent(rawIntent) {
    if (!interestSelect || !rawIntent) return false;
    const key = String(rawIntent).replace(/^#/, "").trim().toLowerCase();
    const candidates = intentToOptions[key];
    if (!candidates) return false;

    const opt = Array.from(interestSelect.options).find((o) => {
      if ((o.dataset.intentKey || "").toLowerCase() === key) return true;
      const val = o.value.trim();
      const txt = o.textContent.trim();
      return candidates.some(
        (targetVal) =>
          val === targetVal ||
          txt === targetVal ||
          val.toLowerCase().includes(targetVal.toLowerCase())
      );
    });
    if (opt) {
      interestSelect.value = opt.value;
      interestSelect.dispatchEvent(new Event("change", { bubbles: true }));
      syncIntentPills(key);
      return true;
    }
    return false;
  }

  function applyContactIntentFromUrl(scrollIfEnquiry = false) {
    if (!interestSelect) return;
    const params = new URLSearchParams(window.location.search);
    const queryIntent = (params.get("intent") || "").trim().toLowerCase();
    const hashIntent = window.location.hash.replace(/^#/, "").trim().toLowerCase();
    const matched = selectProductByIntent(queryIntent) || selectProductByIntent(hashIntent);
    if (!matched && intentPills.length) {
      const firstSelectedOpt = interestSelect.options[interestSelect.selectedIndex];
      const optKey = firstSelectedOpt?.dataset?.intentKey || "";
      if (optKey) syncIntentPills(optKey);
    }

    if (matched && scrollIfEnquiry && enquirySection && window.location.hash === "#enquiry") {
      window.setTimeout(() => {
        enquirySection.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }

  if (interestSelect) {
    applyContactIntentFromUrl(false);
    window.addEventListener("hashchange", () => applyContactIntentFromUrl(false));

    interestSelect.addEventListener("change", () => {
      if (!intentPills.length) return;
      const selectedOpt = interestSelect.options[interestSelect.selectedIndex];
      const key = (selectedOpt?.dataset?.intentKey || "").toLowerCase();
      if (key) {
        syncIntentPills(key);
      } else {
        const val = (interestSelect.value || "").toLowerCase();
        if (val.includes("venue") || val.includes("standort")) syncIntentPills("discuss");
        else if (val.includes("video") || val.includes("berlin")) syncIntentPills("video-intro");
        else if (val.includes("fibo")) syncIntentPills("fibo");
        else if (val.includes("partner") || val.includes("support")) syncIntentPills("partner");
      }
    });

    document.querySelectorAll("[data-intent]").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        const intent = trigger.getAttribute("data-intent");
        if (!intent) return;
        event.preventDefault();
        selectProductByIntent(intent);
        try {
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set("intent", intent);
          nextUrl.hash = "enquiry";
          window.history.replaceState(null, "", nextUrl.toString());
        } catch {}
        if (!trigger.classList.contains("intent-pill")) {
          enquirySection?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  /* Partner Path CTA buttons -> preselect Partner type & scroll to #partner-form */
  const partnerTypeSelect = document.querySelector('#partner-form select[name="type"]');
  const partnerFormSection = document.querySelector("#partner-form");
  if (partnerTypeSelect) {
    document.querySelectorAll("[data-partner-type]").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        const targetType = trigger.getAttribute("data-partner-type");
        if (!targetType) return;
        event.preventDefault();
        const opt = Array.from(partnerTypeSelect.options).find(
          (o) => o.value === targetType || o.textContent.trim() === targetType
        );
        if (opt) {
          partnerTypeSelect.value = opt.value;
          partnerTypeSelect.dispatchEvent(new Event("change", { bubbles: true }));
        }
        partnerFormSection?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }
})();

// Hero Typewriter Effect (kept when [data-typewriter] exists)
(function initHeroTypewriter() {
  const target = document.querySelector("[data-typewriter]");
  if (!target) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

  const line2 = target.getAttribute("data-typewriter-line2") || "The Next Generation Recovery Robot.";
  const subSpan = target.querySelector(".typewriter-line");
  if (!subSpan) return;

  const cursor = document.createElement("span");
  cursor.className = "typewriter-cursor";
  cursor.setAttribute("aria-hidden", "true");

  subSpan.textContent = "";
  subSpan.appendChild(cursor);

  let j = 0;
  const speed2 = 42;

  function typeLine2() {
    if (j < line2.length) {
      cursor.before(line2.charAt(j));
      j += 1;
      setTimeout(typeLine2, speed2);
    }
  }

  setTimeout(typeLine2, 260);
})();

// Interactive "+" Hotspot Product Showcase (/en/d2/ & /de/d2/)
(function initD2HotspotHero() {
  const hero = document.querySelector("[data-d2-hotspot-hero]");
  if (!hero) return;

  const isDe = isGermanPage();
  const effectors = isDe
    ? [
        {
          num: "01",
          title: "Multiheat · Kontaktwärme",
          badge: "★ Hauptaufsatz · I",
          zones: "Schultern · Oberer Rücken · Unterer Rücken · Bauch",
          desc: "Konturierte Kontaktwärme und ruhiges Gleiten für Öl-Anwendungen.",
          img: "/assets/effectors/multiheat-head.png",
          pills: ["Kontaktwärme (EU-Standard)", "Öl-Anwendungen", "Schnellwechsel"],
          venues: "Hotels & Spa · Beauty & Longevity",
          cta: "So funktioniert D2 ↓"
        },
        {
          num: "02",
          title: "Shockwave",
          badge: "Kern-Recovery · II",
          zones: "Schultern · Oberer Rücken · Unterer Rücken",
          desc: "Trockene mechanische Perkussion über leichter Sportkleidung – ideal nach dem Training oder Bürotag.",
          img: "/assets/effectors/shockwave-head.png",
          pills: ["Trocken-Perkussion", "Über Kleidung", "Kurze Wechselzeit"],
          venues: "Fitness & Recovery · Hotels & Spa",
          cta: "So funktioniert D2 ↓"
        },
        {
          num: "03",
          title: "Acupoint",
          badge: "Präzisionsdruck · III",
          zones: "Schultern · Oberer Rücken · Unterer Rücken",
          desc: "Präziser Druck, Kneten und myofasziales Ausstreichen entlang der Rückenkontur.",
          img: "/assets/effectors/acupoint-head.png",
          pills: ["Präzisionsdruck", "Trocken oder Öl", "Leiser Lauf"],
          venues: "Hotels & Spa · Physiotherapie Selbstzahler",
          cta: "So funktioniert D2 ↓"
        },
        {
          num: "04",
          title: "VitaCup · Schröpfen",
          badge: "Spezial-Erweiterung · IV",
          zones: "Schultern · Oberer Rücken · Unterer Rücken",
          desc: "Sensorgesteuertes Schröpfen und Faszien-Gleiten mit Öl. Vorübergehende Schröpfmale möglich.",
          img: "/assets/effectors/vitacup-head.png",
          pills: ["Sensor-Vakuum", "Öl-Anwendung", "Schröpfmale möglich"],
          venues: "Beauty & Longevity · Hotels & Spa",
          cta: "So funktioniert D2 ↓"
        }
      ]
    : [
        {
          num: "01",
          title: "Multiheat · Contoured Thermal Glide",
          badge: "★ Flagship Primary · I",
          zones: "Shoulders · Upper Back · Lower Back · Abdomen",
          desc: "Contoured contact warmth and smooth gliding for oil wellness rituals.",
          img: "/assets/effectors/multiheat-head.png",
          pills: ["Contact Warmth (EU Standard)", "Oil Rituals", "Tool-Free Swap"],
          venues: "Hotels & Spa · Beauty & Longevity",
          cta: "See how D2 works ↓"
        },
        {
          num: "02",
          title: "Shockwave",
          badge: "Core Recovery · II",
          zones: "Shoulders · Upper Back · Lower Back",
          desc: "Dry mechanical percussion pulses over light athletic wear — ideal after training or long workdays.",
          img: "/assets/effectors/shockwave-head.png",
          pills: ["Dry Percussion", "Over Clothing", "Fast Turnaround"],
          venues: "Fitness & Recovery · Hotels & Spa",
          cta: "See how D2 works ↓"
        },
        {
          num: "03",
          title: "Acupoint",
          badge: "Precision Touch · III",
          zones: "Shoulders · Upper Back · Lower Back",
          desc: "Fingertip-inspired kneading and myofascial gliding along the natural contours of the back.",
          img: "/assets/effectors/acupoint-head.png",
          pills: ["Precision Pressure", "Dry or Light Oil", "Quiet Glide"],
          venues: "Hotels & Spa · Physiotherapy Self-Pay",
          cta: "See how D2 works ↓"
        },
        {
          num: "04",
          title: "VitaCup · Cupping",
          badge: "Specialty Add-On · IV",
          zones: "Shoulders · Upper Back · Lower Back",
          desc: "Sensor-controlled rhythmic cupping and fascia gliding with oil. Temporary cupping marks may occur.",
          img: "/assets/effectors/vitacup-head.png",
          pills: ["Sensor Vacuum", "Oil Ritual", "Marks Possible"],
          venues: "Beauty & Longevity · Hotels & Spa",
          cta: "See how D2 works ↓"
        }
      ];

  const nodes = Array.from(hero.querySelectorAll("[data-hotspot-node]"));
  const dots = Array.from(hero.querySelectorAll("[data-hotspot-dot]"));
  const counterEl = hero.querySelector("[data-hotspot-counter]");
  const bottomNameEl = hero.querySelector("[data-bottom-name]");
  const prevBtn = hero.querySelector("[data-hotspot-prev]");
  const nextBtn = hero.querySelector("[data-hotspot-next]");
  const inspector = hero.querySelector("[data-hotspot-inspector]");
  const imgEl = hero.querySelector("[data-inspector-img]");
  const badgeEl = hero.querySelector("[data-inspector-badge]");
  const titleEl = hero.querySelector("[data-inspector-title]");
  const zonesEl = hero.querySelector("[data-inspector-zones]");
  const descEl = hero.querySelector("[data-inspector-desc]");
  const pillsEl = hero.querySelector("[data-inspector-pills]");
  const venuesEl = hero.querySelector("[data-inspector-venues]");
  const jumpBtn = hero.querySelector("[data-inspector-jump]");

  let current = 0;

  function selectHotspot(index, syncCarousel = false, scrollInspectorMobile = false) {
    current = (index + effectors.length) % effectors.length;
    const item = effectors[current];

    nodes.forEach((node, idx) => {
      const active = idx === current;
      node.classList.toggle("is-active", active);
      node.setAttribute("aria-pressed", active ? "true" : "false");
    });

    dots.forEach((dot, idx) => {
      const active = idx === current;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (counterEl) counterEl.textContent = `${item.num} / 04`;
    if (bottomNameEl) bottomNameEl.textContent = `${item.num} · ${item.title}`;

    if (inspector) {
      inspector.classList.add("is-switching");
      window.setTimeout(() => {
        if (imgEl) {
          imgEl.src = item.img;
          imgEl.alt = item.title;
        }
        if (badgeEl) badgeEl.textContent = item.badge;
        if (titleEl) titleEl.textContent = item.title;
        if (zonesEl) zonesEl.textContent = item.zones;
        if (descEl) descEl.textContent = item.desc;
        if (pillsEl) {
          pillsEl.innerHTML = item.pills
            .map((p) => `<span class="d2-inspector-pill">${p}</span>`)
            .join("");
        }
        if (venuesEl && item.venues) {
          venuesEl.textContent = item.venues;
        }
        if (jumpBtn) {
          jumpBtn.textContent = item.cta;
          jumpBtn.setAttribute("data-inspector-jump", String(current));
        }
        inspector.classList.remove("is-switching");
      }, 150);

      if (scrollInspectorMobile && window.matchMedia?.("(max-width: 720px)").matches) {
        inspector.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }

    if (syncCarousel) {
      const targetTab = document.querySelector(`[data-effector-tab="${current}"]`);
      if (targetTab instanceof HTMLElement) {
        targetTab.click();
      }
    }
  }

  nodes.forEach((node, idx) => {
    node.addEventListener("click", () => selectHotspot(idx, true, true));
  });

  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => selectHotspot(idx, true, false));
  });

  prevBtn?.addEventListener("click", () => selectHotspot(current - 1, true, false));
  nextBtn?.addEventListener("click", () => selectHotspot(current + 1, true, false));

  hero.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectHotspot(current + 1, true, false);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectHotspot(current - 1, true, false);
    }
  });

  jumpBtn?.addEventListener("click", () => {
    const idx = Number(jumpBtn.getAttribute("data-inspector-jump") || 0);
    const targetTab = document.querySelector(`[data-effector-tab="${idx}"]`);
    if (targetTab instanceof HTMLElement) {
      targetTab.click();
    }
    const carousel = document.querySelector("[data-effector-carousel]");
    carousel?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
})();

// End Effector Carousel (Product page /en/d2/ & /de/d2/) — 5s auto-rotation
(function initEffectorCarousel() {
  const carousel = document.querySelector("[data-effector-carousel]");
  if (!carousel) return;

  const tabs = Array.from(carousel.querySelectorAll("[data-effector-tab]"));
  const slides = Array.from(carousel.querySelectorAll("[data-effector-slide]"));
  const prevBtn = carousel.querySelector("[data-effector-prev]");
  const nextBtn = carousel.querySelector("[data-effector-next]");
  if (!slides.length) return;

  const INTERVAL_MS = 5000;
  let current = 0;
  let timerId = null;

  function restartProgressAnimation(activeTab) {
    if (!activeTab) return;
    activeTab.classList.remove("is-active");
    void activeTab.offsetWidth;
    activeTab.classList.add("is-active");
  }

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, idx) => {
      const active = idx === current;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
    });
    tabs.forEach((tab, idx) => {
      const active = idx === current;
      if (active) {
        restartProgressAnimation(tab);
      } else {
        tab.classList.remove("is-active");
      }
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function startAutoPlay() {
    stopAutoPlay();
    timerId = window.setInterval(() => {
      showSlide(current + 1);
    }, INTERVAL_MS);
  }

  function stopAutoPlay() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
      showSlide(idx);
      startAutoPlay();
    });
  });

  document.querySelectorAll("[data-effector-jump]").forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.getAttribute("data-effector-jump") || 0);
      showSlide(idx);
      startAutoPlay();
      carousel.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  prevBtn?.addEventListener("click", () => {
    showSlide(current - 1);
    startAutoPlay();
  });

  nextBtn?.addEventListener("click", () => {
    showSlide(current + 1);
    startAutoPlay();
  });

  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      showSlide(current - 1);
      startAutoPlay();
    }
    if (e.key === "ArrowRight") {
      showSlide(current + 1);
      startAutoPlay();
    }
  });

  startAutoPlay();
})();

const leadForm = document.querySelector("#lead-form");

function getOrCreateFormStatus(formEl) {
  if (!formEl) return null;
  let statusEl = formEl.querySelector(".form-status");
  if (!statusEl) {
    statusEl = document.createElement("p");
    statusEl.className = "form-status";
    statusEl.setAttribute("role", "status");
    statusEl.setAttribute("aria-live", "polite");
    const noteEl = formEl.querySelector("#form-note, [data-estimator-note], .form-note");
    if (noteEl && noteEl.parentNode === formEl) {
      formEl.insertBefore(statusEl, noteEl);
    } else {
      formEl.appendChild(statusEl);
    }
  }
  return statusEl;
}

function setFieldValidity(field) {
  const messages = getUiCopy().validation;
  field.setCustomValidity("");
  if (field.validity.valueMissing) {
    const requiredMessages = {
      name: messages.nameRequired,
      email: messages.emailRequired,
      company: messages.companyRequired,
      country_city: messages.countryCityRequired,
      type: messages.typeRequired,
      product: messages.productRequired
    };
    field.setCustomValidity(requiredMessages[field.name] || messages.nameRequired);
  } else if (field.validity.typeMismatch && field.name === "email") {
    field.setCustomValidity(messages.emailInvalid);
  }
}

function clearFormValidity() {
  document.querySelectorAll("#lead-form input, #lead-form select, #lead-form textarea, [data-estimator-form] input, [data-estimator-form] select, [data-estimator-form] textarea").forEach((field) => {
    field.setCustomValidity("");
  });
}

document.querySelectorAll("#lead-form input, #lead-form select, #lead-form textarea, [data-estimator-form] input, [data-estimator-form] select, [data-estimator-form] textarea").forEach((field) => {
  field.addEventListener("invalid", () => setFieldValidity(field));
  field.addEventListener("input", () => {
    field.setCustomValidity("");
    if (field.name === "email" && field.value) setFieldValidity(field);
  });
  field.addEventListener("change", () => field.setCustomValidity(""));
});

leadForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fields = Array.from(leadForm.querySelectorAll("input, select, textarea"));
  const firstInvalid = fields.find((field) => {
    setFieldValidity(field);
    return !field.checkValidity();
  });
  if (firstInvalid) {
    firstInvalid.reportValidity();
    return;
  }
  const copy = getUiCopy();
  const button = leadForm.querySelector('button[type="submit"]');
  const formStatus = getOrCreateFormStatus(leadForm);
  const data = Object.fromEntries(new FormData(leadForm).entries());
  const payload = window.CedenoLeadCapture.buildLeadPayload(data, {
    formKind: leadForm.dataset.formKind || "contact",
    language: currentLang,
    source: window.location.href
  });

  if (button) {
    button.disabled = true;
    button.classList.remove("is-confirmed");
    button.classList.add("is-submitting");
    button.textContent = copy.formSubmitting;
  }
  if (formStatus) {
    formStatus.dataset.state = "pending";
    formStatus.textContent = copy.formSubmitting;
  }

  try {
    await window.CedenoLeadCapture.submitLead(payload);
    if (formStatus) {
      formStatus.dataset.state = "success";
      formStatus.textContent = copy.leadSaved(payload.name);
    }
    if (button) {
      button.classList.remove("is-submitting");
      button.classList.add("is-confirmed");
    }
    leadForm.reset();
    leadForm.classList.add("submitted");
  } catch (error) {
    console.error("Lead submission failed", error);
    if (formStatus) {
      formStatus.dataset.state = "error";
      formStatus.innerHTML = copy.leadErrorHtml;
    }
    if (button) {
      button.classList.remove("is-submitting", "is-confirmed");
    }
  } finally {
    if (button) {
      button.disabled = false;
      button.classList.remove("is-submitting");
      button.textContent = leadForm.dataset.submitLabel || copy.formButton;
    }
  }
});

/* ── Cedeno Noir-Emerald & Champagne-Gold Animated Inner-Page Backdrop ── */
(function initInnerPageAmbientBackdrop() {
  const isHome = Boolean(document.querySelector("main.airy-home"));
  const isInner =
    Boolean(document.querySelector("main.subpage")) ||
    document.body.classList.contains("legal-page");
  if (isHome || !isInner || document.querySelector(".cedeno-ambient-stage")) {
    return;
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const stage = document.createElement("div");
  stage.className = "cedeno-ambient-stage";
  stage.setAttribute("aria-hidden", "true");
  stage.innerHTML = [
    '<div class="cedeno-ambient-top">',
    '  <canvas class="cedeno-ambient-rays"></canvas>',
    "</div>",
    '<div class="cedeno-ambient-mid">',
    '  <div class="cedeno-mid-orb cedeno-mid-orb-a"></div>',
    '  <div class="cedeno-mid-orb cedeno-mid-orb-b"></div>',
    "</div>",
    '<div class="cedeno-ambient-bottom">',
    '  <div class="cedeno-orb cedeno-orb-left"></div>',
    '  <div class="cedeno-orb cedeno-orb-center"></div>',
    '  <div class="cedeno-orb cedeno-orb-right"></div>',
    '  <canvas class="cedeno-ambient-particles"></canvas>',
    "</div>",
  ].join("\n");

  document.body.insertBefore(stage, document.body.firstChild);

  const raysCanvas = stage.querySelector(".cedeno-ambient-rays");
  const raysCtx = raysCanvas ? raysCanvas.getContext("2d") : null;
  const particlesCanvas = stage.querySelector(".cedeno-ambient-particles");
  const particlesCtx = particlesCanvas ? particlesCanvas.getContext("2d") : null;

  let raysVisible = true;
  let particlesVisible = false;
  let rafId = 0;

  const ribbons = [
    { xRatio: 0.14, width: 220, speed: 0.18, phase: 0.0, rgb: "143, 207, 196", alpha: 0.22 },
    { xRatio: 0.34, width: 310, speed: 0.14, phase: 1.4, rgb: "36, 110, 95", alpha: 0.30 },
    { xRatio: 0.56, width: 190, speed: 0.21, phase: 2.8, rgb: "198, 169, 108", alpha: 0.15 },
    { xRatio: 0.72, width: 270, speed: 0.16, phase: 4.1, rgb: "165, 224, 214", alpha: 0.20 },
    { xRatio: 0.89, width: 240, speed: 0.12, phase: 5.3, rgb: "26, 86, 74", alpha: 0.28 },
  ];

  const particles = [];
  for (let i = 0; i < 150; i++) {
    const theta = i * 2.39996323;
    const u = ((i % 37) / 37) * 2 - 1;
    const rad = 0.28 + 0.72 * Math.sqrt((i + 1) / 150);
    const sinPhi = Math.sqrt(Math.max(0, 1 - u * u));
    particles.push({
      x: rad * sinPhi * Math.cos(theta),
      y: rad * u * 0.72,
      z: rad * sinPhi * Math.sin(theta),
      size: 1.1 + (i % 5) * 0.42,
      phase: i * 0.43,
      drift: 0.4 + (i % 7) * 0.08,
      isGold: i % 4 === 0,
    });
  }

  function resizeCanvas(canvas, ctx) {
    if (!canvas || !ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function resizeAll() {
    resizeCanvas(raysCanvas, raysCtx);
    resizeCanvas(particlesCanvas, particlesCtx);
  }

  function drawRays(time) {
    if (!raysCanvas || !raysCtx) return;
    const rect = raysCanvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w < 2 || h < 2) return;

    raysCtx.clearRect(0, 0, w, h);
    raysCtx.save();
    raysCtx.globalCompositeOperation = "lighter";

    const t = time * 0.00028;
    const tilt = -0.46;

    for (let i = 0; i < ribbons.length; i++) {
      const r = ribbons[i];
      const cx =
        w * r.xRatio +
        Math.sin(t * r.speed * 4.5 + r.phase) * (w * 0.065) +
        Math.cos(t * 0.9 + r.phase) * 28;
      const cy = h * 0.45 + Math.cos(t * r.speed * 3.2 + r.phase) * 35;
      const breath = r.alpha * (0.76 + 0.24 * Math.sin(t * 2.1 + r.phase));

      raysCtx.save();
      raysCtx.translate(cx, cy);
      raysCtx.rotate(tilt);

      const span = Math.max(w, h) * 1.4;
      const halfW = r.width * (0.9 + 0.1 * Math.sin(t * 1.7 + r.phase));
      const grad = raysCtx.createLinearGradient(-halfW, 0, halfW, 0);
      grad.addColorStop(0, "rgba(" + r.rgb + ", 0)");
      grad.addColorStop(0.5, "rgba(" + r.rgb + ", " + breath.toFixed(3) + ")");
      grad.addColorStop(1, "rgba(" + r.rgb + ", 0)");

      raysCtx.fillStyle = grad;
      raysCtx.fillRect(-halfW, -span * 0.5, halfW * 2, span);
      raysCtx.restore();
    }

    raysCtx.restore();
  }

  function drawParticles(time) {
    if (!particlesCanvas || !particlesCtx) return;
    const rect = particlesCanvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w < 2 || h < 2) return;

    particlesCtx.clearRect(0, 0, w, h);

    const t = time * 0.00045;
    const cosY = Math.cos(t * 0.85);
    const sinY = Math.sin(t * 0.85);
    const cosX = Math.cos(0.24);
    const sinX = Math.sin(0.24);
    const scale = Math.min(w, h) * 0.42;
    const fov = 2.6;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const ry = p.y - ((t * 0.12 * p.drift + p.phase * 0.05) % 0.24 - 0.12);
      const rx1 = p.x * cosY - p.z * sinY;
      const rz1 = p.x * sinY + p.z * cosY;
      const ry2 = ry * cosX - rz1 * sinX;
      const rz2 = ry * sinX + rz1 * cosX;

      const depth = fov / (fov + rz2);
      const sx = w * 0.5 + rx1 * scale * depth;
      const sy = h * 0.52 + ry2 * scale * depth;

      const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3.8 + p.phase));
      const depthFade = Math.max(0.18, Math.min(1, (1.45 - rz2) * 0.55));
      const alpha = twinkle * depthFade * 0.82;
      const radius = p.size * depth;

      const rgb = p.isGold ? "226, 210, 172" : "143, 207, 196";

      if (radius > 1.25) {
        particlesCtx.beginPath();
        particlesCtx.arc(sx, sy, radius * 2.5, 0, Math.PI * 2);
        particlesCtx.fillStyle = "rgba(" + rgb + ", " + (alpha * 0.22).toFixed(3) + ")";
        particlesCtx.fill();
      }

      particlesCtx.beginPath();
      particlesCtx.arc(sx, sy, radius, 0, Math.PI * 2);
      particlesCtx.fillStyle = "rgba(" + rgb + ", " + alpha.toFixed(3) + ")";
      particlesCtx.fill();
    }
  }

  function scheduleTick() {
    if (prefersReducedMotion || document.hidden) return;
    if (!raysVisible && !particlesVisible) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      return;
    }
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick(now) {
    rafId = 0;
    if (document.hidden) return;
    if (raysVisible) drawRays(now);
    if (particlesVisible) drawParticles(now);
    if (!prefersReducedMotion && (raysVisible || particlesVisible)) {
      rafId = requestAnimationFrame(tick);
    }
  }

  resizeAll();
  drawRays(1200);
  drawParticles(1200);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === raysCanvas) raysVisible = entry.isIntersecting;
          if (entry.target === particlesCanvas) particlesVisible = entry.isIntersecting;
        }
        scheduleTick();
      },
      { rootMargin: "160px 0px" }
    );
    if (raysCanvas) observer.observe(raysCanvas);
    if (particlesCanvas) observer.observe(particlesCanvas);
  }

  window.addEventListener("resize", () => {
    resizeAll();
    drawRays(performance.now());
    drawParticles(performance.now());
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      scheduleTick();
    }
  });

  scheduleTick();
})();

/* ── Phase 2 / Wave 3: Responsive Hero Ambient Video (Desktop/Mobile) & Pause/Play ── */
(function initHeroAmbientVideoControls() {
  const video = document.querySelector(".cinema-hero-video");
  const toggleBtn = document.querySelector("[data-hero-video-toggle]");
  if (!video) return;

  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const slowOrSaveData = Boolean(
    conn && (conn.saveData || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")
  );

  const desktopSrc = video.getAttribute("data-src-desktop");
  const mobileSrc = video.getAttribute("data-src-mobile");
  const isMobileViewport = Boolean(window.matchMedia && window.matchMedia("(max-width: 720px)").matches);
  const chosenSrc = isMobileViewport && mobileSrc ? mobileSrc : (desktopSrc || mobileSrc);

  function ensureHeroSrcLoaded() {
    if (!chosenSrc) return;
    if (video.getAttribute("src") === chosenSrc) return;
    video.src = chosenSrc;
    video.load();
  }

  function syncUi() {
    if (!toggleBtn) return;
    const isPaused = video.paused;
    const isDe = document.documentElement.lang === "de";
    toggleBtn.setAttribute("aria-pressed", String(isPaused));
    const labelEl = toggleBtn.querySelector("[data-hero-video-label]");
    if (labelEl) {
      if (isDe) {
        labelEl.textContent = isPaused ? "Video abspielen" : "Video pausieren";
      } else {
        labelEl.textContent = isPaused ? "Play video" : "Pause video";
      }
    }
  }

  if (prefersReduced || slowOrSaveData) {
    video.pause();
    video.removeAttribute("autoplay");
    video.preload = "none";
  } else {
    ensureHeroSrcLoaded();
    video.play().catch(() => {});
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      if (video.paused) {
        ensureHeroSrcLoaded();
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }

  video.addEventListener("play", syncUi);
  video.addEventListener("pause", syncUi);
  syncUi();
})();

/* ── Wave 3: Lazy-Load Product Showcase Video via IntersectionObserver + Click Fallback ── */
(function initLazyShowcaseVideos() {
  const lazyVideos = document.querySelectorAll("video[data-lazy-video-src]");
  if (!lazyVideos.length) return;

  function attachVideoSrc(video, autoPlay) {
    const src = video.getAttribute("data-lazy-video-src");
    if (!src) return;
    if (!video.getAttribute("src")) {
      video.preload = "metadata";
      video.src = src;
      video.load();
      video.dataset.lazyVideoLoaded = "true";
    }
    if (autoPlay) {
      video.play().catch(() => {});
    }
  }

  lazyVideos.forEach((video) => {
    video.addEventListener("click", () => {
      if (!video.getAttribute("src")) {
        attachVideoSrc(video, true);
      }
    });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          attachVideoSrc(entry.target, false);
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "300px 0px" }
    );
    lazyVideos.forEach((video) => observer.observe(video));
  }
})();

/* ── Wave 1/3 Unified Business Case Estimator (EN + DE DACH Presets, Gross/Net VAT & Clipboard Copy) ── */
(function initBusinessCaseEstimator() {
  const estimators = document.querySelectorAll("[data-business-estimator]");
  if (!estimators.length) return;

  const isDe = isGermanPage();

  const VENUE_PRESETS = {
    "Hotels & Spa": {
      price: 49,
      sessions: 5,
      days: 28,
      note: { en: "", de: "" }
    },
    "Fitness & Recovery": {
      price: 25,
      sessions: 7,
      days: 28,
      note: {
        en: "Clubs commonly combine pay-per-session passes with a monthly Recovery membership add-on (e.g., €19–€39/member/month) alongside aggregator check-ins.",
        de: "Studios kombinieren häufig Einzelsitzungen mit einem monatlichen Recovery-Mitgliedschafts-Add-on (z. B. 19–39 €/Mitglied/Monat) sowie Aggregator-Check-ins."
      }
    },
    "Beauty & Longevity": {
      price: 60,
      sessions: 5,
      days: 25,
      note: { en: "", de: "" }
    },
    "Physiotherapy Self-Pay": {
      price: 42,
      sessions: 5,
      days: 21,
      note: {
        en: "Self-pay wellness sessions are billed separately as taxable wellness services (19% VAT), distinct from tax-exempt statutory physiotherapy under § 4 Nr. 14 UStG.",
        de: "Selbstzahler-Wellnessanwendungen werden separat als steuerpflichtige Wellnessleistung (19 % MwSt.) abgerechnet — klar getrennt von steuerfreier Kassen-Physiotherapie nach § 4 Nr. 14 UStG."
      }
    },
    "Physiotherapie Selbstzahler": {
      price: 42,
      sessions: 5,
      days: 21,
      note: {
        en: "Self-pay wellness sessions are billed separately as taxable wellness services (19% VAT), distinct from tax-exempt statutory physiotherapy under § 4 Nr. 14 UStG.",
        de: "Selbstzahler-Wellnessanwendungen werden separat als steuerpflichtige Wellnessleistung (19 % MwSt.) abgerechnet — klar getrennt von steuerfreier Kassen-Physiotherapie nach § 4 Nr. 14 UStG."
      }
    }
  };

  const MODEL_NOTES = {
    "Direct Purchase":
      "Capital purchase with commissioning, onboarding and SLA options.",
    "Direktkauf":
      "Direktkauf inkl. Inbetriebnahme, Einweisung und SLA-Optionen.",
    "Leasing / Financing (via local partner / third-party)":
      "Arranged via independent local partners, subject to credit approval.",
    "Leasing / Finanzierung (über lokale Partner / Drittanbieter)":
      "Über unabhängige lokale Partner, vorbehaltlich Bonitätsprüfung.",
    "Partner / Project Model":
      "Multi-site or revenue-share structures evaluated per venue group.",
    "Partner- / Projektmodell":
      "Multi-Standort- oder Beteiligungsmodelle nach Standortprüfung."
  };

  const VENUE_SLUG_MAP = {
    "hotels-spa": "Hotels & Spa",
    "fitness-recovery": "Fitness & Recovery",
    "beauty-longevity": "Beauty & Longevity",
    "physiotherapy-self-pay": isDe ? "Physiotherapie Selbstzahler" : "Physiotherapy Self-Pay"
  };

  const DISCLAIMER_TEXT = isDe
    ? "Unverbindliches Umsatzmodell ohne Geräte-, Personal-, Raum-, Wartungs- und Steuerkosten. Kein Angebot und keine Umsatz-, Gewinn- oder ROI-Garantie."
    : "Illustrative revenue model only. Excludes hardware, staffing, rent, consumables, maintenance and taxes. Non-binding; no revenue, profit or ROI guarantee.";

  function formatEuro(val) {
    const formatted = Math.round(val).toLocaleString(isDe ? "de-DE" : "en-US");
    return isDe ? `${formatted} €` : `€${formatted}`;
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch {
        // Fall back to execCommand when clipboard API rejects (e.g. unfocused tab or restricted context)
      }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    if (!ok) throw new Error("Copy command unavailable");
  }

  estimators.forEach((root) => {
    const venueEl = root.querySelector('[name="est_venue"]');
    const priceEl = root.querySelector('[name="est_price"]');
    const sessionsEl = root.querySelector('[name="est_sessions"]');
    const daysEl = root.querySelector('[name="est_days"]');
    const unitsEl = root.querySelector('[name="est_units"]');
    const modelEl = root.querySelector('[name="est_model"]');

    const monthlyGrossOut = root.querySelector("[data-est-monthly-gross], [data-est-monthly]");
    const monthlyNetOut = root.querySelector("[data-est-monthly-net]");
    const annualNetOut = root.querySelector("[data-est-annual-net], [data-est-annual]");
    const utilOut = root.querySelector("[data-est-util]");

    const modelNoteEl = root.querySelector("[data-est-model-note]");
    const venueNoteEl = root.querySelector("[data-est-venue-note]");
    const copyBtn = root.querySelector("[data-estimator-copy]");
    const copyStatusEl = root.querySelector("[data-estimator-copy-status]");

    const expandBtn = root.querySelector("[data-estimator-expand]");
    const stage2Panel = root.querySelector("[data-estimator-stage2]");
    const stage2Form = root.querySelector("[data-estimator-form]");

    if (sessionsEl) {
      sessionsEl.setAttribute("max", "14");
      if (Number(sessionsEl.value) > 14) sessionsEl.value = "14";
    }

    function applyVenuePreset(venueName) {
      const preset = VENUE_PRESETS[venueName];
      if (!preset) return;
      if (priceEl) priceEl.value = String(preset.price);
      if (sessionsEl) sessionsEl.value = String(Math.min(14, preset.sessions));
      if (daysEl) daysEl.value = String(preset.days);
    }

    function syncContextualNotes() {
      if (modelNoteEl && modelEl) {
        const fallbackKey = isDe ? "Direktkauf" : "Direct Purchase";
        const note = MODEL_NOTES[modelEl.value] || MODEL_NOTES[fallbackKey];
        modelNoteEl.textContent = note;
      }
      if (venueNoteEl && venueEl) {
        const preset = VENUE_PRESETS[venueEl.value];
        const text = preset?.note ? (isDe ? preset.note.de : preset.note.en) : "";
        venueNoteEl.textContent = text;
        venueNoteEl.hidden = !text;
      }
    }

    function getSnapshot() {
      const price = Math.max(0, Number(priceEl?.value || 0));
      const rawSessions = Number(sessionsEl?.value || 0);
      const sessions = Math.max(1, Math.min(14, rawSessions));
      if (sessionsEl && rawSessions > 14) {
        sessionsEl.value = "14";
      }
      const days = Math.max(1, Math.min(31, Number(daysEl?.value || 28)));
      const units = Math.max(1, Number(unitsEl?.value || 1));
      const monthlyGross = price * sessions * days * units;
      const monthlyNet = monthlyGross / 1.19;
      const annualNet = monthlyNet * 12;
      const utilisation = Math.min(100, Math.round((sessions / 14) * 100));

      return {
        venue: venueEl?.value || "Hotels & Spa",
        price,
        sessions,
        days,
        units,
        model: modelEl?.value || (isDe ? "Direktkauf" : "Direct Purchase"),
        monthlyGross: Math.round(monthlyGross),
        monthlyNet: Math.round(monthlyNet),
        annualNet: Math.round(annualNet),
        utilisation
      };
    }

    function syncSliderVisuals() {
      const sliderPairs = [
        { el: priceEl, out: root.querySelector('[data-slider-val="est_price"]'), fmt: (v) => (isDe ? `${v} €` : `€${v}`) },
        { el: sessionsEl, out: root.querySelector('[data-slider-val="est_sessions"]'), fmt: (v) => isDe ? `${v} / Tag` : `${v} / day` },
        { el: daysEl, out: root.querySelector('[data-slider-val="est_days"]'), fmt: (v) => isDe ? `${v} Tage` : `${v} days` },
        { el: unitsEl, out: root.querySelector('[data-slider-val="est_units"]'), fmt: (v) => isDe ? `${v} ${Number(v) === 1 ? "System" : "Systeme"}` : `${v} ${Number(v) === 1 ? "unit" : "units"}` }
      ];
      sliderPairs.forEach(({ el, out, fmt }) => {
        if (!el) return;
        const min = Number(el.min || 0);
        const max = Number(el.max || 100);
        const val = Math.min(max, Math.max(min, Number(el.value || min)));
        const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
        el.style.setProperty("--slider-pct", `${Math.max(0, Math.min(100, pct)).toFixed(2)}%`);
        if (out) out.textContent = fmt(val);
      });
    }

    function pulseMetric(el) {
      if (!el) return;
      el.classList.add("is-updating");
      window.clearTimeout(el._pulseTimer);
      el._pulseTimer = window.setTimeout(() => el.classList.remove("is-updating"), 200);
    }

    function render(isInteractive = false) {
      syncSliderVisuals();
      syncContextualNotes();
      const s = getSnapshot();
      if (monthlyGrossOut) monthlyGrossOut.textContent = formatEuro(s.monthlyGross);
      if (monthlyNetOut) monthlyNetOut.textContent = formatEuro(s.monthlyNet);
      if (annualNetOut) annualNetOut.textContent = formatEuro(s.annualNet);
      if (utilOut) utilOut.textContent = `${s.utilisation}%`;
      if (isInteractive) {
        [monthlyGrossOut, monthlyNetOut, annualNetOut, utilOut].forEach(pulseMetric);
      }
    }

    venueEl?.addEventListener("change", () => {
      applyVenuePreset(venueEl.value);
      render(true);
    });

    [priceEl, sessionsEl, daysEl, unitsEl, modelEl].forEach((el) => {
      el?.addEventListener("input", () => render(true));
      el?.addEventListener("change", () => render(true));
    });

    copyBtn?.addEventListener("click", async () => {
      const s = getSnapshot();
      const summary = isDe
        ? [
            "Cedeno D2 — Unverbindliche Wirtschaftlichkeitsübersicht",
            `Standorttyp: ${s.venue}`,
            `Bevorzugtes Geschäftsmodell: ${s.model}`,
            `Annahmen: ${s.price} € Brutto/Sitzung | ${s.sessions} Sitzungen/Tag | ${s.days} Betriebstage/Monat | ${s.units} ${s.units === 1 ? "System" : "Systeme"}`,
            `Monatl. Brutto (inkl. 19 % MwSt.): ${formatEuro(s.monthlyGross)}`,
            `Gesch. Monatl. Netto (exkl. MwSt.): ${formatEuro(s.monthlyNet)}`,
            `Jährl. Nettopotenzial: ${formatEuro(s.annualNet)}`,
            `Indikative Auslastung (Basis 14/Tag): ${s.utilisation}%`,
            "",
            `Hinweis: ${DISCLAIMER_TEXT}`
          ].join("\n")
        : [
            "Cedeno D2 — Illustrative Business Case Summary",
            `Venue Type: ${s.venue}`,
            `Preferred Commercial Model: ${s.model}`,
            `Inputs: €${s.price} gross/session | ${s.sessions} sessions/day | ${s.days} operating days/month | ${s.units} ${s.units === 1 ? "unit" : "units"}`,
            `Monthly Gross (incl. 19% VAT): ${formatEuro(s.monthlyGross)}`,
            `Est. Monthly Net (excl. VAT): ${formatEuro(s.monthlyNet)}`,
            `Annual Net Potential: ${formatEuro(s.annualNet)}`,
            `Indicative Utilisation (vs. 14/day): ${s.utilisation}%`,
            "",
            `Disclaimer: ${DISCLAIMER_TEXT}`
          ].join("\n");

      try {
        await copyText(summary);
        const origText = copyBtn.dataset.origLabel || copyBtn.textContent;
        copyBtn.dataset.origLabel = origText;
        copyBtn.textContent = isDe ? "Zusammenfassung kopiert" : "Summary copied";
        if (copyStatusEl) {
          copyStatusEl.textContent = isDe
            ? "Berechnungsübersicht in die Zwischenablage kopiert."
            : "Estimate summary copied to clipboard.";
        }
        window.clearTimeout(copyBtn._copyTimer);
        copyBtn._copyTimer = window.setTimeout(() => {
          copyBtn.textContent = origText;
          if (copyStatusEl) copyStatusEl.textContent = "";
        }, 2600);
      } catch {
        if (copyStatusEl) {
          copyStatusEl.textContent = isDe
            ? "Zwischenablage nicht verfügbar — bitte Werte manuell kopieren."
            : "Unable to access clipboard — please copy values manually.";
        }
      }
    });

    expandBtn?.addEventListener("click", () => {
      if (!stage2Panel) return;
      const isHidden = stage2Panel.hidden;
      stage2Panel.hidden = !isHidden;
      expandBtn.setAttribute("aria-expanded", String(isHidden));
      if (isHidden) {
        stage2Panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });

    stage2Form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!window.CedenoLeadCapture) return;
      const fields = Array.from(stage2Form.querySelectorAll("input, select, textarea"));
      const firstInvalid = fields.find((f) => {
        setFieldValidity(f);
        return !f.checkValidity();
      });
      if (firstInvalid) {
        firstInvalid.reportValidity();
        return;
      }

      const snap = getSnapshot();
      const raw = Object.fromEntries(new FormData(stage2Form).entries());
      const payload = window.CedenoLeadCapture.buildLeadPayload(
        {
          ...raw,
          type: snap.venue,
          product: isDe ? "Wirtschaftlichkeitsberechnung" : "Business Case Estimate"
        },
        {
          formKind: "estimator",
          estimator: snap,
          language: currentLang,
          source: window.location.href
        }
      );

      const btn = stage2Form.querySelector('button[type="submit"]');
      const stage2Status = getOrCreateFormStatus(stage2Form);
      const copy = getUiCopy();
      if (btn) {
        btn.disabled = true;
        btn.classList.remove("is-confirmed");
        btn.classList.add("is-submitting");
        btn.textContent = copy.formSubmitting;
      }
      if (stage2Status) {
        stage2Status.dataset.state = "pending";
        stage2Status.textContent = copy.formSubmitting;
      }

      try {
        await window.CedenoLeadCapture.submitLead(payload);
        if (stage2Status) {
          stage2Status.dataset.state = "success";
          stage2Status.textContent = copy.leadSaved(payload.name);
        }
        if (btn) {
          btn.classList.remove("is-submitting");
          btn.classList.add("is-confirmed");
        }
        stage2Form.reset();
      } catch (err) {
        console.error("Estimator lead submission failed", err);
        if (stage2Status) {
          stage2Status.dataset.state = "error";
          stage2Status.innerHTML = copy.leadErrorHtml;
        }
        if (btn) {
          btn.classList.remove("is-submitting", "is-confirmed");
        }
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.classList.remove("is-submitting");
          btn.textContent = stage2Form.dataset.submitLabel || (isDe ? "Berechnung besprechen" : "Discuss this estimate");
        }
      }
    });

    const urlVenueSlug = (new URLSearchParams(window.location.search).get("venue") || "").trim().toLowerCase();
    const mappedVenue = VENUE_SLUG_MAP[urlVenueSlug];
    if (mappedVenue && venueEl) {
      const matchOpt = Array.from(venueEl.options).find((o) => o.value === mappedVenue);
      if (matchOpt) {
        venueEl.value = matchOpt.value;
        applyVenuePreset(matchOpt.value);
      }
    }

    render(false);
  });
})();

/* ── Lightweight Copy Page Link Button ── */
(function initCopyPageLinks() {
  document.querySelectorAll("[data-copy-page-link]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetUrl = btn.getAttribute("data-copy-url") || window.location.href;
      try {
        let copied = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            await navigator.clipboard.writeText(targetUrl);
            copied = true;
          } catch {}
        }
        if (!copied) {
          const ta = document.createElement("textarea");
          ta.value = targetUrl;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        const orig = btn.dataset.origLabel || btn.textContent;
        btn.dataset.origLabel = orig;
        btn.textContent = isGermanPage() ? "Link kopiert" : "Link copied";
        window.clearTimeout(btn._copyTimer);
        btn._copyTimer = window.setTimeout(() => {
          btn.textContent = orig;
        }, 2400);
      } catch {
        // Ignore clipboard failure
      }
    });
  });
})();

/* ── Phase B: 60fps 076 Segmented Chapter Progress (How D2 Works) ── */
(function initD2ChapterProgress() {
  const containers = document.querySelectorAll("[data-d2-chapters]");
  if (!containers.length) return;

  containers.forEach((root) => {
    const steps = Array.from(root.querySelectorAll("[data-chapter-step]"));
    const segs = Array.from(root.querySelectorAll("[data-chapter-seg]"));
    const mainReadout = root.querySelector("[data-chapter-readout]");
    const numOut = root.querySelector("[data-chapter-num]");
    const titleOut = root.querySelector("[data-chapter-title]");
    const descOut = root.querySelector("[data-chapter-desc]");
    if (!steps.length) return;

    let activeIdx = 0;

    function activate(idx, animate = true) {
      activeIdx = (idx + steps.length) % steps.length;
      const activeStep = steps[activeIdx];

      steps.forEach((step, i) => {
        const isCurrent = i === activeIdx;
        step.classList.toggle("is-active", isCurrent);
        step.setAttribute("aria-pressed", isCurrent ? "true" : "false");
      });

      segs.forEach((seg, i) => {
        seg.classList.toggle("is-active", i === activeIdx);
        seg.classList.toggle("is-complete", i < activeIdx);
        seg.setAttribute("aria-pressed", i === activeIdx ? "true" : "false");
      });

      const stepNum = activeStep.getAttribute("data-step-num") || `0${activeIdx + 1}`;
      const stepTitle = activeStep.querySelector("h3")?.textContent?.trim() || "";
      const stepDesc = activeStep.querySelector("p")?.textContent?.trim() || "";

      if (mainReadout && animate) {
        mainReadout.classList.add("is-transitioning");
        window.setTimeout(() => {
          if (numOut) numOut.textContent = `${stepNum} / 0${steps.length}`;
          if (titleOut) titleOut.textContent = stepTitle;
          if (descOut) descOut.textContent = stepDesc;
          mainReadout.classList.remove("is-transitioning");
        }, 120);
      } else {
        if (numOut) numOut.textContent = `${stepNum} / 0${steps.length}`;
        if (titleOut) titleOut.textContent = stepTitle;
        if (descOut) descOut.textContent = stepDesc;
      }
    }

    steps.forEach((step, i) => {
      step.addEventListener("click", () => activate(i, true));
      step.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          activate(activeIdx + 1, true);
          steps[activeIdx % steps.length]?.focus();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          activate(activeIdx - 1, true);
          steps[activeIdx % steps.length]?.focus();
        }
      });
    });

    segs.forEach((seg, i) => {
      seg.addEventListener("click", () => activate(i, true));
    });

    activate(0, false);
  });
})();

/* ── Phase B: .d2-subnav GPU Sliding Pill Indicator ── */
(function initD2SubnavPill() {
  const navGroups = document.querySelectorAll(".d2-subnav-links");
  if (!navGroups.length) return;

  navGroups.forEach((group) => {
    const links = Array.from(group.querySelectorAll("a"));
    if (!links.length) return;

    const pill = document.createElement("span");
    pill.className = "d2-subnav-pill";
    pill.setAttribute("aria-hidden", "true");
    group.insertBefore(pill, group.firstChild);

    let currentLink = group.querySelector("a.is-current") || links[0];

    function movePill(target) {
      if (!target) return;
      const x = target.offsetLeft;
      const w = target.offsetWidth;
      pill.style.width = `${w}px`;
      pill.style.transform = `translateX(${x}px)`;
      pill.classList.add("is-ready");
    }

    links.forEach((link) => {
      link.addEventListener("mouseenter", () => movePill(link));
      link.addEventListener("focus", () => movePill(link));
      link.addEventListener("click", () => {
        currentLink = link;
        movePill(link);
      });
    });

    group.addEventListener("mouseleave", () => movePill(currentLink));
    window.addEventListener("resize", () => movePill(currentLink));

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => movePill(currentLink));
    }
    movePill(currentLink);
  });
})();
