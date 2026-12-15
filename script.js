/* ── Phase C: Zero-Clutter Option 1 vs Option 2 Typography Switcher (?type=option1|option2) ── */
(function initTypographyOption() {
  const storageKey = "cedeno-typography";
  const valid = new Set(["option1", "option2"]);
  const params = new URLSearchParams(window.location.search);
  const queryOpt = (params.get("type") || "").toLowerCase();
  let active = "option2";

  if (valid.has(queryOpt)) {
    active = queryOpt;
    try {
      sessionStorage.setItem(storageKey, active);
    } catch {}
  } else {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (valid.has(saved)) active = saved;
    } catch {}
  }

  document.documentElement.dataset.typography = active;

  if (active === "option1") {
    document.querySelectorAll('a[href^="/"]').forEach((a) => {
      const raw = a.getAttribute("href");
      if (!raw || raw.startsWith("//") || raw.includes("type=")) return;
      const [pathAndQuery, hash = ""] = raw.split("#");
      const sep = pathAndQuery.includes("?") ? "&" : "?";
      a.setAttribute("href", `${pathAndQuery}${sep}type=option1${hash ? "#" + hash : ""}`);
    });
  }
})();

const body = document.body;
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
const glow = document.querySelector(".cursor-glow");
const langButtons = document.querySelectorAll(".lang-button");
const pathLangMatch = window.location.pathname.match(/^\/(en|de)(?:\/|$)/);
let currentLang = pathLangMatch
  ? pathLangMatch[1]
  : (document.documentElement.lang === "de" ? "de" : localStorage.getItem("cedeno-lang") || "en");

navToggle?.addEventListener("click", () => {
  const open = body.classList.toggle("nav-open");
  navToggle.textContent = open ? dictionary[currentLang].menuClose : dictionary[currentLang].menuOpen;
});

