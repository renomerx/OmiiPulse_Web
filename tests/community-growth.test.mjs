import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { communityChannels, officialSameAsUrls } from '../src/content/site.mjs';
import {
  COMMUNITY_STORAGE_KEY,
  COOLDOWN_MS,
  ACTIVE_DELAY_MS,
  SCROLL_THRESHOLD,
  isCooldownActive,
  recordDismissal,
} from '../src/static/assets/js/community.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

const TG_URL = 'https://t.me/OmiiPulse';
const WA_URL = 'https://whatsapp.com/channel/0029Vb7oezID8SE2JOhSCO1z';
const BOT_URL = 'https://t.me/OmiipulseBot';

async function walkHtml(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...await walkHtml(full));
    else if (e.name.endsWith('.html') && !/^google[a-f0-9]+\.html$/.test(e.name)) files.push(full);
  }
  return files;
}

describe('OmiiPulse Community & Growth Network Configuration & Output', () => {
  it('exposes exclusively the three exact official destinations', () => {
    assert.equal(communityChannels.telegram.url, TG_URL);
    assert.equal(communityChannels.whatsapp.url, WA_URL);
    assert.equal(communityChannels.helpdesk.url, BOT_URL);
    assert.deepEqual([...officialSameAsUrls], [TG_URL, WA_URL, BOT_URL]);
  });

  it('excludes Instagram, Facebook, and YouTube links across all generated HTML pages', async () => {
    const htmlFiles = await walkHtml(publicDir);
    for (const file of htmlFiles) {
      const html = await readFile(file, 'utf8');
      assert.equal(/https?:\/\/(?:www\.)?(?:instagram\.com|facebook\.com|youtube\.com|youtu\.be)\//i.test(html), false, `${file} contains unconfigured social platform URL`);
    }
  });

  it('renders indexable /community/ hub with OG metadata, Organization.sameAs, BreadcrumbList, and sitemap entry', async () => {
    const html = await readFile(path.join(publicDir, 'community', 'index.html'), 'utf8');
    assert.match(html, /<meta name="robots" content="index, follow, max-image-preview:large">/);
    assert.match(html, /<link rel="canonical" href="https:\/\/omiipulse\.netlify\.app\/community\/">/);
    assert.match(html, /og-community\.jpg\?v=\d+/);
    assert.ok(html.includes(TG_URL));
    assert.ok(html.includes(WA_URL));
    assert.ok(html.includes(BOT_URL));
    assert.match(html, /associated discussion group accessible natively inside Telegram/i);

    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch);
    const ld = JSON.parse(ldMatch[1]);
    const org = ld['@graph'].find((n) => n['@type'] === 'Organization');
    assert.deepEqual(org.sameAs, [TG_URL, WA_URL, BOT_URL]);
    assert.ok(ld['@graph'].some((n) => n['@type'] === 'BreadcrumbList'));

    const sitemap = await readFile(path.join(publicDir, 'sitemap.xml'), 'utf8');
    assert.match(sitemap, /<loc>https:\/\/omiipulse\.netlify\.app\/community\/<\/loc>/);
  });

  it('includes contextual community/support CTAs on home, download, pricing, support, and contact', async () => {
    for (const rel of ['index.html', 'download/index.html', 'pricing/index.html']) {
      const html = await readFile(path.join(publicDir, rel), 'utf8');
      assert.ok(html.includes(TG_URL), `${rel} missing Telegram channel link`);
      assert.ok(html.includes(WA_URL), `${rel} missing WhatsApp channel link`);
    }
    for (const rel of ['support/index.html', 'contact/index.html']) {
      const html = await readFile(path.join(publicDir, rel), 'utf8');
      assert.ok(html.includes(BOT_URL), `${rel} missing Helpdesk Bot link`);
      assert.ok(html.includes('mail@renomerx.is-a.dev'), `${rel} must preserve official email support`);
    }
  });

  it('renders non-blocking hidden community sheet on regular pages and omits it on /community/, /thank-you/, and 404', async () => {
    const home = await readFile(path.join(publicDir, 'index.html'), 'utf8');
    assert.match(home, /data-community-sheet[^>]*role="dialog"[^>]*aria-modal="false"[^>]*hidden/);
    assert.match(home, /data-community-dismiss[^>]*aria-label="Dismiss community invitation"/);

    for (const rel of ['community/index.html', 'thank-you/index.html', '404.html']) {
      const html = await readFile(path.join(publicDir, rel), 'utf8');
      assert.equal(html.includes('data-community-sheet'), false, `${rel} should not render community sheet`);
    }
  });

  it('enforces engagement thresholds and 7-day cooldown with safe disabled-storage handling', () => {
    assert.equal(ACTIVE_DELAY_MS, 15000);
    assert.equal(SCROLL_THRESHOLD, 0.4);
    assert.equal(COOLDOWN_MS, 7 * 24 * 60 * 60 * 1000);

    const store = new Map();
    const mockStorage = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
    };

    const t0 = Date.parse('2026-12-26T10:00:00Z');
    assert.equal(isCooldownActive(t0, mockStorage), false);

    // Record directly via storage to test persistence across sessions
    mockStorage.setItem(COMMUNITY_STORAGE_KEY, String(t0));
    assert.equal(isCooldownActive(t0 + 6 * 24 * 60 * 60 * 1000, mockStorage), true);
    assert.equal(isCooldownActive(t0 + 8 * 24 * 60 * 60 * 1000, mockStorage), false);

    // Disabled / throwing storage must never throw
    const brokenStorage = {
      getItem() { throw new Error('SecurityError'); },
      setItem() { throw new Error('QuotaExceededError'); },
    };
    assert.doesNotThrow(() => isCooldownActive(t0, brokenStorage));
    assert.doesNotThrow(() => recordDismissal(t0, brokenStorage));
  });

  it('locks hero-visual and app-frame heights to prevent mobile CLS and keeps community sheet fixed', async () => {
    const css = await readFile(path.join(root, 'src', 'css', 'input.css'), 'utf8');
    assert.match(css, /\.hero-visual\s*\{[^}]*height:\s*31rem;[^}]*contain:\s*layout style;/);
    assert.match(css, /\.app-frame\s*\{[^}]*height:\s*28rem;/);
    assert.match(css, /\.hero-visual\s*\{[^}]*height:\s*29rem;/);
    assert.match(css, /\.community-sheet\s*\{[^}]*position:\s*fixed;/);
  });
});
