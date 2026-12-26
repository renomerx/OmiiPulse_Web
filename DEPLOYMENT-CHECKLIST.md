# OmiiPulse launch and deployment checklist

## 1. Content and business verification

Do not enable paid checkout until these are verified and published where required:

- [ ] Individual operator/proprietor’s exact legal name
- [ ] OmiiPulse trade/brand name status
- [ ] Complete business or communication address, state and PIN code
- [ ] Working support email on a controlled mailbox
- [ ] Privacy/grievance email and responsible person, where applicable
- [ ] Public support telephone number, if required
- [ ] Support hours and expected response window
- [ ] GSTIN, Udyam or other identifiers only if actually applicable
- [ ] Final production domain
- [ ] Exact plan names and prices in INR
- [ ] Applicable tax treatment
- [ ] Billing period and renewal model for every plan
- [ ] Exact plan entitlements and access periods
- [ ] Cashfree merchant account/checkout status
- [ ] Final cancellation and refund rules reviewed against the checkout
- [ ] Indian legal/compliance review before paid launch

Update central configuration in `src/content/site.mjs` and policy copy in `src/content/legal.mjs`.

## 2. Brand and product assets

- [ ] Primary logo in SVG
- [ ] Light-background and dark-background logo variants, if different
- [ ] Square app/brand icon at 1024 × 1024 px
- [ ] 3–6 genuine product screenshots in PNG or WebP
- [ ] Founder portrait with publishing permission
- [ ] Approved founder name, title and 100–200 word biography
- [ ] Verified social profile URLs, if they should be published
- [ ] Official app-store URLs only after listings are live
- [ ] Partner logos only with written permission
- [ ] Testimonials only from real users with consent and attributable wording

Until genuine product screenshots and testimonials are available, keep the existing conceptual and placeholder labels.

## 3. Local release check

```bash
npm install
npm run build
npm run check
npm run preview
```

Open `http://localhost:4173` and review mobile, tablet and desktop layouts. Test every form and internal link.

## 4. GitHub

- [ ] Create a private or public repository without auto-generating files
- [ ] Confirm `.env`, credentials and `node_modules` are not committed
- [ ] Commit source, `package-lock.json`, `netlify.toml` and documentation
- [ ] Push the `main` branch
- [ ] Enable branch protection if collaborators will contribute
- [ ] Add repository collaborators with the minimum required role

## 5. Netlify

- [ ] Import the GitHub repository
- [ ] Confirm build command: `npm run build`
- [ ] Confirm publish directory: `public`
- [ ] Confirm Node version 20 from `netlify.toml`
- [ ] Deploy and inspect the build log
- [ ] Confirm all clean routes return HTTP 200
- [ ] Confirm Netlify Forms appear in the Forms dashboard
- [ ] Configure form-notification recipients
- [ ] Submit a test Contact, Support, Newsletter and Data Deletion form
- [ ] Confirm security headers and redirects are active
- [ ] Set the final Netlify subdomain or custom domain
- [ ] Update `baseUrl` in `src/content/site.mjs` if the domain changes
- [ ] Rebuild after updating the domain

## 6. Search, Social Preview & Automated Release Sync

- [ ] Visit `/robots.txt` and `/sitemap.xml` to verify production URLs and `lastmod` dates
- [ ] Verify `/api/releases` returns HTTP 200 JSON from `renomerx/omiipulse-releases`
- [ ] Validate Open Graph & Twitter Cards (`?v=2` image URLs) using Meta Sharing Debugger, X Card Validator, and Telegram `@WebpageBot`
- [ ] **Google Search Console:**
  - Verify domain/URL-prefix property for `https://omiipulse.netlify.app`
  - Submit `https://omiipulse.netlify.app/sitemap.xml`
  - Request indexing for `/`, `/download/`, `/features/`, and `/pricing/` via URL Inspection
  - Confirm `/thank-you/` and `/404.html` remain `noindex`
- [ ] **Bing Webmaster Tools:**
  - Verify site (or import from Google Search Console)
  - Submit `https://omiipulse.netlify.app/sitemap.xml`
- [ ] **Build-Time Static SEO vs Runtime Manifest Sync:**
  - At build time, `scripts/build.mjs` embeds validated release metadata into crawler-readable HTML, JSON-LD `SoftwareApplication`, and `sitemap.xml` (falling back to the bounded 30-day offline snapshot only on transient connectivity failures, never on withdrawn/invalid manifests).
  - At runtime, `/api/releases` (same-origin cached Netlify Function with `ETag` and `Cache-Control: public, max-age=60, s-maxage=120, stale-while-revalidate=300`) dynamically refreshes displayed release version, download links, checksums, notes, and history without requiring a site redeploy or build hook.
  - Non-production Netlify deploy contexts (`CONTEXT !== 'production'`) automatically emit `noindex, nofollow`.
  - Validation-only CI lives in `.github/workflows/ci.yml` (Node.js 24 LTS, zero secrets or deployment hooks).
- [ ] **Richer Changelogs Convention:**
  - In `renomerx/omiipulse-releases`, keep `docs/release-notes/v<version>.md` populated when publishing new releases so `releaseNotes` in `stable.json`/`beta.json` renders structured headings and bullet points automatically in the Download Center
- [ ] Run Lighthouse on Home, Download, Pricing, Contact and Privacy Policy
- [ ] Test keyboard navigation, light/dark themes, `prefers-reduced-motion`, and 200% browser zoom
- [ ] Test on a real Android phone and at least one desktop browser

## 7. Cashfree onboarding readiness

- [ ] Website domain matches the merchant application
- [ ] Legal/business identity matches KYC documents
- [ ] Address and contact details are visible and accurate
- [ ] Product/service description is clear
- [ ] INR pricing and deliverables are visible
- [ ] Refund and cancellation links are present in the footer
- [ ] Privacy Policy and Terms are present
- [ ] Expected fulfilment/access method is explained
- [ ] Test checkout uses Cashfree’s approved integration flow
- [ ] Successful payment is verified server-side before granting access
- [ ] No UPI PIN, CVV or complete card credential is requested by OmiiPulse

Do a final policy and checkout review whenever pricing, providers or data flows change.