nav?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    body.classList.remove("nav-open");
    navToggle.textContent = dictionary[currentLang].menuOpen;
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

  // Block-level sections & headers
  const blockSelectors = [
    ".page-hero",
    ".section-head",
    ".airy-head",
    ".wide-figure",
    ".d2-overview-showcase",
    ".effector-carousel",
    ".home-video-showcase",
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

  // Staggered child groups (cards, metrics, steps, FAQs)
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

const dictionary = {
  en: {
    menuOpen: "Menu",
    menuClose: "Close",
    nav: ["Technology", "Solutions", "FAQ", "Get Quote"],
    heroTitle: "Cedeno R2: New Standards for Flexibility and Safety of Recovery Robots",
    heroText:
      "Cedeno Technologies is the exclusive German distributor for R2 robotic recovery solutions, with local consulting, deployment support, training, and after-sales service for wellness centers, hotels, salons, recovery studios, senior living operators, and channel partners.",
    metrics: [
      "flexible recovery attachments",
      "multi-unit oversight by existing staff",
      "safety through redundant force monitoring",
      "operation possible"
    ],
    techEyebrow: "Core technology",
    techTitle: "Built for repeatable technique, controlled force, and safer operations.",
    techTitles: ["Advanced body point recognition", "Precision force control", "Tablet workflow", "Multiple safety layers"],
    techTexts: [
      "Body points can be combined with technique replication to support more consistent robot-assisted service delivery.",
      "Redundant force monitoring and controlled feedback help the R2 adjust movement within defined safety boundaries during treatment.",
      "A guided interface helps staff manage settings, body areas, and service flow without turning the product into a black box.",
      "Motion planning, collision detection, visual safeguards, soft limits, body boundary protection, and trajectory monitoring support safer use."
    ],
    solutionsEyebrow: "Solutions",
    solutionsTitle: "Put robotic recovery where people already look for relief.",
    solutionsText: "Cedeno helps operators choose the right R2 room concept, service menu, safety explanation, and local support path before launch.",
    solutionTitles: ["Wellness centers", "Recovery studios", "Hotels and resorts", "Relaxation recovery rooms", "Home wellness users", "Distributors"],
    solutionTexts: [
      "For spa owners and wellness operators who need consistent back, shoulder, leg, and full-body relaxation sessions without depending on one senior therapist.",
      "For gyms, sports wellness centers, trainers, and active adults who want recovery support after workouts, travel, or long workdays.",
      "For hotels, resorts, and clubs that want a distinctive in-room or spa-area body-care experience customers can book as a paid upgrade.",
      "For salons, spas, hotels, and private wellness rooms that want a calm, comfortable, repeatable relaxation recovery experience with clear staff guidance.",
      "For office workers with shoulder and back fatigue, middle-aged and older family members seeking daily relaxation, fitness users needing recovery, and technology-minded households with enough installation space.",
      "For channel partners selling to spas, salons, hotels, recovery centers, and senior care operators who need a differentiated robotic wellness product."
    ],
    solutionBullets: [
      "Standardized body-care protocols",
      "One staff member can supervise multiple rooms",
      "Works as a premium add-on service",
      "Post-training relaxation programs",
      "Leg, waist, back, and shoulder scenarios",
      "Pairs with stretching and recovery services",
      "Quiet guest-service workflow",
      "Memorable technology-led amenity",
      "Premium wellness package potential",
      "Comfort-led service flow",
      "Clear safety boundaries",
      "Repeatable relaxation menu",
      "Private home body-care room",
      "Repeatable relaxation routines",
      "Clear installation and safety requirements",
      "Award-winning product story",
      "Training and onboarding support",
      "Territory and cooperation discussion"
    ],
    scenarioEyebrow: "Deployment environments",
    scenarioTitle: "Adaptable to diverse service rooms",
    scenarioText:
      "R2 can be positioned in wellness centers, traditional wellness centers, beauty salons, community service centers, relaxation recovery rooms, hotels, fitness centers, and sports wellness centers. Each setting needs a different room layout, customer promise, staff workflow, and safety explanation.",
    scenarioTitles: [
      "Wellness Center",
      "Traditional Wellness Center",
      "Beauty Salon",
      "Community Service Center",
      "Relaxation Recovery",
      "Hotel",
      "Fitness Center",
      "Sports Wellness Center"
    ],
    scenarioTexts: [
      "Robotic recovery room for standardized commercial body-care services.",
      "Upgrade existing recovery rooms with robot-assisted service capacity.",
      "Add calm, repeatable body recovery experiences beside aesthetic and longevity services.",
      "Offer supervised wellness access for neighborhood health and relaxation programs.",
      "Offer calm, repeatable body relaxation sessions for guests who want a comfortable guided wellness experience.",
      "Create bookable guest wellness services inside rooms, spa areas, or private suites.",
      "Support members after training with repeatable recovery and relaxation sessions.",
      "Serve athletes and active users with structured post-exercise body-care workflows."
    ],
    trustEyebrows: ["Trust signals", "Local service in Germany"],
    trustTitles: ["Product proof, local responsibility", "Cedeno support from planning to after-sales service."],
    trustTexts: [
      "Cedeno uses product proof, technical documentation, and local service planning to help German buyers evaluate R2 before discussing room setup, staff training, maintenance, and quote terms.",
      "Cedeno is the German contact for R2 purchase planning, installation coordination, team training, maintenance, and ongoing operator support."
    ],
    trustServiceTitles: [
      "R2 planning",
      "After-sales service team",
      "Deployment support",
      "Long-term partner path"
    ],
    trustServiceTexts: [
      "Cedeno coordinates local R2 purchase planning and commercial deployment conversations in Germany.",
      "Local service coordination for training, troubleshooting, maintenance, and operator support.",
      "Room planning, workflow setup, safety explanation, and launch preparation for commercial operators.",
      "Support for wellness centers, hotels, salons, recovery studios, and distribution partners."
    ],
    faqEyebrow: "FAQ",
    faqTitle: "Answer buyer questions directly.",
    faqSummaries: [
      "What business value does the AI recovery robot bring to my location?",
      "How is Cedeno R2 different from professional human therapists?",
      "How is physical safety guaranteed during an autonomous AI robotic recovery session?",
      "What are the ideal commercial scenarios and business models for this equipment?",
      "What local installation, training and after-sales support does Cedeno provide for R2 partners in Germany and DACH?"
    ],
    faqTexts: [
      "Cedeno D2 helps operators add a repeatable robotic recovery offering operated by trained existing staff during venue hours.",
      "Cedeno D2 is designed to support commercial wellness workflows, not replace professional therapists. Modular recovery effectors and a repeatable setup help operators offer guided wellness sessions alongside staff.",
      "Cedeno R2 provides double safety through redundant force monitoring. Cedeno supports planning, training, and safety guidance for each operating site.",
      "Cedeno R2 supports commercial wellness centers, recovery studios, hotels and resorts, relaxation recovery rooms, and channel partners. Cedeno helps each operator plan the R2 room and service workflow.",
      "Cedeno supports R2 partners in Germany and DACH with planning, training, maintenance coordination, and after-sales support. Contact Cedeno to discuss a local R2 deployment."
    ],
    quoteEyebrow: "Conversion",
    quoteTitle: "Collect better leads from day one.",
    quoteText:
      "Tell us your market, service room, target users, timeline, and quantity. We will route your request by home use, B2B deployment, distributor opportunity, or partnership fit.",
    formLabels: ["Name", "Email", "Customer type", "Interested product", "Message"],
    placeholders: ["Your name", "name@company.com", "Tell us your market, quantity, timeline, and use case."],
    customerTypeOptions: ["Select one", "Wellness center", "Recovery studio", "Hotel or resort", "Eldercare facility", "Distributor", "Home user"],
    productOptions: ["R2", "Not sure yet"],
    formButton: "Send inquiry",
    formSubmitting: "Sending...",
    leadSaved: (name) => `Thank you, ${name}. A member of our team will review your enquiry and contact you directly.`,
    leadErrorHtml: 'We could not confirm delivery right now. Your inputs have been preserved — please retry or email <a href="mailto:info@cedeno-tech.de">info@cedeno-tech.de</a>.',
    validation: {
      nameRequired: "Please enter your name.",
      emailRequired: "Please enter your email address.",
      emailInvalid: "Please enter a valid email address.",
      typeRequired: "Please select a customer type.",
      productRequired: "Please select an interested product."
    },
    footer: "Smart Robotics. Intelligent Results.",
    footerContact: "Contact: info@cedeno-tech.de",
    footerNavHeading: "navigation",
    footerNavLinks: ["Technology", "Solutions", "FAQ", "Get Quote"],
    socialHeading: "Social Media",
    legalLinks: ["Terms", "Privacy", "Cookies"],
    cookieSettings: "Cookies",
    consent: {
      title: "Essential browser storage",
      text:
        "This website uses strictly necessary browser storage only—no analytics cookies, no third-party trackers. Aggregated cookieless measurement can be disabled at any time in our cookie information and privacy policy.",
      necessary: "Understood"
    }
  },
  de: {
    menuOpen: "Menü",
    menuClose: "Schließen",
    nav: ["Technologie", "Lösungen", "FAQ", "Angebot"],
    heroTitle: "Cedeno R2: Neue Maßstäbe für Flexibilität und Sicherheit von Recovery-Robotern",
    heroText:
      "Cedeno Technologies ist der exklusive deutsche Distributor für R2 Roboter-Recovery-Lösungen, mit lokaler Beratung, Unterstützung bei der Implementierung, Schulung und After-Sales-Service für Wellness-Center, Hotels, Salons, Recovery-Studios, Seniorenresidenzen und Vertriebspartner.",
    metrics: [
      "flexible Recoveryaufsätze",
      "Betreuung mehrerer Systeme durch bestehendes Personal",
      "Sicherheit durch redundante Kraftüberwachung",
      "Betrieb möglich"
    ],
    techEyebrow: "Kerntechnologie",
    techTitle: "Entwickelt für wiederholbare Technik, kontrollierte Kraft und sichere Abläufe.",
    techTitles: ["Körperpunkt-Erkennung", "Präzise Kraftkontrolle", "Tablet-Workflow", "Mehrere Sicherheitsebenen"],
    techTexts: [
      "Körperpunkte können mit Technikreplikation kombiniert werden, um eine konsistentere robotergestützte Servicequalität zu unterstützen.",
      "Redundante Kraftüberwachung und kontrolliertes Feedback helfen dem R2, Bewegungen während der Behandlung innerhalb definierter Sicherheitsgrenzen anzupassen.",
      "Eine geführte Oberfläche hilft Mitarbeitenden, Einstellungen, Körperbereiche und Serviceabläufe klar zu steuern.",
      "Bewegungsplanung, Kollisionserkennung, visuelle Schutzmechanismen, Soft Limits, Körpergrenzenschutz und Trajektorienüberwachung unterstützen eine sichere Nutzung."
    ],
    solutionsEyebrow: "Lösungen",
    solutionsTitle: "Roboterrecovery dort anbieten, wo Menschen bereits Entlastung suchen.",
    solutionsText: "Cedeno hilft Betreibern, vor dem Start das passende R2 Raumkonzept, Service-Menü, Sicherheitsnarrativ und den lokalen Supportweg zu wählen.",
    solutionTitles: ["Wellness-Center", "Recovery-Studios", "Hotels und Resorts", "Entspannungs-Recovery-Räume", "Private Wellness-Nutzer", "Distributoren"],
    solutionTexts: [
      "Für Spa- und Wellness-Betreiber, die gleichbleibende Rücken-, Schulter-, Bein- und Ganzkörperentspannung anbieten möchten, ohne von einer einzelnen erfahrenen Fachkraft abhängig zu sein.",
      "Für Fitnessstudios, Sports-Wellness-Center, Trainer und aktive Erwachsene, die Unterstützung nach Training, Reisen oder langen Arbeitstagen suchen.",
      "Für Hotels, Resorts und Clubs, die ein besonderes Wellness-Erlebnis im Zimmer oder Spa-Bereich als buchbares Upgrade anbieten möchten.",
      "Für Salons, Spas, Hotels und private Wellnessräume, die eine ruhige, komfortable und wiederholbare Entspannungs-Recovery mit klarer Betreuung anbieten möchten.",
      "Für Büroangestellte mit Schulter- und Rückenbelastung, Familienmitglieder mittleren und höheren Alters, Fitnessnutzer sowie technikaffine Haushalte mit geeignetem Installationsraum.",
      "Für Vertriebspartner, die Spa-, Salon-, Hotel-, Recovery- und Senior-Care-Betreibern ein differenziertes robotisches Wellnessprodukt anbieten möchten."
    ],
    solutionBullets: [
      "Standardisierte Body-Care-Protokolle",
      "Eine Person kann mehrere Räume betreuen",
      "Als Premium-Zusatzservice einsetzbar",
      "Entspannungsprogramme nach dem Training",
      "Szenarien für Beine, Taille, Rücken und Schultern",
      "Ergänzt Stretching- und Recovery-Angebote",
      "Ruhiger Gästeservice-Ablauf",
      "Erinnerungsstarke technologische Zusatzleistung",
      "Potenzial für Premium-Wellnesspakete",
      "Komfortorientierter Serviceablauf",
      "Klare Sicherheitsgrenzen",
      "Wiederholbares Entspannungsangebot",
      "Privater Body-Care-Raum zu Hause",
      "Wiederholbare Entspannungsroutinen",
      "Klare Installations- und Sicherheitsanforderungen",
      "Ausgezeichnete Produktgeschichte",
      "Schulungs- und Onboarding-Unterstützung",
      "Gespräche zu Gebiet und Zusammenarbeit"
    ],
    scenarioEyebrow: "Einsatzumgebungen",
    scenarioTitle: "Anpassbar an verschiedene Serviceräume",
    scenarioText:
      "R2 kann in Wellness-Centern, klassischen Wellnessräumen, Beauty-Salons, Community-Service-Centern, Räumen für Entspannungs-Recovery, Hotels, Fitnesscentern und Sports-Wellness-Centern eingesetzt werden. Jede Umgebung braucht ein eigenes Raumlayout, Kundenversprechen, Team-Workflow und Sicherheitskonzept.",
    scenarioTitles: [
      "Wellness-Center",
      "Klassisches Wellness-Center",
      "Beauty-Salon",
      "Community-Service-Center",
      "Entspannungs-Recovery",
      "Hotel",
      "Fitnesscenter",
      "Sports-Wellness-Center"
    ],
    scenarioTexts: [
      "Robotischer Recovery-Raum für standardisierte kommerzielle Body-Care-Services.",
      "Bestehende Recovery-Räume mit robotergestützter Servicekapazität erweitern.",
      "Entspannung und körperformende Begleiterlebnisse neben Beauty-Behandlungen anbieten.",
      "Betreuten Wellness-Zugang für lokale Gesundheits- und Entspannungsprogramme schaffen.",
      "Ruhige, wiederholbare Körperentspannung für Gäste anbieten, die ein komfortables und geführtes Wellness-Erlebnis suchen.",
      "Buchbare Wellness-Services in Zimmern, Spa-Bereichen oder privaten Suiten schaffen.",
      "Mitglieder nach dem Training mit wiederholbaren Recovery- und Entspannungssitzungen unterstützen.",
      "Athleten und aktive Nutzer mit strukturierten Body-Care-Abläufen nach dem Sport bedienen."
    ],
    trustEyebrows: ["Vertrauenssignale", "Lokaler Service in Deutschland"],
    trustTitles: ["Produktnachweis, lokale Verantwortung", "Cedeno Begleitung von der Planung bis zum After-Sales-Service."],
    trustTexts: [
      "Cedeno nutzt Produktnachweise, technische Dokumentation und lokale Serviceplanung, damit deutsche Käufer R2 vor Raumsetup, Teamschulung, Wartung und Angebot realistisch bewerten können.",
      "Cedeno ist die deutsche Anlaufstelle für R2 Kaufplanung, Installationskoordination, Teamschulung, Wartung und fortlaufende Betreiberunterstützung."
    ],
    trustServiceTitles: [
      "R2 Planung",
      "After-Sales-Service-Team",
      "Implementierungsunterstützung",
      "Langfristiger Partnerpfad"
    ],
    trustServiceTexts: [
      "Cedeno koordiniert die lokale R2 Kaufplanung und Gespräche zur kommerziellen Implementierung in Deutschland.",
      "Lokale Servicekoordination für Schulung, Fehlersuche, Wartung und Betreiberunterstützung.",
      "Raumplanung, Workflow-Einrichtung, Sicherheitserklärung und Startvorbereitung für kommerzielle Betreiber.",
      "Unterstützung für Wellness-Center, Hotels, Salons, Recovery-Studios und Vertriebspartner."
    ],
    faqEyebrow: "FAQ",
    faqTitle: "Käuferfragen direkt beantworten.",
    faqSummaries: [
      "Welchen geschäftlichen Mehrwert bringt der KI-Recovery-Roboter für meinen Standort?",
      "Wie unterscheidet sich Cedeno R2 von professionellen menschlichen Therapeuten?",
      "Wie wird die körperliche Sicherheit während einer autonomen KI-Roboterrecovery gewährleistet?",
      "Welche kommerziellen Szenarien und Geschäftsmodelle eignen sich ideal für dieses Gerät?",
      "Welche lokale Installation, Schulung und After-Sales-Unterstützung bietet Cedeno für R2 Partner in Deutschland und der DACH-Region?"
    ],
    faqTexts: [
      "Cedeno D2 hilft Betreibern, ein wiederholbares robotisches Recovery-Angebot einzuführen, das während der Öffnungszeiten vom bestehenden Team bedient wird.",
      "Cedeno D2 ist dafür konzipiert, kommerzielle Wellness-Workflows zu unterstützen, nicht professionelle Therapeuten zu ersetzen. Modulare Effektoren und ein wiederholbarer Ablauf unterstützen geführte Wellness-Sessions neben dem Personal.",
      "Cedeno R2 bietet doppelte Sicherheit durch redundante Kraftüberwachung. Cedeno unterstützt Planung, Schulung und Sicherheitshinweise für jeden Betriebsstandort.",
      "Cedeno R2 unterstützt kommerzielle Wellness-Center, Recovery-Studios, Hotels und Resorts, Entspannungs-Recoveryräume sowie Vertriebspartner. Cedeno hilft jedem Betreiber bei der Planung des R2-Raums und Service-Workflows.",
      "Cedeno unterstützt R2 Partner in Deutschland und der DACH-Region mit Planung, Schulung, Wartungskoordination und After-Sales-Support. Kontaktieren Sie Cedeno, um eine lokale R2-Implementierung zu besprechen."
    ],
    quoteEyebrow: "Kontakt",
    quoteTitle: "Von Anfang an bessere Anfragen erfassen.",
    quoteText:
      "Nennen Sie Markt, Serviceraum, Zielgruppe, Zeitplan und Menge. Wir ordnen Ihre Anfrage nach privater Nutzung, B2B-Implementierung, Vertrieb oder Partnerschaft ein.",
    formLabels: ["Name", "E-Mail", "Kundentyp", "Interessiertes Produkt", "Nachricht"],
    placeholders: ["Ihr Name", "name@firma.de", "Nennen Sie Markt, Menge, Zeitplan und Einsatzfall."],
    customerTypeOptions: ["Bitte wählen", "Wellness-Center", "Recovery-Studio", "Hotel oder Resort", "Senioreneinrichtung", "Distributor", "Privatnutzer"],
    productOptions: ["R2", "Noch nicht sicher"],
    formButton: "Anfrage senden",
    formSubmitting: "Wird gesendet...",
    leadSaved: (name) => `Vielen Dank, ${name}. Ein Mitglied unseres Teams prüft Ihre Anfrage und meldet sich direkt bei Ihnen.`,
    leadErrorHtml: 'Die Übermittlung konnte derzeit nicht bestätigt werden. Ihre Eingaben bleiben erhalten — bitte versuchen Sie es erneut oder schreiben Sie an <a href="mailto:info@cedeno-tech.de">info@cedeno-tech.de</a>.',
    validation: {
      nameRequired: "Bitte geben Sie Ihren Namen ein.",
      emailRequired: "Bitte geben Sie Ihre E-Mail-Adresse ein.",
      emailInvalid: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      typeRequired: "Bitte wählen Sie einen Kundentyp aus.",
      productRequired: "Bitte wählen Sie ein Produkt aus."
    },
    footer: "Smart Robotics. Intelligent Results.",
    footerContact: "Kontakt: info@cedeno-tech.de",
    footerNavHeading: "Navigation",
    footerNavLinks: ["Technologie", "Lösungen", "FAQ", "Angebot"],
    socialHeading: "Social Media",
    legalLinks: ["Terms", "Privacy", "Cookies"],
    cookieSettings: "Cookies",
    consent: {
      title: "Technisch notwendige Speicherung",
      text:
        "Diese Website nutzt ausschließlich technisch notwendige Browserspeicherung – keine Analyse-Cookies, keine Drittanbieter-Tracker. Die aggregierte cookiefreie Messung können Sie jederzeit in unseren Cookie-Hinweisen und der Datenschutzerklärung deaktivieren.",
      necessary: "Verstanden"
    }
  }
};

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (node && value) node.textContent = value;
}

