# OmiiPulse official website

Production-oriented static website for the OmiiPulse brand and early product foundation.

## Stack

- Semantic HTML5 generated at build time
- Tailwind CSS v4 compiled locally (no Tailwind CDN)
- Modern CSS component layer and responsive design system
- Vanilla JavaScript ES modules
- Native IntersectionObserver animation (lighter than a runtime AOS/GSAP dependency)
- Netlify Forms for contact, support, release-update and deletion requests
- Netlify-compatible clean routes, redirects, security headers and cache policy

## Local development

```bash
npm install
npm run build
npm run check
python3 -m http.server 4173 --directory public
```

Open `http://localhost:4173`.

For development with Tailwind watch mode and the local preview server:

```bash
npm run dev
```

Then open `http://localhost:4173`. The command intentionally keeps running so it can watch for CSS changes and serve the website. A blinking cursor without a new command prompt is normal; press `Ctrl+C` to stop it.

To preview an already-built site without Tailwind watch mode:

```bash
npm run preview
```

### Windows setup and troubleshooting

Dependencies are intentionally not included in downloaded project folders. From the project directory, install them once before running development commands:

```bat
npm install
npm run dev
```

A successful startup prints `OmiiPulse is ready at http://localhost:4173`. Initial generation and CSS compilation normally take a few seconds, not minutes. The terminal stays occupied afterward because it is the running development server—not because installation is stuck.

## Deploy to Netlify

1. Connect this repository to Netlify.
2. Netlify reads `netlify.toml` automatically.
3. Build command: `npm run build`
4. Publish directory: `public`
5. Deploy and verify all Netlify Forms in the dashboard.
6. Update `baseUrl` in `src/content/site.mjs` if a custom production domain is connected.
7. Rebuild and submit `/sitemap.xml` to search engines.

## Architecture

```text
omiipulse-site/
├── netlify.toml
├── package.json
├── scripts/
│   ├── build.mjs          # Static page generator and shared components
│   └── check.mjs          # Route, link, metadata and placeholder checks
├── src/
│   ├── content/
│   │   ├── site.mjs       # Business/domain config and navigation
│   │   ├── pages.mjs      # Marketing/product page content
│   │   └── legal.mjs      # OmiiPulse-specific policy content
│   ├── css/input.css      # Tailwind import, theme and components
│   └── static/
│       ├── assets/js/     # Modular vanilla JavaScript
│       ├── assets/images/ # Brand and Open Graph assets
│       ├── assets/icons/  # SVG sprite and favicon package
│       ├── assets/fonts/  # Self-hosted Inter variable font
│       └── site.webmanifest
└── public/                 # Generated Netlify publish output
```

Add future modules (blog, docs, release notes, partners or exam categories) as content modules and route definitions without changing the shared shell.

## Configured public business and product details

The website now publishes the information approved for public use:

- brand: OmiiPulse;
- operator: Aryan (Renomerx);
- location: Prayagraj, Uttar Pradesh 211002, India;
- support: `mail@renomerx.is-a.dev`;
- privacy/grievances: `mail@renomerx.is-a.dev`;
- domain: `https://omiipulse.netlify.app`;
- release status: private beta, with no public app download yet;
- OmiiPulse Free: ₹0 with the published feature set;
- OmiiPulse Pro Annual: ₹99 for 365 days, fixed-term, manual renewal and no auto-renewal;
- Cashfree as the eligible payment processor;
- Aryan’s approved founder story, GitHub, portfolio and supplied founder image;
- genuine private-beta product screenshots.

The public phone number is intentionally not displayed, in accordance with the operator’s selection. Screenshots that mentioned Razorpay or a ₹9 monthly plan were intentionally excluded because they conflict with the approved Cashfree/₹99 annual offer.

## Remaining pre-launch / KYC verification

Before final Cashfree approval or broad paid launch, verify:

- that “Aryan (Renomerx)” exactly matches the legal/operator identity required by KYC;
- the complete street/locality component of the business address, because only city, state and PIN are currently published;
- whether a named grievance officer or additional response-time statement is required;
- GST registration and invoice obligations with a qualified Indian tax professional rather than publishing an unverified exemption claim;
- the production Cashfree merchant configuration, webhook/signature verification and refund operation;
- a verified public app-store or distribution URL before changing the Download page status.

After any update, run:

```bash
npm run build && npm run check
```

## Content integrity rules

- Do not publish invented testimonials, ranks, ratings, user counts or partner logos.
- Keep genuine screenshots labelled private beta until public release.
- Treat roadmap items as directional, not paid entitlements.
- Update policies when providers, data flows, prices or product functions change.
- Have Indian legal/compliance counsel review public policies before a broad paid launch; the tailored site copy is not a substitute for legal advice.
"# OmiiPulse_Web" 
