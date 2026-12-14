(function () {
  "use strict";

  const storageKey = "cedeno-lang";
  const supportedLanguages = new Set(["en", "de"]);
  const languageButtons = document.querySelectorAll("[data-lang]");
  const languageBlocks = document.querySelectorAll("[data-lang-content]");

  const navConfig = {
    en: {
      homeHref: "/en/",
      homeAria: "Cedeno home",
      menuAria: "Open navigation",
      navAria: "Primary navigation",
      items: [
        { text: "Cedeno D2", href: "/en/d2/" },
        { text: "Solutions", href: "/en/solutions/" },
        { text: "Live in Berlin", href: "/en/experience/" },
        { text: "Partners", href: "/en/partner/" },
        { text: "Company", href: "/en/why-us/" },
        { text: "Book a Demo", href: "/en/contact/#demo" }
      ],
      followHeading: "Follow us",
      copyright: "© 2026 Cedeno Technologies. All rights reserved.",
      footer: {
        brandHref: "/en/",
        tagline: "Robotic recovery systems for commercial venues across Europe.",
        compliance: "Cedeno D2 is a commercial non-medical robotic wellness and recovery system. Standard setup operates via pure contact heat; optional RF & gentle EMS require applicable local certification. Specifications verified at Berlin reference site.",
        columns: [
          {
            heading: "Cedeno D2",
            links: [
              { text: "System Overview", href: "/en/d2/" },
              { text: "Room Integration", href: "/en/d2/#room-footprint" },
              { text: "Specifications", href: "/en/d2/specifications/" },
              { text: "Safety & Compliance", href: "/en/d2/safety/" }
            ]
          },
          {
            heading: "Solutions",
            links: [
              { text: "Hotels & Spa", href: "/en/solutions/hotels-spa/" },
              { text: "Fitness & Recovery", href: "/en/solutions/fitness-recovery/" },
              { text: "Beauty & Longevity", href: "/en/solutions/beauty-longevity/" },
              { text: "Physio Self-Pay", href: "/en/solutions/physiotherapy-self-pay/" }
            ]
          },
          {
            heading: "Company",
            links: [
              { text: "Live in Berlin", href: "/en/experience/" },
              { text: "Partners", href: "/en/partner/" },
              { text: "About Cedeno", href: "/en/why-us/" },
              { text: "Resources", href: "/en/resources/" }
            ]
          },
          {
            heading: "Connect",
            links: [
              { text: "Book a Demo", href: "/en/contact/#demo" },
              { text: "Case Estimator", href: "/en/solutions/#estimator" },
              { text: "FIBO 2027 · 1D50-05", href: "/en/contact/#fibo" },
              { text: "Service & Support", href: "/en/d2/support/" }
            ]
          }
        ],
        legal: [
          { text: "Impressum", href: "/impressum.html" },
          { text: "Privacy", href: "/privacy.html" },
          { text: "Cookie Information", href: "/cookies.html" },
          { text: "Terms", href: "/terms.html" }
        ]
      }
    },
    de: {
      homeHref: "/de/",
      homeAria: "Cedeno Startseite",
      menuAria: "Navigation öffnen",
      navAria: "Hauptnavigation",
      items: [
        { text: "Cedeno D2", href: "/de/d2/" },
        { text: "Lösungen", href: "/de/solutions/" },
        { text: "Live in Berlin", href: "/de/experience/" },
        { text: "Partner", href: "/de/partner/" },
        { text: "Unternehmen", href: "/de/why-us/" },
        { text: "Demo anfragen", href: "/de/contact/#demo" }
      ],
      followHeading: "Folgen Sie uns",
      copyright: "© 2026 Cedeno Technologies. Alle Rechte vorbehalten.",
      footer: {
        brandHref: "/de/",
        tagline: "Robotische Recovery-Systeme für professionelle Betreiber in Europa.",
        compliance: "Cedeno D2 ist ein gewerbliches, nicht-medizinisches robotisches Wellness- und Recovery-System. Standardbetrieb mit reiner Kontaktwärme; optionale RF & sanfte EMS erfordern entsprechende lokale Zertifizierung. Spezifikationen am Berliner Referenzstandort verifiziert.",
        columns: [
          {
            heading: "Cedeno D2",
            links: [
              { text: "Systemübersicht", href: "/de/d2/" },
              { text: "Raumintegration", href: "/de/d2/#room-footprint" },
              { text: "Technische Daten", href: "/de/d2/specifications/" },
              { text: "Sicherheit", href: "/de/d2/safety/" }
            ]
          },
          {
            heading: "Lösungen",
            links: [
              { text: "Hotels & Spa", href: "/de/solutions/hotels-spa/" },
              { text: "Fitness & Recovery", href: "/de/solutions/fitness-recovery/" },
              { text: "Beauty & Longevity", href: "/de/solutions/beauty-longevity/" },
              { text: "Physio-Selbstzahler", href: "/de/solutions/physiotherapy-self-pay/" }
            ]
          },
          {
            heading: "Unternehmen",
            links: [
              { text: "Live in Berlin", href: "/de/experience/" },
              { text: "Partner", href: "/de/partner/" },
              { text: "Über Cedeno", href: "/de/why-us/" },
              { text: "Ressourcen", href: "/de/resources/" }
            ]
          },
          {
            heading: "Kontakt",
            links: [
              { text: "Demo anfragen", href: "/de/contact/#demo" },
              { text: "Potenzialrechner", href: "/de/solutions/#estimator" },
              { text: "FIBO 2027 · 1D50-05", href: "/de/contact/#fibo" },
              { text: "Service & Support", href: "/de/d2/support/" }
            ]
          }
        ],
        legal: [
          { text: "Impressum", href: "/impressum.html" },
          { text: "Datenschutz", href: "/privacy.html" },
          { text: "Cookie-Hinweise", href: "/cookies.html" },
          { text: "Nutzungsbedingungen", href: "/terms.html" }
        ]
      }
    }
  };

  function readLanguage() {
    try {
      const storedLanguage = localStorage.getItem(storageKey);
      return supportedLanguages.has(storedLanguage) ? storedLanguage : "en";
    } catch (error) {
      return "en";
    }
  }

  function applyLegalLanguage(language) {
    const nextLanguage = supportedLanguages.has(language) ? language : "en";
    const cfg = navConfig[nextLanguage];
    document.documentElement.lang = nextLanguage;
    document.title = document.body.dataset[`title${nextLanguage.toUpperCase()}`] || document.title;

    languageBlocks.forEach((block) => {
      const isActive = block.dataset.langContent === nextLanguage;
      block.hidden = !isActive;
      block.setAttribute("aria-hidden", String(!isActive));
    });

    languageButtons.forEach((button) => {
      const isActive = button.dataset.lang === nextLanguage;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });

    const brandLink = document.querySelector(".site-header .brand");
    if (brandLink && cfg) {
      brandLink.setAttribute("href", cfg.homeHref);
      brandLink.setAttribute("aria-label", cfg.homeAria);
    }

    const navEl = document.querySelector(".site-header .site-nav");
    if (navEl && cfg) {
      navEl.setAttribute("aria-label", cfg.navAria);
      const navLinks = navEl.querySelectorAll("a");
      cfg.items.forEach((item, index) => {
        if (navLinks[index]) {
          navLinks[index].textContent = item.text;
          navLinks[index].setAttribute("href", item.href);
        }
      });
    }

    const socialHeading = document.querySelector(".footer-social h2");
    if (socialHeading && cfg) {
      socialHeading.textContent = cfg.followHeading;
    }

    const footerCopy = document.querySelector(".footer-copy");
    if (footerCopy && cfg) {
      footerCopy.textContent = cfg.copyright;
    }

    if (cfg && cfg.footer) {
      const footerBrandTitle = document.querySelector(".footer-brand-title");
      if (footerBrandTitle) footerBrandTitle.setAttribute("href", cfg.footer.brandHref);

      const footerTagline = document.querySelector(".footer-brand-tagline");
      if (footerTagline) footerTagline.textContent = cfg.footer.tagline;

      const footerCols = document.querySelectorAll(".site-footer .footer-col");
      cfg.footer.columns.forEach((col, colIdx) => {
        const colEl = footerCols[colIdx];
        if (!colEl) return;
        const h2 = colEl.querySelector("h2");
        if (h2) h2.textContent = col.heading;
        const links = colEl.querySelectorAll("a");
        col.links.forEach((link, linkIdx) => {
          if (links[linkIdx]) {
            links[linkIdx].textContent = link.text;
            links[linkIdx].setAttribute("href", link.href);
          }
        });
      });

      const footerCompliance = document.querySelector(".footer-compliance");
      if (footerCompliance && cfg.footer.compliance) {
        footerCompliance.textContent = cfg.footer.compliance;
      }

      const legalLinks = document.querySelectorAll(".site-footer .legal-links a");
      cfg.footer.legal.forEach((item, idx) => {
        if (legalLinks[idx]) {
          legalLinks[idx].textContent = item.text;
          legalLinks[idx].setAttribute("href", item.href);
        }
      });
    }

    try {
      localStorage.setItem(storageKey, nextLanguage);
    } catch (error) {
      // The legal pages remain usable when browser storage is unavailable.
    }
  }

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => applyLegalLanguage(button.dataset.lang));
  });

  applyLegalLanguage(readLanguage());
})();