function setAll(selector, values) {
  document.querySelectorAll(selector).forEach((node, index) => {
    if (values[index]) node.textContent = values[index];
  });
}

function applyLanguage(lang) {
  const nextLang = dictionary[lang] ? lang : "en";
  const copy = dictionary[nextLang];
  currentLang = nextLang;
  localStorage.setItem("cedeno-lang", nextLang);
  document.documentElement.lang = nextLang;
  langButtons.forEach((button) => {
    const active = button.dataset.lang === nextLang;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });

  setText(".nav-toggle", body.classList.contains("nav-open") ? copy.menuClose : copy.menuOpen);

  // The dictionary below was written against the original single-page layout:
  // it rewrites textContent by position, so on any other page it overwrites
  // real copy with the wrong strings. Page copy now lives in the HTML (which
  // is also what crawlers need), so only the legacy page opts in.
  const legacyI18n = document.body.hasAttribute("data-legacy-i18n");
  if (legacyI18n) {
  setAll(".site-nav a", copy.nav);
  setText(".hero-copy h1", copy.heroTitle);
  setText(".hero-lede", copy.heroText);
  setAll(".metric-row span", copy.metrics);
  setText("#technology .section-heading .eyebrow", copy.techEyebrow);
  setText("#technology .section-heading h2", copy.techTitle);
  setAll(".tech-card h3", copy.techTitles);
  setAll(".tech-card p", copy.techTexts);
  setText("#solutions .section-heading .eyebrow", copy.solutionsEyebrow);
  setText("#solutions .section-heading h2", copy.solutionsTitle);
  setText("#solutions .section-heading > p:not(.eyebrow)", copy.solutionsText);
  setAll(".solution-card h3", copy.solutionTitles);
  setAll(".solution-card p", copy.solutionTexts);
  setAll(".solution-card li", copy.solutionBullets);
  setText(".scenario-intro .eyebrow", copy.scenarioEyebrow);
  setText(".scenario-intro h3", copy.scenarioTitle);
  setText(".scenario-intro p:last-child", copy.scenarioText);
  setAll(".scenario-card strong", copy.scenarioTitles);
  setAll(".scenario-card span", copy.scenarioTexts);
  setAll(".trust-card > div:not(.service-proof-grid) .eyebrow", copy.trustEyebrows);
  setAll(".trust-card > div:not(.service-proof-grid) h2", copy.trustTitles);
  setAll(".trust-card > div:not(.service-proof-grid) > p:last-child", copy.trustTexts);
  setAll(".service-proof-grid strong", copy.trustServiceTitles);
  setAll(".service-proof-grid p", copy.trustServiceTexts);
  setText(".faq-section .section-heading .eyebrow", copy.faqEyebrow);
  setText(".faq-section .section-heading h2", copy.faqTitle);
  setAll(".faq-list summary", copy.faqSummaries);
  setAll(".faq-list details p", copy.faqTexts);
  setText(".quote-copy .eyebrow", copy.quoteEyebrow);
  setText(".quote-copy h2", copy.quoteTitle);
  setText(".quote-copy p:last-child", copy.quoteText);
  document.querySelectorAll(".lead-form label").forEach((label, index) => {
    const firstText = Array.from(label.childNodes).find((node) => node.nodeType === Node.TEXT_NODE);
    if (firstText && copy.formLabels[index]) firstText.nodeValue = `\n            ${copy.formLabels[index]}\n            `;
  });
  document.querySelector('input[name="name"]')?.setAttribute("placeholder", copy.placeholders[0]);
  document.querySelector('input[name="email"]')?.setAttribute("placeholder", copy.placeholders[1]);
  document.querySelector('textarea[name="message"]')?.setAttribute("placeholder", copy.placeholders[2]);
  setAll('select[name="type"] option', copy.customerTypeOptions);
  setAll('select[name="product"] option', copy.productOptions);
  setText(".lead-form button", copy.formButton);
  setText(".site-footer p", copy.footer);
  setText(".footer-contact", copy.footerContact);
  setText(".footer-links h2", copy.footerNavHeading);
  setAll(".footer-links a", copy.footerNavLinks);
  setText(".footer-social h2", copy.socialHeading);
  setAll(".legal-links a", copy.legalLinks);
  setText(".footer-cookie-settings", copy.cookieSettings);
  }

  // Chrome that exists on every page: the essential-storage notice.
  setText(".cookie-consent h2", copy.consent.title);
  const consentText = document.querySelector(".cookie-consent p");
  if (consentText) {
    if (currentLang === "de") {
      consentText.innerHTML = copy.consent.text
        .replace("Cookie-Hinweisen", '<a href="/cookies.html">Cookie-Hinweisen</a>')
        .replace("Datenschutzerklärung", '<a href="/privacy.html">Datenschutzerklärung</a>');
    } else {
      consentText.innerHTML = copy.consent.text
        .replace("cookie information", '<a href="/cookies.html">cookie information</a>')
        .replace("privacy policy", '<a href="/privacy.html">privacy policy</a>');
    }
  }
  setText('[data-consent-action="necessary"]', copy.consent.necessary);
  clearFormValidity();
}

langButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetLang = button.dataset.lang || "en";
    localStorage.setItem("cedeno-lang", targetLang);
    if (pathLangMatch) {
      const nextPath = window.location.pathname.replace(/^\/(en|de)(?=\/|$)/, `/${targetLang}`);
      if (nextPath !== window.location.pathname) {
        const typeSuffix = document.documentElement.dataset.typography === "option1" ? "?type=option1" : "";
        window.location.href = nextPath + typeSuffix + window.location.hash;
        return;
      }
    }
    applyLanguage(targetLang);
  });
});

applyLanguage(currentLang);

// Pre-select contact form interest when arriving via #discuss, #demo, #partner, #support, or #estimator
(function syncContactIntentFromHash() {
  const interestSelect = document.querySelector('#lead-form select[name="product"]');
  if (!interestSelect) return;
  const applyHashIntent = () => {
    const hash = window.location.hash;
    const matchByHash = {
      "#discuss": "Discuss a Venue Project",
      "#demo": "Berlin Demo",
      "#fibo": "FIBO Meeting",
      "#estimator": "Business Case Estimate",
      "#partner": "Partnership",
      "#support": "Support"
    };
    const targetVal = matchByHash[hash];
    if (targetVal) {
      const opt = Array.from(interestSelect.options).find(
        (o) => o.value === targetVal || o.textContent.trim() === targetVal
      );
      if (opt) interestSelect.value = opt.value;
    }
  };
  applyHashIntent();
  window.addEventListener("hashchange", applyHashIntent);
})();

// RoboSculptor-inspired Hero Typewriter Effect (Cedeno D2 fixed, subtitle typed)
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

