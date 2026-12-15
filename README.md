# Cedeno Website

Production source for **cedeno-tech.de** — a static site served via GitHub Pages.

## Structure

```
index.html          Single-page site (hero, technology, solutions, FAQ, quote form)
privacy.html        Datenschutzerklärung
imprint.html        Impressum
terms.html          AGB
styles.css          All styles
script.js           Site behaviour
lead-capture.js     Quote-form submission
legal.js            Shared legal-page behaviour
assets/             Images (product, scenes, logo)
audit/              SEO / GEO working notes
CNAME               Custom domain (cedeno-tech.de)
robots.txt          Crawler rules
sitemap.xml         Sitemap
llms.txt            LLM-facing site description
favicon.ico
```

## Deployment

GitHub Pages serves the repository root. `CNAME` binds the custom domain, so it
must stay at the root of the published branch.

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Notes

- Snapshot imported from `Cedeno-website-production-2026-07-20.zip`.
- The quote form posts to a Google Apps Script endpoint referenced in
  `lead-capture.js`. Treat that URL as public once this repository is public.
