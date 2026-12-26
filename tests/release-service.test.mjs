import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  RELEASE_CONFIG,
  resetReleaseServiceCache,
  validateApkUrl,
  validateChannelEntry,
  validateManifestPayload,
  sanitizeReleaseNotes,
  parseReleaseNotesBlocks,
  normalizeReleaseHistory,
  getReleaseSnapshot,
  formatBytes,
} from '../src/lib/release-service.mjs';
import releasesHandler from '../netlify/functions/releases.mjs';

const VALID_BETA_MANIFEST = {
  schemaVersion: 1,
  publishedAt: '2026-12-09T15:06:25.323392Z',
  channels: {
    beta: {
      version: '1.4.3',
      versionCode: 10403,
      forceUpdate: false,
      apkUrl: 'https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3-beta-test/omiipulse-1.4.3-10403.apk',
      sha256: '85ddab5a414266ec400a5106c274902bf81c06cacfe1fb8e6958d6735d0ed1f0',
      sizeBytes: 120437659,
      releaseNotes: 'OmiiPulse 1.4.3 (build 10403)',
      publishedAt: '2026-12-09T15:06:25.323392Z',
    },
  },
};

const VALID_STABLE_MANIFEST = {
  schemaVersion: 1,
  publishedAt: '2026-12-20T10:00:00Z',
  channels: {
    stable: {
      version: '1.5.0',
      versionCode: 10500,
      forceUpdate: false,
      minSupportedVersionCode: 10400,
      apkUrl: 'https://github.com/renomerx/omiipulse-releases/releases/download/v1.5.0/omiipulse-1.5.0-10500.apk',
      sha256: 'a'.repeat(64),
      sizeBytes: 118000000,
      releaseNotes: '## What is new\n- Faster PYQ search\n- Stability fixes',
      publishedAt: '2026-12-20T10:00:00Z',
    },
  },
};

function makeMockFetch(routes) {
  return async (url) => {
    const key = String(url);
    const handler = routes[key];
    if (!handler) {
      return new Response('Not Found', { status: 404 });
    }
    return handler();
  };
}

