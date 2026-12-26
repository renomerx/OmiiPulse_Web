import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateQrSvg } from '../src/lib/qr-svg.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

async function walkHtml(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...await walkHtml(full));
    else if (e.name.endsWith('.html')) files.push(full);
  }
  return files;
}

describe('Generated Static Output, SEO, Metadata & Release Hygiene', () => {
  it('contains zero obsolete v1.1.2 or Google Drive URLs across all HTML pages', async () => {
    const htmlFiles = await walkHtml(publicDir);
    assert.ok(htmlFiles.length >= 19, `Expected >= 19 HTML files, found ${htmlFiles.length}`);

    for (const file of htmlFiles) {
      const html = await readFile(file, 'utf8');
      assert.equal(/1\.1\.2|OmiiPulse_v1\.1\.2|drive\.google\.com|1YlKTKLWBTFH/i.test(html), false, `${file} contains obsolete release data`);
      assert.equal(/style="/i.test(html), false, `${file} contains inline style attribute`);
    }
  });

  it('renders crawler-readable embedded release metadata on /download/ with JS disabled', async () => {
    const downloadHtml = await readFile(path.join(publicDir, 'download', 'index.html'), 'utf8');
    const embeddedMatch = downloadHtml.match(/<script id="omiipulse-release-data" type="application\/json">([\s\S]*?)<\/script>/);
    assert.ok(embeddedMatch, 'Missing embedded release JSON on /download/');
    const snap = JSON.parse(embeddedMatch[1]);
    assert.equal(snap.schemaVersion, 1);

    if (snap.primary) {
      assert.match(downloadHtml, new RegExp(snap.primary.versionTag.replace('.', '\\.')));
      assert.match(downloadHtml, new RegExp(String(snap.primary.versionCode)));
      assert.match(downloadHtml, new RegExp(snap.primary.fileName.replaceAll('.', '\\.')));
      assert.match(downloadHtml, new RegExp(snap.primary.sha256));
      assert.ok(downloadHtml.includes(snap.primary.apkUrl));
    }

    assert.match(downloadHtml, /class="qr-svg"/);
    assert.match(downloadHtml, /How to Install OmiiPulse on Android/);
  });

  it('scopes SoftwareApplication JSON-LD only to product/download/pricing/features pages', async () => {
    const withApp = ['index.html', 'download/index.html', 'pricing/index.html', 'features/index.html'];
    const withoutApp = ['privacy-policy/index.html', 'terms-and-conditions/index.html', 'contact/index.html', 'faq/index.html', 'thank-you/index.html', '404.html'];

    for (const relPath of withApp) {
      const html = await readFile(path.join(publicDir, relPath), 'utf8');
      assert.match(html, /<meta property="og:image" content="https:\/\/omiipulse\.netlify\.app\/assets\/images\/og-[^"]+\.jpg\?v=\d+">/);
      assert.match(html, /<meta property="og:image:type" content="image\/jpeg">/);
      assert.match(html, /<meta property="og:image:width" content="1200">/);
      assert.match(html, /<meta property="og:image:height" content="630">/);
      assert.match(html, /<meta property="og:image:alt" content="[^"]+">/);
      assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);

      const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      assert.ok(ldMatch, `Missing JSON-LD in ${relPath}`);
      const ld = JSON.parse(ldMatch[1]);
      const types = ld['@graph'].map((n) => n['@type']);
      assert.ok(types.includes('Organization'));
      assert.ok(types.includes('WebSite'));
      assert.ok(types.includes('SoftwareApplication'), `${relPath} should include SoftwareApplication`);
    }

    for (const relPath of withoutApp) {
      const html = await readFile(path.join(publicDir, relPath), 'utf8');
      const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
      assert.ok(ldMatch, `Missing JSON-LD in ${relPath}`);
      const ld = JSON.parse(ldMatch[1]);
      const types = ld['@graph'].map((n) => n['@type']);
      assert.equal(types.includes('SoftwareApplication'), false, `${relPath} should NOT include SoftwareApplication`);
      if (relPath === 'faq/index.html') assert.ok(types.includes('FAQPage'));
    }
  });

  it('generates valid sitemap.xml with ISO lastmod and non-conflicting robots.txt', async () => {
    const sitemap = await readFile(path.join(publicDir, 'sitemap.xml'), 'utf8');
    const robots = await readFile(path.join(publicDir, 'robots.txt'), 'utf8');
    assert.match(sitemap, /<loc>https:\/\/omiipulse\.netlify\.app\/download\/<\/loc>/);
    assert.match(sitemap, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
    assert.equal(sitemap.includes('/thank-you/'), false);
    assert.equal(sitemap.includes('/404'), false);
    // thank-you is noindex; robots.txt MUST NOT disallow it or crawlers cannot read noindex
    assert.equal(robots.includes('Disallow: /thank-you/'), false);
    assert.match(robots, /Disallow: \/api\//);
    assert.match(robots, /Disallow: \/\.netlify\//);
    assert.match(robots, /Sitemap: https:\/\/omiipulse\.netlify\.app\/sitemap\.xml/);
  });

  it('generates a valid SVG QR code for the canonical download URL', () => {
    const svg = generateQrSvg('https://omiipulse.netlify.app/download/');
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.match(svg, /viewBox="0 0 33 33"/);
    assert.match(svg, /role="img"/);
  });
});
