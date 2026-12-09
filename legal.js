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
        { text: "Request a Demo", href: "/en/contact/#demo" }
      ],
      followHeading: "Follow us",
      copyright: "© 2026 Cedeno Technologies. All rights reserved."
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
        { text: "Demo anfragen", href: "/de/contact/#demo" }
      ],
      followHeading: "Folgen Sie uns",
      copyright: "© 2026 Cedeno Technologies. Alle Rechte vorbehalten."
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