describe('Release Service Validation & Normalization', () => {
  beforeEach(() => {
    resetReleaseServiceCache();
  });

  it('validates authorized GitHub Releases APK URLs and rejects unsafe ones', () => {
    const ok = validateApkUrl(VALID_BETA_MANIFEST.channels.beta.apkUrl, { version: '1.4.3' });
    assert.equal(ok.valid, true);
    assert.equal(ok.fileName, 'omiipulse-1.4.3-10403.apk');
    assert.equal(ok.tag, 'v1.4.3-beta-test');

    assert.equal(validateApkUrl('https://drive.google.com/file/d/123/view').valid, false);
    assert.equal(validateApkUrl('http://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3/app.apk').valid, false);
    assert.equal(validateApkUrl('https://github.com/other/repo/releases/download/v1.4.3/omiipulse-1.4.3.apk').valid, false);
    assert.equal(validateApkUrl('https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3/omiipulse-1.4.3.zip').valid, false);
    assert.equal(validateApkUrl('https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3/omiipulse-1.4.3.apk?token=secret').valid, false);
    assert.equal(validateApkUrl('https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.0/omiipulse-1.4.3.apk', { version: '1.4.3' }).valid, false);
  });

  it('enforces schemaVersion 1, semver, sha256, and 300 MiB size limit', () => {
    assert.equal(validateManifestPayload(VALID_BETA_MANIFEST, 'beta').valid, true);
    assert.equal(validateManifestPayload({ ...VALID_BETA_MANIFEST, schemaVersion: 2 }, 'beta').valid, false);

    const badSize = structuredClone(VALID_BETA_MANIFEST.channels.beta);
    badSize.sizeBytes = RELEASE_CONFIG.maxApkSizeBytes + 1;
    assert.equal(validateChannelEntry(badSize, 'beta').valid, false);

    const badSha = structuredClone(VALID_BETA_MANIFEST.channels.beta);
    badSha.sha256 = 'not-a-sha';
    assert.equal(validateChannelEntry(badSha, 'beta').valid, false);

    const badMinVer = structuredClone(VALID_STABLE_MANIFEST.channels.stable);
    badMinVer.minSupportedVersionCode = 99999;
    assert.equal(validateChannelEntry(badMinVer, 'stable').valid, false);
  });

  it('sanitizes release notes against HTML/XSS injection', () => {
    const dirty = '## Notes\n- Safe <script>alert(1)</script> item\n<img src=x onerror=alert(1)>';
    const clean = sanitizeReleaseNotes(dirty);
    assert.equal(clean.includes('<script>'), false);
    assert.equal(clean.includes('<img'), false);
    const blocks = parseReleaseNotesBlocks(dirty);
    assert.equal(blocks[0].type, 'heading');
    assert.equal(blocks[1].type, 'list');
  });

  it('handles beta-only availability without misrepresenting beta as stable', async () => {
    const fetchImpl = makeMockFetch({
      [RELEASE_CONFIG.stableManifestUrl]: () => new Response('404: Not Found', { status: 404 }),
      [RELEASE_CONFIG.betaManifestUrl]: () => new Response(JSON.stringify(VALID_BETA_MANIFEST), { status: 200 }),
      [RELEASE_CONFIG.releasesApiUrl]: () => new Response(JSON.stringify([]), { status: 200 }),
    });

    const snap = await getReleaseSnapshot({ fetchImpl });
    assert.equal(snap.availabilityState, 'available');
    assert.equal(snap.primaryChannel, 'beta');
    assert.equal(snap.primary.versionTag, 'v1.4.3');
    assert.equal(snap.primary.versionCode, 10403);
    assert.equal(snap.primary.isPrerelease, true);
    assert.equal(snap.primary.channelLabel, 'Beta / Early Access');
    assert.equal(snap.primary.formattedSize, formatBytes(120437659));
    assert.equal(snap.channels.stable.status, 'not_published');
    assert.equal(snap.channels.stable.release, null);
  });

  it('automatically prioritizes activated stable channel over beta while keeping channels separate', async () => {
    const fetchImpl = makeMockFetch({
      [RELEASE_CONFIG.stableManifestUrl]: () => new Response(JSON.stringify(VALID_STABLE_MANIFEST), { status: 200 }),
      [RELEASE_CONFIG.betaManifestUrl]: () => new Response(JSON.stringify(VALID_BETA_MANIFEST), { status: 200 }),
      [RELEASE_CONFIG.releasesApiUrl]: () => new Response(JSON.stringify([]), { status: 200 }),
    });

    const snap = await getReleaseSnapshot({ fetchImpl });
    assert.equal(snap.primaryChannel, 'stable');
    assert.equal(snap.primary.versionTag, 'v1.5.0');
    assert.equal(snap.primary.isPrerelease, false);
    assert.equal(snap.channels.beta.release.versionTag, 'v1.4.3');
  });

  it('excludes draft and invalid releases from supplementary history and handles rate limits', async () => {
    const history = normalizeReleaseHistory([
      { id: 1, tag_name: 'v1.5.0-draft', draft: true, prerelease: false, assets: [{ name: 'omiipulse-1.5.0.apk', size: 1000, browser_download_url: 'https://github.com/renomerx/omiipulse-releases/releases/download/v1.5.0-draft/omiipulse-1.5.0.apk' }] },
      { id: 2, tag_name: 'v1.4.3-beta-test', draft: false, prerelease: true, published_at: '2026-12-09T15:07:05Z', assets: [{ name: 'omiipulse-1.4.3-10403.apk', size: 120437659, browser_download_url: 'https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3-beta-test/omiipulse-1.4.3-10403.apk' }] },
    ], { betaTag: 'v1.4.3-beta-test' });
    assert.equal(history.length, 1);
    assert.equal(history[0].isCurrentBeta, true);

    const rateLimitedFetch = makeMockFetch({
      [RELEASE_CONFIG.stableManifestUrl]: () => new Response('Rate limited', { status: 429 }),
      [RELEASE_CONFIG.betaManifestUrl]: () => new Response('Rate limited', { status: 403, headers: { 'x-ratelimit-remaining': '0' } }),
      [RELEASE_CONFIG.releasesApiUrl]: () => new Response('Rate limited', { status: 403, headers: { 'x-ratelimit-remaining': '0' } }),
    });
    const snap = await getReleaseSnapshot({ fetchImpl: rateLimitedFetch });
    assert.equal(snap.availabilityState, 'rate_limited');
    assert.equal(snap.primary, null);
  });

  it('handles timeouts and offline failures without promoting stale builds', async () => {
    const failingFetch = async () => {
      throw new Error('Network unreachable');
    };
    const snap = await getReleaseSnapshot({ fetchImpl: failingFetch, maxRetries: 0, timeoutMs: 200 });
    assert.equal(snap.availabilityState, 'upstream_error');
    assert.equal(snap.primary, null);
  });

  it('Netlify Function rejects non-GET/HEAD requests with 405', async () => {
    const res = await releasesHandler(new Request('https://omiipulse.netlify.app/api/releases', { method: 'POST' }));
    assert.equal(res.status, 405);
  });
});
