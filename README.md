# grounded-intelligence.eu

Website of **Grounded Intelligence**, IT consulting in Vienna. Built with **Vite**, **Lit** and **TypeScript**, tested with **Vitest**, deployed to **GitHub Pages**. The scaffolding comes from the OpenTentacle site.

## Scripts

| Command         | Description                                                                                  |
| --------------- | -------------------------------------------------------------------------------------------- |
| `npm run dev`   | Vite dev server with SPA fallback                                                            |
| `npm test`      | Unit tests (routes, SEO prerender, contact relay)                                            |
| `npm run lint`  | Biome lint and format check (`npm run fix` to fix)                                           |
| `npm run build` | Typecheck and production build to `dist`                                                     |
| `npm run icons` | Render favicons and `logo.png` from `public/logo.svg` (needs `rsvg-convert` and ImageMagick) |

## Layout

```
src/
├── app.ts               # Root element <gi-app>: route switch, scroll handling, analytics
├── site/routes.ts       # Routes, slugs and SEO metadata. Pure: also used by vite.config.ts
├── data/                # Content: company.ts (imprint data), services.ts, profile.ts (CV)
├── pages/               # One Lit element per page
├── components/          # Header, footer, logo, contact form
├── utils/               # Router, SEO head updates, contact relay
├── analytics/posthog.ts # Cookieless PostHog, loaded only when a key is set
└── styles/main.css      # Global stylesheet (light DOM components)
tests/                   # Vitest
```

## Routes

| Path       | Page                                             |
| ---------- | ------------------------------------------------ |
| `/`        | Home: hero, services, approach, founder, contact |
| `/about`   | Founder profile and career                       |
| `/contact` | Contact form                                     |
| `/imprint` | Impressum                                        |
| `/privacy` | Privacy notice                                   |

To add a service, add an entry to `src/data/services.ts` (both languages). The home page and the footer links (`/#service-<slug>`) follow. The logo band lists `companies` in `src/data/profile.ts`; logos live in `public/logos/`.

The build writes one `index.html` per route with its own title, description, canonical URL, Open Graph tags and JSON-LD, plus `404.html`, `sitemap.xml` and `robots.txt`. The canonical host comes from `SITE_URL`, else from `CNAME`.

## Languages

The site shows English or German, based on the browser language (`navigator.languages`; anything that is not German gets English). The EN/DE switch in the header overrides it and stores the choice in `localStorage`. URLs are the same in both languages.

- UI text: `src/i18n/ui.ts` (the German object must have the same shape as the English one; TypeScript checks this).
- Content: `src/data/services.ts` and `src/data/profile.ts` hold one version per language.
- SEO metadata: `src/site/routes.ts`. The prerendered HTML is English; the app switches title and description after load.

## Contact form

The site is static, so a relay sends the form by e-mail. The default relay is [Web3Forms](https://web3forms.com) (free, 250 messages per month). It sends each message to the address its access key was created for, with reply-to set to the visitor.

### Set up Web3Forms

1. On <https://web3forms.com>, enter `office@grounded-intelligence.eu` and create an access key. The key arrives by e-mail. It is public by design: the browser sends it with each message.
2. In the GitHub repository: Settings → Secrets and variables → Actions → **Secrets** → `CONTACT_ACCESS_KEY` = the key. Run the deploy workflow again.
3. For local tests, put `VITE_CONTACT_ACCESS_KEY=<key>` in `.env.local` (git ignores it).

Without a key the form cannot send and offers an e-mail link instead.

### Alternative: own Google Apps Script relay

`relay/apps-script/Code.gs` is a relay that runs free in a Google account (quota: 100 mails per day). It checks the data, drops honeypot submissions, limits messages per hour and sends the message with reply-to set to the visitor.

#### Deploy the Apps Script relay

1. Open <https://script.google.com> with the Google account that should get the messages and create a new project, e.g. "grounded-intelligence contact relay".
2. Replace the content of `Code.gs` with `relay/apps-script/Code.gs`. Save.
3. Optional: Project settings → Script properties: `RECIPIENT` (default: `office@grounded-intelligence.eu`) and `MAX_PER_HOUR` (default: 20).
4. Deploy → New deployment → type **Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy and allow the requested permissions (send e-mail as you).
5. Copy the web app URL (`https://script.google.com/macros/s/…/exec`). Open it in a browser: it must show `{"success":true,"service":"contact-relay"}`.
6. In the GitHub repository: Settings → Secrets and variables → Actions → **Variables** → `CONTACT_ENDPOINT` = the web app URL. Run the deploy workflow again.
7. For local tests, put `VITE_CONTACT_ENDPOINT=<url>` in `.env.local` (git ignores it).

After a change to `Code.gs`: Deploy → Manage deployments → edit → Version: **New version**. The URL stays the same.

For an Apps Script endpoint the form sends the JSON as `text/plain`. This avoids a CORS preflight, which Apps Script cannot answer.

### Other relays

FormSubmit (`https://formsubmit.co/ajax/<address>`) and Formspree also work: set the variable `CONTACT_ENDPOINT`. For FormSubmit the form sends URL-encoded fields, which avoids its slow CORS preflight.

Analytics records only the outcome and the topic of a message, never the content.

## Analytics

Set the repository secret `POSTHOG_API_KEY`. Without a key, the library is not downloaded and no consent banner shows.

With a key, a consent banner asks every visitor first (opt-in, `src/components/gi-consent-banner.ts`). PostHog is loaded only after "Accept"; it then uses a cookie and localStorage for an anonymous ID. The choice is stored in localStorage (`gi-consent`). "Privacy settings" in the footer opens the banner again; "Decline" there stops PostHog and deletes its cookie and storage. Raise `CONSENT_VERSION` in `src/analytics/consent.ts` when the purpose or the tools change, so every visitor is asked again.

In PostHog's project settings, accept the data processing agreement (DPA).

## Deployment

`.github/workflows/release.yml` runs lint, tests and build on every push to `main` and deploys `dist` to GitHub Pages.

1. Repository settings → Pages → Source: **GitHub Actions**.
2. Pages → Custom domain: `grounded-intelligence.eu`, then enable **Enforce HTTPS**.
3. DNS at the registrar: apex `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (and `AAAA` to `2606:50c0:8000::153` … `8003::153`), plus `www` `CNAME` to `grounded-intel.github.io`.
4. Optional: verify the domain for the organisation (Settings → Pages → Verified domains) to prevent takeover.

## Open items

Fields shown as _pending_ in the imprint are `null` in `src/data/company.ts`: company register number and VAT ID. Fill them before launch.
