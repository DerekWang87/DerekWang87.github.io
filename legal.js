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
        { text: "Partner with Cedeno", href: "/en/partner/" },
        { text: "Company & Support", href: "/en/why-us/" },
        { text: "Request a Demo", href: "/en/contact/?intent=berlin-demo#enquiry" }
      ],
      followHeading: "Follow us",
      copyright: "© 2026 Cedeno Technologies. All rights reserved.",
      footer: {
        brandHref: "/en/",
        tagline: "Robotic recovery systems for commercial venues across Europe.",
        columns: [
          {
            heading: "Platform",
            links: [
              { text: "Cedeno D2", href: "/en/d2/" },
              { text: "How D2 Works", href: "/en/d2/#how-it-works" },
              { text: "Business Case Estimator", href: "/en/solutions/#estimator" },
              { text: "Resources & FAQs", href: "/en/resources/" }
            ]
          },
          {
            heading: "Solutions",
            links: [
              { text: "Hotels & Spa", href: "/en/solutions/hotels-spa/" },
              { text: "Fitness & Recovery", href: "/en/solutions/fitness-recovery/" },
              { text: "Beauty & Longevity", href: "/en/solutions/beauty-longevity/" },
              { text: "Physiotherapy Self-Pay", href: "/en/solutions/physiotherapy-self-pay/" }
            ]
          },
          {
            heading: "Company & Events",
            links: [
              { text: "Live in Berlin · THE Spa", href: "/en/experience/" },
              { text: "Partner with Cedeno", href: "/en/partner/" },
              { text: "Company & Support", href: "/en/why-us/" },
              { text: "FIBO Cologne · Apr 8–11, 2027 · Hall 1 · 1D50-05", href: "/en/contact/?intent=fibo#enquiry" }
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
        { text: "Partner werden", href: "/de/partner/" },
        { text: "Unternehmen & Support", href: "/de/why-us/" },
        { text: "Demo anfragen", href: "/de/contact/?intent=berlin-demo#enquiry" }
      ],
      followHeading: "Folgen Sie uns",
      copyright: "© 2026 Cedeno Technologies. Alle Rechte vorbehalten.",
      footer: {
        brandHref: "/de/",
        tagline: "Robotische Recovery-Systeme für professionelle Betreiber in Europa.",
        columns: [
          {
            heading: "Plattform",
            links: [
              { text: "Cedeno D2", href: "/de/d2/" },
              { text: "So funktioniert D2", href: "/de/d2/#how-it-works" },
              { text: "Wirtschaftlichkeitsrechner", href: "/de/solutions/#estimator" },
              { text: "Ressourcen & FAQ", href: "/de/resources/" }
            ]
          },
          {
            heading: "Lösungen",
            links: [
              { text: "Hotels & Spa", href: "/de/solutions/hotels-spa/" },
              { text: "Fitness & Recovery", href: "/de/solutions/fitness-recovery/" },
              { text: "Beauty & Longevity", href: "/de/solutions/beauty-longevity/" },
              { text: "Physiotherapie Selbstzahler", href: "/de/solutions/physiotherapy-self-pay/" }
            ]
          },
          {
            heading: "Unternehmen & Events",
            links: [
              { text: "Live in Berlin · THE Spa", href: "/de/experience/" },
              { text: "Partner werden", href: "/de/partner/" },
              { text: "Unternehmen & Support", href: "/de/why-us/" },
              { text: "FIBO Köln · 8.–11. April 2027 · Halle 1 · Stand 1D50-05", href: "/de/contact/?intent=fibo#enquiry" }
            ]
          }
        ],
        legal: [
          { text: "Impressum", href: "/impressum.html?lang=de" },
          { text: "Datenschutz", href: "/privacy.html?lang=de" },
          { text: "Cookie-Hinweise", href: "/cookies.html?lang=de" },
          { text: "Nutzungsbedingungen", href: "/terms.html?lang=de" }
        ]
      }
    }
  };

  function readLanguage() {
    try {
      const params = new URLSearchParams(window.location.search);
      const queryLang = (params.get("lang") || "").toLowerCase();
      if (supportedLanguages.has(queryLang)) {
        return queryLang;
      }
    } catch (error) {
      // Ignore URL parsing issues
    }

    try {
      const storedLanguage = localStorage.getItem(storageKey);
      if (supportedLanguages.has(storedLanguage)) {
        return storedLanguage;
      }
    } catch (error) {
      // Ignore storage access issues
    }

    if (typeof navigator !== "undefined" && navigator.language && navigator.language.toLowerCase().startsWith("de")) {
      return "de";
    }
    return "en";
  }

  function applyLegalLanguage(language) {
    const nextLanguage = supportedLanguages.has(language) ? language : "en";
    const cfg = navConfig[nextLanguage];
    document.documentElement.lang = nextLanguage;
    const titleKey = nextLanguage === "de" ? "titleDe" : "titleEn";
    document.title = document.body.dataset[titleKey] || document.title;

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
