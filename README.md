# Habibi Apps Website

Official website and publishing hub for **Habibi Apps**, an independent mobile apps and games studio.

The site showcases released and upcoming products, hosts product pages and privacy policies required for Google Play, and includes the Available Jobs career radar for mobile gaming and ASO roles. It is deployed through Cloudflare Pages and acts as the central home for the Habibi Apps portfolio.

## What lives here

- Habibi Apps homepage and studio information
- Product pages for games and apps, including the Comment Draft Chrome extension
- Privacy and compliance pages
- Portfolio and testimonials
- Mobile games / ASO jobs dashboard and daily refresh automation

## Deployment

Deployed through Cloudflare Pages.

## Habibi Jobs SaaS shell

The `available-jobs/` product now includes:

- Public landing page and founding-plan pricing
- Three-step early-access onboarding
- Local prototype sign-in
- Live job-radar demo
- Draft privacy policy and terms

The production backend uses Supabase Auth/Postgres and Edge Functions,
Lemon Squeezy Checkout, and Resend. See `BACKEND_SETUP.md` for the required database
migration, environment variables, webhook and deployment setup. The public signup
fails safely until those services are configured.

## Shared header and footer

Every habibiapps.com and Card Games page uses one header (logo, Our games menu, phone
Menu button, Calm / Neon Night switch) and one four-column footer. The HTML comes from
`tools/site-shell/shell.py`; run `python3 tools/site-shell/stamp.py .` after changing it
or after rebuilding Card Games with `tools/cardgames/build.py`. Styles are in
`assets/hb-shell.css` and the phone menu is wired by `navToggle()` in `assets/hb-controls.js`.
Mini Games and Shard Fall carry copies of both files.

## Arabic version (/ar/)

Every page in `PAGES` of `tools/i18n/i18n.py` has an Arabic copy at the same path under `/ar/`
(`dir="rtl"`, `lang="ar"`). The English pages stay the source. Arabic text lives in
`tools/i18n/ar.json` (English segment → Arabic, inline tags as `<t1>…</t1>` markers).

1. Edit the English page.
2. `python3 tools/i18n/i18n.py extract` lists new or changed text in `tools/i18n/todo.json`.
3. Add the Arabic to `ar.json` (`python3 tools/i18n/merge.py PAGE list.json` checks markers).
4. `python3 tools/i18n/i18n.py build` stamps the header (with the English / العربية switch),
   writes `/ar/`, adds hreflang links and Arabic URLs to `sitemap.xml`. It stops if any text
   has no Arabic, so English never shows on an Arabic page. Do not edit files under `/ar/` by hand.

Arabic styles and fonts: `assets/hb-ar.css`, `assets/fonts/` (IBM Plex Sans Arabic, Noto Naskh Arabic, OFL).
The switch sets the `hb-lang` cookie on `.habibiapps.com`; the small script before `</head>` sends a visitor
to the page in the language they last picked. Shared scripts (`signup.js`, `analytics-consent.js`,
`contact.js`, `hb-controls.js`) show Arabic text when `<html lang="ar">`.