// Velto-Inspired Interactive "+" Hotspot Product Showcase (/en/d2/ & /de/d2/)
(function initD2HotspotHero() {
  const hero = document.querySelector("[data-d2-hotspot-hero]");
  if (!hero) return;

  const isDe = document.documentElement.lang === "de";
  const effectors = isDe
    ? [
        {
          num: "01",
          title: "Multiheat",
          badge: "★ Flaggschiff-Hauptaufsatz · I",
          zones: "Schultern · Oberer Rücken · Unterer Rücken · Bauch",
          desc: "Konturgenaue Kontaktwärme für gleichmäßige Öl-Recovery. RF und sanfte EMS bleiben ab Werk aus — nur für zertifizierte Studios.",
          img: "/assets/effectors/multiheat-head.png",
          pills: [
            "Reine Kontaktwärme",
            { label: "RF & EMS optional*", switchable: true }
          ],
          complianceNote:
            '*Standardbetrieb mit reiner Kontaktwärme ohne Zertifikat. Optionale RF &amp; EMS sind ab Werk deaktiviert und erfordern Fachkunde (in DE: NiSV). <a class="d2-compliance-link" href="/de/d2/safety/">Sicherheit &amp; Compliance &rarr;</a>',
          venues: "Hotels & Spa · Beauty & Longevity",
          cta: "So funktioniert D2 ↓"
        },
        {
          num: "02",
          title: "Shockwave",
          badge: "Tiefen-Recovery · II",
          zones: "Schultern · Oberer Rücken · Unterer Rücken",
          desc: "Schnelle mechanische Impulse entlang der Rückenmuskulatur — ideal nach dem Sport oder langen Bürotagen.",
          img: "/assets/effectors/shockwave-head.png",
          pills: ["Tiefenimpuls", "Nach dem Training"],
          venues: "Fitness & Recovery · Hotels & Spa",
          cta: "So funktioniert D2 ↓"
        },
        {
          num: "03",
          title: "Acupoint",
          badge: "Präzisionsdruck · III",
          zones: "Schultern · Oberer Rücken · Unterer Rücken",
          desc: "Fingerspitzen-ähnlicher Druck, Kneten und Klopfen entlang jeder Rückenkontur — sanft geführt per Echtzeit-Kraftregelung.",
          img: "/assets/effectors/acupoint-head.png",
          pills: ["Präzisionsdruck", "Echtzeit-Kraft"],
          venues: "Hotels & Spa · Physio-Selbstzahler",
          cta: "So funktioniert D2 ↓"
        },
        {
          num: "04",
          title: "VitaCup · Cupping",
          badge: "Spezial-Upgrade · IV",
          zones: "Schultern · Oberer Rücken · Unterer Rücken",
          desc: "Rhythmisches Unterdruck-Schröpfen, Gua Sha und sanftes Gleiten in einem Modul — mit sensorgesteuertem Ansaugen und Lösen.",
          img: "/assets/effectors/vitacup-head.png",
          pills: ["Sensor-Vakuum", "Rhythmisches Gleiten"],
          venues: "Beauty & Longevity · Hotels & Spa",
          cta: "So funktioniert D2 ↓"
        }
      ]
    : [
        {
          num: "01",
          title: "Multiheat",
          badge: "★ Flagship Primary · I",
          zones: "Shoulders · Upper Back · Lower Back · Abdomen",
          desc: "Contoured contact warmth for smooth full-back oil recovery. RF and gentle EMS stay off unless enabled by certified venues.",
          img: "/assets/effectors/multiheat-head.png",
          pills: [
            "Pure Contact Heat",
            { label: "Optional RF & EMS*", switchable: true }
          ],
          complianceNote:
            '*Runs out of the box in pure Contact Heat mode&mdash;no permit needed. Optional RF &amp; EMS stay off by default and require certification (e.g. NiSV in DE). <a class="d2-compliance-link" href="/en/d2/safety/">Safety &amp; compliance &rarr;</a>',
          venues: "Hotels & Spa · Beauty & Longevity",
          cta: "See how D2 works ↓"
        },
        {
          num: "02",
          title: "Shockwave",
          badge: "Core Recovery · II",
          zones: "Shoulders · Upper Back · Lower Back",
          desc: "Rapid mechanical pulses targeting tight muscles along the back\u2014built for post-training recovery and long desk days.",
          img: "/assets/effectors/shockwave-head.png",
          pills: ["Deep Pulse Recovery", "Post-Workout Feel"],
          venues: "Fitness & Recovery · Hotels & Spa",
          cta: "See how D2 works ↓"
        },
        {
          num: "03",
          title: "Acupoint",
          badge: "Precision Touch · III",
          zones: "Shoulders · Upper Back · Lower Back",
          desc: "Fingertip-inspired pressure, kneading and tapping along back contours, smoothly guided by real-time force control.",
          img: "/assets/effectors/acupoint-head.png",
          pills: ["Precision Pressure", "Real-Time Force"],
          venues: "Hotels & Spa · Physio Self-Pay",
          cta: "See how D2 works ↓"
        },
        {
          num: "04",
          title: "VitaCup · Cupping",
          badge: "Specialty Add-On · IV",
          zones: "Shoulders · Upper Back · Lower Back",
          desc: "Rhythmic suction cupping, gua sha and smooth gliding in one module\u2014with sensor-controlled suction and gentle release.",
          img: "/assets/effectors/vitacup-head.png",
          pills: ["Sensor Vacuum", "Rhythmic Gliding"],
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
  const complianceEl = hero.querySelector("[data-inspector-compliance]");
  const venuesEl = hero.querySelector("[data-inspector-venues]");
  const jumpBtn = hero.querySelector("[data-inspector-jump]");

  let current = 0;

  function selectHotspot(index, syncCarousel = false) {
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
            .map((p) => {
              if (typeof p === "string") {
                return `<span class="d2-inspector-pill">${p}</span>`;
              }
              const cls = p.switchable ? "d2-inspector-pill is-switchable" : "d2-inspector-pill";
              const ico = p.switchable ? '<span class="d2-pill-toggle" aria-hidden="true"></span>' : "";
              return `<span class="${cls}">${ico}${p.label}</span>`;
            })
            .join("");
        }
        if (complianceEl) {
          if (item.complianceNote) {
            complianceEl.innerHTML = item.complianceNote;
            complianceEl.hidden = false;
          } else {
            complianceEl.hidden = true;
            complianceEl.innerHTML = "";
          }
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
    }

    if (syncCarousel) {
      const targetTab = document.querySelector(`[data-effector-tab="${current}"]`);
      if (targetTab instanceof HTMLElement) {
        targetTab.click();
      }
    }
  }

  const EFFECTOR_KEYS = ["multiheat", "shockwave", "tuina", "vitacup"];

  nodes.forEach((node, idx) => {
    node.addEventListener("click", () => {
      selectHotspot(idx, true);
      window.CedenoAnalytics?.track("d2_hotspot_click", {
        hotspot_idx: idx,
        hotspot_key: EFFECTOR_KEYS[idx] || "unknown",
      });
    });
  });

  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => {
      selectHotspot(idx, true);
      window.CedenoAnalytics?.track("d2_hotspot_click", {
        hotspot_idx: idx,
        hotspot_key: EFFECTOR_KEYS[idx] || "unknown",
      });
    });
  });

  prevBtn?.addEventListener("click", () => selectHotspot(current - 1, true));
  nextBtn?.addEventListener("click", () => selectHotspot(current + 1, true));

  hero.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectHotspot(current + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectHotspot(current - 1, true);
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
    void activeTab.offsetWidth; // force reflow so 5s progress bar restarts cleanly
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

  const CAROUSEL_KEYS = ["multiheat", "shockwave", "tuina", "vitacup"];

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
      showSlide(idx);
      startAutoPlay();
      window.CedenoAnalytics?.track("d2_effector_select", {
        effector_key: CAROUSEL_KEYS[idx] || "unknown",
      });
    });
  });

  document.querySelectorAll("[data-effector-jump]").forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.getAttribute("data-effector-jump") || 0);
      showSlide(idx);
      startAutoPlay();
      window.CedenoAnalytics?.track("d2_effector_select", {
        effector_key: CAROUSEL_KEYS[idx] || "unknown",
      });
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

// Interactive ROI & Payback Slider Calculator (Solutions page /en/solutions/ & /de/solutions/)
(function initRoiCalculator() {
  const calc = document.querySelector("[data-roi-calculator]");
  if (!calc) return;

  const sessionsInput = calc.querySelector("[data-roi-sessions]");
  const priceInput = calc.querySelector("[data-roi-price]");
  const sessionsDisplay = calc.querySelector("[data-roi-sessions-val]");
  const priceDisplay = calc.querySelector("[data-roi-price-val]");
  const monthlyDisplay = calc.querySelector("[data-roi-monthly]");
  const annualDisplay = calc.querySelector("[data-roi-annual]");
  const paybackDisplay = calc.querySelector("[data-roi-payback]");
  const isDe = document.documentElement.lang === "de";

  const OPERATING_DAYS_PER_MONTH = 26;
  const CAPEX_BASELINE_EUR = 38000;

  function formatEur(val) {
    return new Intl.NumberFormat(isDe ? "de-DE" : "en-IE", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0
    }).format(val);
  }

  function updateRoi() {
    const sessions = Number(sessionsInput?.value || 6);
    const price = Number(priceInput?.value || 65);
    const monthlyRev = sessions * price * OPERATING_DAYS_PER_MONTH;
    const annualRev = monthlyRev * 12;
    const rawMonths = CAPEX_BASELINE_EUR / Math.max(1, monthlyRev);
    const monthsRounded = Math.max(1.5, Math.round(rawMonths * 10) / 10);

    if (sessionsDisplay) {
      sessionsDisplay.textContent = isDe ? `${sessions} / Tag` : `${sessions} / day`;
    }
    if (priceDisplay) {
      priceDisplay.textContent = `€${price}`;
    }
    if (monthlyDisplay) {
      monthlyDisplay.textContent = formatEur(monthlyRev);
    }
    if (annualDisplay) {
      annualDisplay.textContent = formatEur(annualRev);
    }
    if (paybackDisplay) {
      const monthStr = isDe
        ? `~${monthsRounded.toString().replace(".", ",")} Monate`
        : `~${monthsRounded} months`;
      paybackDisplay.textContent = monthStr;
    }
  }

  sessionsInput?.addEventListener("input", updateRoi);
  priceInput?.addEventListener("input", updateRoi);
  updateRoi();
})();

// Homepage Showcase Video Sound Toggle
(function initVideoSoundToggle() {
  const frame = document.querySelector(".home-video-frame");
  if (!frame) return;
  const video = frame.querySelector("video");
  const source = video?.querySelector("source");
  const btn = frame.querySelector("[data-video-sound-toggle]");
  const label = frame.querySelector("[data-sound-label]");
  if (!video || !btn) return;
  const isDe = currentLang === "de" || document.documentElement.lang === "de";

  const expectedSrc = isDe
    ? "/assets/cedeno-d2-showcase-de.mp4?v=20261214-vo4"
    : "/assets/cedeno-d2-showcase.mp4?v=20261214-vo4";
  if (source && source.getAttribute("src") !== expectedSrc) {
    source.setAttribute("src", expectedSrc);
    video.load();
  }

  function syncState() {
    const unmuted = !video.muted;
    btn.setAttribute("aria-pressed", unmuted ? "true" : "false");
    if (label) {
      label.textContent = unmuted
        ? (isDe ? "Ton aus" : "Sound Off")
        : (isDe ? "Ton an · DE-Stimme" : "Sound On · EN Voiceover");
    }
  }

  btn.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) {
      video.play().catch(() => {});
    }
    syncState();
    window.CedenoAnalytics?.track("video_sound_toggle", {
      action: video.muted ? "mute" : "unmute",
      video_id: "home_d2_showcase",
      video_sec: Math.round(video.currentTime || 0),
    });
  });

  const milestonesHit = new Set();
  video.addEventListener("timeupdate", () => {
    if (!video.duration || !isFinite(video.duration)) return;
    const pct = (video.currentTime / video.duration) * 100;
    [25, 50, 75, 100].forEach((m) => {
      if (pct >= m && !milestonesHit.has(m)) {
        milestonesHit.add(m);
        window.CedenoAnalytics?.track("video_progress", {
          video_id: "home_d2_showcase",
          milestone: String(m),
          is_muted: Boolean(video.muted),
        });
      }
    });
  });

  video.addEventListener("volumechange", syncState);
})();

const leadForm = document.querySelector("#lead-form");
const formNote = document.querySelector("#form-note");
const cookieConsent = document.querySelector(".cookie-consent");
const storedConsent = localStorage.getItem("cedeno-cookie-consent");

if (storedConsent) {
  cookieConsent?.classList.add("hidden");
}

function storeConsent() {
  localStorage.setItem("cedeno-cookie-consent", "necessary");
  cookieConsent?.classList.add("hidden");
}

document.querySelectorAll("[data-consent-action]").forEach((button) => {
  button.addEventListener("click", () => {
    storeConsent();
  });
});

document.querySelectorAll(".footer-cookie-settings, [data-open-cookie-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    cookieConsent?.classList.remove("hidden");
  });
});

function setFieldValidity(field) {
  const messages = dictionary[currentLang].validation;
  field.setCustomValidity("");
  if (field.validity.valueMissing) {
    const requiredMessages = {
      name: messages.nameRequired,
      email: messages.emailRequired,
      type: messages.typeRequired,
      product: messages.productRequired
    };
    field.setCustomValidity(requiredMessages[field.name] || messages.nameRequired);
  } else if (field.validity.typeMismatch && field.name === "email") {
    field.setCustomValidity(messages.emailInvalid);
  }
}

function clearFormValidity() {
  document.querySelectorAll("#lead-form input, #lead-form select, #lead-form textarea").forEach((field) => {
    field.setCustomValidity("");
  });
}

document.querySelectorAll("#lead-form input, #lead-form select, #lead-form textarea").forEach((field) => {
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
  const invalidFields = Array.from(leadForm.querySelectorAll("input, select, textarea"))
    .filter((field) => !field.checkValidity())
    .map((field) => field.name || field.id)
    .filter(Boolean);
  if (firstInvalid) {
    window.CedenoAnalytics?.track("form_validation_error", {
      form_kind: leadForm.dataset.formKind || "contact",
      invalid_fields: invalidFields.join(","),
    });
    firstInvalid.reportValidity();
    return;
  }
  const copy = dictionary[currentLang];
  const button = leadForm.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(leadForm).entries());
  const payload = window.CedenoLeadCapture.buildLeadPayload(data, {
    formKind: leadForm.dataset.formKind || "contact",
    language: currentLang,
    source: window.location.href
  });

  window.CedenoAnalytics?.track("form_submit_attempt", {
    form_kind: payload.form_kind || "contact",
    org_type: data.type || "",
    main_interest: data.product || "",
    demo_type: data.demo_type || "",
  });
  const tStart = Date.now();

  if (button) {
    button.disabled = true;
    button.classList.remove("is-confirmed");
    button.classList.add("is-submitting");
    button.textContent = copy.formSubmitting;
  }
  if (formNote) {
    formNote.dataset.state = "pending";
    formNote.textContent = copy.formSubmitting;
  }

  try {
    await window.CedenoLeadCapture.submitLead(payload);
    window.CedenoAnalytics?.track("form_submit_result", {
      form_kind: payload.form_kind || "contact",
      result: "success",
      latency_ms: Date.now() - tStart,
    });
    if (formNote) {
      formNote.dataset.state = "success";
      formNote.textContent = copy.leadSaved(payload.name);
    }
    if (button) {
      button.classList.remove("is-submitting");
      button.classList.add("is-confirmed");
    }
    leadForm.reset();
    leadForm.classList.add("submitted");
  } catch (error) {
    console.error("Lead submission failed", error);
    const st = error && error.status;
    const resType = st >= 500 ? "http_5xx" : st >= 400 ? "http_4xx" : "network_error";
    window.CedenoAnalytics?.track("form_submit_result", {
      form_kind: payload.form_kind || "contact",
      result: resType,
      latency_ms: Date.now() - tStart,
    });
    if (st === 400 && Array.isArray(error.fields) && error.fields.length) {
      window.CedenoAnalytics?.track("form_validation_error", {
        form_kind: payload.form_kind || "contact",
        invalid_fields: error.fields.join(","),
      });
    }
    if (formNote) {
      formNote.dataset.state = "error";
      formNote.innerHTML = copy.leadErrorHtml;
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

  // Generate 150 deterministic 3D particles in Cedeno mist-teal & champagne-gold
  const particles = [];
  for (let i = 0; i < 150; i++) {
    const theta = i * 2.39996323; // golden angle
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
    const tilt = -0.46; // ~ -26.5deg diagonal angle matching Harness flow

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


/* ── Phase 2: Hero Ambient Video Pause/Play & Slow-Network Fallback ── */
(function initHeroAmbientVideoControls() {
  const video = document.querySelector(".cinema-hero-video");
  const toggleBtn = document.querySelector("[data-hero-video-toggle]");
  if (!video || !toggleBtn) return;

  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const slowOrSaveData = Boolean(
    conn && (conn.saveData || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")
  );

  function syncUi() {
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
  }

  toggleBtn.addEventListener("click", () => {
    const wasPaused = video.paused;
    if (wasPaused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    window.CedenoAnalytics?.track("video_progress", {
      video_id: "home_hero_ambient",
      milestone: wasPaused ? "ambient_play" : "ambient_pause",
      is_muted: true,
    });
  });

  video.addEventListener("play", syncUi);
  video.addEventListener("pause", syncUi);
  syncUi();
})();

/* ── Phase 2: Two-Stage Interactive Business Case Estimator ── */
(function initBusinessCaseEstimator() {
  const estimators = document.querySelectorAll("[data-business-estimator]");
  if (!estimators.length) return;

  const isDe = document.documentElement.lang === "de";

  function formatEuro(val) {
    return "€" + Math.round(val).toLocaleString(isDe ? "de-DE" : "en-US");
  }

  estimators.forEach((root) => {
    const venueEl = root.querySelector('[name="est_venue"]');
    const priceEl = root.querySelector('[name="est_price"]');
    const sessionsEl = root.querySelector('[name="est_sessions"]');
    const daysEl = root.querySelector('[name="est_days"]');
    const unitsEl = root.querySelector('[name="est_units"]');
    const modelEl = root.querySelector('[name="est_model"]');

    const monthlyOut = root.querySelector("[data-est-monthly]");
    const annualOut = root.querySelector("[data-est-annual]");
    const dailyOut = root.querySelector("[data-est-daily]");
    const utilOut = root.querySelector("[data-est-util]");

    const expandBtn = root.querySelector("[data-estimator-expand]");
    const stage2Panel = root.querySelector("[data-estimator-stage2]");
    const stage2Form = root.querySelector("[data-estimator-form]");
    const stage2Note = root.querySelector("[data-estimator-note]");

    function getSnapshot() {
      const price = Math.max(0, Number(priceEl?.value || 0));
      const sessions = Math.max(0, Number(sessionsEl?.value || 0));
      const days = Math.max(1, Math.min(31, Number(daysEl?.value || 26)));
      const units = Math.max(1, Number(unitsEl?.value || 1));
      const monthlyGross = price * sessions * days * units;
      const annualGross = monthlyGross * 12;
      const dailyUsage = sessions * units;
      const utilisation = Math.min(100, Math.round((sessions / 14) * 100));
      return {
        venue: venueEl?.value || "Hotels & Spa",
        price,
        sessions,
        days,
        units,
        model: modelEl?.value || "Direct Purchase",
        monthlyGross,
        annualGross,
        dailyUsage,
        utilisation,
      };
    }

    function syncSliderVisuals() {
      const sliderPairs = [
        { el: priceEl, out: root.querySelector('[data-slider-val="est_price"]'), fmt: (v) => `€${v}` },
        { el: sessionsEl, out: root.querySelector('[data-slider-val="est_sessions"]'), fmt: (v) => (isDe ? `${v} / Tag` : `${v} / day`) },
        { el: daysEl, out: root.querySelector('[data-slider-val="est_days"]'), fmt: (v) => (isDe ? `${v} Tage` : `${v} days`) },
        { el: unitsEl, out: root.querySelector('[data-slider-val="est_units"]'), fmt: (v) => (isDe ? `${v} ${Number(v) === 1 ? "System" : "Systeme"}` : `${v} ${Number(v) === 1 ? "unit" : "units"}`) },
      ];
      sliderPairs.forEach(({ el, out, fmt }) => {
        if (!el) return;
        const min = Number(el.min || 0);
        const max = Number(el.max || 100);
        const val = Number(el.value || min);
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
      const s = getSnapshot();
      if (monthlyOut) monthlyOut.textContent = formatEuro(s.monthlyGross);
      if (annualOut) annualOut.textContent = formatEuro(s.annualGross);
      if (dailyOut) dailyOut.textContent = isDe ? `${s.dailyUsage} / Tag` : `${s.dailyUsage} / day`;
      if (utilOut) utilOut.textContent = `${s.utilisation}%`;
      if (isInteractive) {
        [monthlyOut, annualOut, dailyOut, utilOut].forEach(pulseMetric);
      }
    }

    let estTimer = null;
    function getRevBucket(monthly) {
      if (monthly < 5000) return "<5k";
      if (monthly < 15000) return "5k-15k";
      if (monthly < 30000) return "15k-30k";
      return "30k+";
    }
    function scheduleEstTrack() {
      window.clearTimeout(estTimer);
      estTimer = window.setTimeout(() => {
        const s = getSnapshot();
        window.CedenoAnalytics?.markEstimatorTouched(s);
        window.CedenoAnalytics?.track("estimator_adjust", {
          vertical: venueEl?.value || "solutions",
          price_eur: s.price,
          sessions_day: s.sessions,
          days_month: s.days,
          units: s.units,
          est_monthly_rev_bucket: getRevBucket(s.monthlyGross),
        });
      }, 800);
    }

    [venueEl, priceEl, sessionsEl, daysEl, unitsEl, modelEl].forEach((el) => {
      el?.addEventListener("input", () => { render(true); scheduleEstTrack(); });
      el?.addEventListener("change", () => { render(true); scheduleEstTrack(); });
    });

    expandBtn?.addEventListener("click", () => {
      if (!stage2Panel) return;
      const isHidden = stage2Panel.hidden;
      stage2Panel.hidden = !isHidden;
      expandBtn.setAttribute("aria-expanded", String(isHidden));
      if (isHidden) {
        const s = getSnapshot();
        window.CedenoAnalytics?.markEstimatorTouched(s);
        window.CedenoAnalytics?.track("estimator_form_open", {
          vertical: s.venue || "solutions",
          est_monthly_rev_bucket: getRevBucket(s.monthlyGross),
          units: s.units,
        });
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
        const invalidFields = fields
          .filter((f) => !f.checkValidity())
          .map((f) => f.name || f.id)
          .filter(Boolean);
        window.CedenoAnalytics?.track("form_validation_error", {
          form_kind: "estimator",
          invalid_fields: invalidFields.join(","),
        });
        firstInvalid.reportValidity();
        return;
      }

      const snap = getSnapshot();
      const raw = Object.fromEntries(new FormData(stage2Form).entries());
      const payload = window.CedenoLeadCapture.buildLeadPayload(
        {
          ...raw,
          type: snap.venue,
          product: "Business Case Estimate",
        },
        {
          formKind: "estimator",
          estimator: snap,
          language: currentLang,
          source: window.location.href,
        }
      );

      window.CedenoAnalytics?.track("form_submit_attempt", {
        form_kind: "estimator",
        org_type: snap.venue || "",
        main_interest: "Business Case Estimate",
        demo_type: "",
      });
      const tStart = Date.now();

      const btn = stage2Form.querySelector('button[type="submit"]');
      const copy = dictionary[currentLang];
      if (btn) {
        btn.disabled = true;
        btn.classList.remove("is-confirmed");
        btn.classList.add("is-submitting");
        btn.textContent = copy.formSubmitting;
      }
      if (stage2Note) {
        stage2Note.dataset.state = "pending";
        stage2Note.textContent = copy.formSubmitting;
      }

      try {
        await window.CedenoLeadCapture.submitLead(payload);
        window.CedenoAnalytics?.track("form_submit_result", {
          form_kind: "estimator",
          result: "success",
          latency_ms: Date.now() - tStart,
        });
        if (stage2Note) {
          stage2Note.dataset.state = "success";
          stage2Note.textContent = copy.leadSaved(payload.name);
        }
        if (btn) {
          btn.classList.remove("is-submitting");
          btn.classList.add("is-confirmed");
        }
        stage2Form.reset();
      } catch (err) {
        console.error("Estimator lead submission failed", err);
        const st = err && err.status;
        const resType = st >= 500 ? "http_5xx" : st >= 400 ? "http_4xx" : "network_error";
        window.CedenoAnalytics?.track("form_submit_result", {
          form_kind: "estimator",
          result: resType,
          latency_ms: Date.now() - tStart,
        });
        if (st === 400 && Array.isArray(err.fields) && err.fields.length) {
          window.CedenoAnalytics?.track("form_validation_error", {
            form_kind: "estimator",
            invalid_fields: err.fields.join(","),
          });
        }
        if (stage2Note) {
          stage2Note.dataset.state = "error";
          stage2Note.innerHTML = copy.leadErrorHtml;
        }
        if (btn) {
          btn.classList.remove("is-submitting", "is-confirmed");
        }
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.classList.remove("is-submitting");
          btn.textContent = stage2Form.dataset.submitLabel || "Request Tailored Operating Case";
        }
      }
    });

    render(false);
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
      if (!activeStep) return;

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

      const applyReadout = () => {
        if (numOut) numOut.textContent = `${stepNum} / 0${steps.length}`;
        if (titleOut) titleOut.textContent = stepTitle;
        if (descOut) descOut.textContent = stepDesc;
      };

      if (mainReadout && animate && (titleOut || descOut || numOut)) {
        mainReadout.classList.add("is-transitioning");
        window.setTimeout(() => {
          applyReadout();
          mainReadout.classList.remove("is-transitioning");
        }, 120);
      } else {
        applyReadout();
      }
    }

    steps.forEach((step, i) => {
      step.addEventListener("click", () => activate(i, true));
      step.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          activate(activeIdx + 1, true);
          steps[(activeIdx) % steps.length]?.focus();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          activate(activeIdx - 1, true);
          steps[(activeIdx) % steps.length]?.focus();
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

/* ── Room Integration Architectural Top-Down Blueprint Bidirectional Sync ── */
(function initRoomFootprintInteractive() {
  const frames = document.querySelectorAll("[data-room-footprint]");
  if (!frames.length) return;

  frames.forEach((frame) => {
    const stage = frame.querySelector("[data-footprint-stage]");
    const cards = Array.from(frame.querySelectorAll("[data-footprint-legend] [data-target]"));
    const groups = Array.from(frame.querySelectorAll("[data-footprint-stage] [data-pin]"));
    if (!stage || !cards.length || !groups.length) return;

    let locked = null;

    function highlight(id) {
      if (!id) {
        stage.classList.remove("has-focus");
        cards.forEach((card) => {
          card.classList.remove("is-hot");
          card.setAttribute("aria-pressed", "false");
        });
        groups.forEach((group) => group.classList.remove("is-hot"));
        return;
      }

      stage.classList.add("has-focus");
      cards.forEach((card) => {
        const active = card.getAttribute("data-target") === id;
        card.classList.toggle("is-hot", active);
        card.setAttribute("aria-pressed", locked === id && active ? "true" : "false");
      });
      groups.forEach((group) => {
        group.classList.toggle("is-hot", group.getAttribute("data-pin") === id);
      });
    }

    function toggleLock(id) {
      locked = locked === id ? null : id;
      highlight(locked);
    }

    cards.forEach((card) => {
      const id = card.getAttribute("data-target");
      card.addEventListener("mouseenter", () => {
        if (!locked) highlight(id);
      });
      card.addEventListener("mouseleave", () => {
        if (!locked) highlight(null);
      });
      card.addEventListener("focus", () => {
        if (!locked) highlight(id);
      });
      card.addEventListener("blur", () => {
        if (!locked) highlight(null);
      });
      card.addEventListener("click", () => {
        toggleLock(id);
        window.CedenoAnalytics?.track("room_footprint_interact", {
          pin_id: id || "unknown",
          action: locked === id ? "lock" : "click",
        });
      });
    });

    groups.forEach((group) => {
      const id = group.getAttribute("data-pin");
      group.addEventListener("mouseenter", () => {
        if (!locked) highlight(id);
      });
      group.addEventListener("mouseleave", () => {
        if (!locked) highlight(null);
      });
      group.addEventListener("click", () => {
        toggleLock(id);
        window.CedenoAnalytics?.track("room_footprint_interact", {
          pin_id: id || "unknown",
          action: locked === id ? "lock" : "click",
        });
      });
      group.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleLock(id);
        }
      });
    });
  });
})();


// Contact Intent Switcher Logic
document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.intent-tab');
  const headers = document.querySelectorAll('.intent-form-header');
  const productSelect = document.querySelector('select[name="product"]');
  const typeSelect = document.querySelector('select[name="type"]');
  const orgLabel = document.querySelector('.field-org');
  const demoRadios = document.querySelectorAll('input[name="demo_type"]');

  if (!tabs.length || !productSelect) return;

  function switchIntent(intentId) {
    tabs.forEach(tab => {
      const isSelected = tab.getAttribute('data-intent') === intentId;
      tab.setAttribute('aria-selected', isSelected);
    });

    headers.forEach(header => {
      if (header.id === 'intent-' + intentId) {
        header.classList.add('active');
        header.hidden = false;
      } else {
        header.classList.remove('active');
        header.hidden = true;
      }
    });

    // Handle form adaptations based on intent
    if (intentId === 'discuss') {
      productSelect.value = 'Discuss a Venue Project';
      // German fallback
      if (!productSelect.value) productSelect.value = 'Standortprojekt besprechen';
      
      if (orgLabel) orgLabel.style.display = '';
      if (typeSelect && typeSelect.value === 'Existing Customer') typeSelect.value = '';
    } else if (intentId === 'demo') {
      const selectedDemo = document.querySelector('input[name="demo_type"]:checked');
      if (selectedDemo) {
        productSelect.value = selectedDemo.value;
      } else {
        productSelect.value = 'Product Introduction'; // default
        if (!productSelect.value) productSelect.value = 'Produkteinführung';
      }
      
      if (orgLabel) orgLabel.style.display = '';
      if (typeSelect && typeSelect.value === 'Existing Customer') typeSelect.value = '';
    } else if (intentId === 'partner') {
      productSelect.value = 'Partnership';
      if (!productSelect.value) productSelect.value = 'Partnerschaft';
      
      if (orgLabel) orgLabel.style.display = '';
      if (typeSelect && typeSelect.value === 'Existing Customer') typeSelect.value = '';
    } else if (intentId === 'support') {
      productSelect.value = 'Support';
      if (!productSelect.value) productSelect.value = 'Support';
      
      if (orgLabel) orgLabel.style.display = 'none';
      if (typeSelect) {
        // Set type to 'Existing Customer' implicitly
        Array.from(typeSelect.options).forEach(opt => {
          if (opt.value === 'Existing Customer' || opt.value === 'Bestandskunde') {
            typeSelect.value = opt.value;
          }
        });
      }
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      switchIntent(tab.getAttribute('data-intent'));
    });
  });
  
  demoRadios.forEach(radio => {
    radio.addEventListener('change', (e) => {
      const activeTab = document.querySelector('.intent-tab[aria-selected="true"]');
      if (activeTab && activeTab.getAttribute('data-intent') === 'demo') {
        productSelect.value = e.target.value;
      }
    });
  });

  // Hash handling
  function handleHash() {
    const hash = window.location.hash;
    if (!hash) return;
    
    let intentMap = {
      '#discuss': 'discuss',
      '#demo': 'demo',
      '#fibo': 'demo',
      '#partner': 'partner',
      '#support': 'support',
      '#enquiry': null
    };

    const targetIntent = intentMap[hash];
    if (targetIntent) {
      switchIntent(targetIntent);
      if (hash === '#fibo') {
        const fiboRadio = document.querySelector('input[name="demo_type"][value="FIBO Meeting"]');
        if (fiboRadio) {
          fiboRadio.checked = true;
          productSelect.value = fiboRadio.value;
        }
      }
    }
    
    // Scroll to #enquiry
    const enquiryEl = document.getElementById('enquiry');
    if (enquiryEl) {
      // scroll-margin-top is handled in CSS, so just scrollIntoView
      setTimeout(() => {
        enquiryEl.scrollIntoView({ behavior: 'smooth' });
      }, 100); // slight delay for layout
    }
  }

  window.addEventListener('hashchange', handleHash);
  
  // Also handle links on the same page
  document.querySelectorAll('a[href^="#"], a[href^="/en/contact/#"], a[href^="/de/contact/#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const url = new URL(link.href, window.location.href);
      if (url.pathname === window.location.pathname && url.hash) {
        // Let it naturally change hash, which triggers hashchange
        // But if it's the exact same hash, hashchange might not fire
        if (window.location.hash === url.hash) {
           e.preventDefault();
           handleHash();
        }
      }
    });
  });

  // Initial load
  handleHash();
});

