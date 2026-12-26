import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  RELEASE_CONFIG,
  resetReleaseServiceCache,
  validateApkUrl,
  validateChannelEntry,
  validateManifestPayload,
  verifyManifestAgainstReleaseObject,
  sanitizeReleaseNotes,
  parseReleaseNotesBlocks,
  normalizeReleaseHistory,
  getReleaseSnapshot,
  formatBytes,
} from '../src/lib/release-service.mjs';
import { loadBuildReleaseSnapshot } from '../src/lib/release-build-loader.mjs';
import releasesHandler from '../netlify/functions/releases.mjs';
import { isSafeApkUrl, createDownloadCenterController } from '../src/static/assets/js/releases.js';

const BETA_SHA = '85ddab5a414266ec400a5106c274902bf81c06cacfe1fb8e6958d6735d0ed1f0';
const STABLE_SHA = 'a'.repeat(64);

const VALID_BETA_MANIFEST = {
  schemaVersion: 1,
  publishedAt: '2026-12-09T15:06:25.323392Z',
  channels: {
    beta: {
      version: '1.4.3',
      versionCode: 10403,
      forceUpdate: false,
      apkUrl: 'https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3-beta-test/omiipulse-1.4.3-10403.apk',
      sha256: BETA_SHA,
      sizeBytes: 120437659,
      releaseNotes: 'OmiiPulse 1.4.3 (build 10403)',
      publishedAt: '2026-12-09T15:06:25.323392Z',
    },
  },
};

const VALID_BETA_GH_RELEASE = {
  id: 475371646,
  tag_name: 'v1.4.3-beta-test',
  name: 'OmiiPulse v1.4.3-beta-test',
  draft: false,
  prerelease: true,
  published_at: '2026-12-09T15:07:05Z',
  assets: [
    {
      name: 'omiipulse-1.4.3-10403.apk',
      state: 'uploaded',
      size: 120437659,
      digest: `sha256:${BETA_SHA}`,
      browser_download_url: 'https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3-beta-test/omiipulse-1.4.3-10403.apk',
    },
  ],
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
      sha256: STABLE_SHA,
      sizeBytes: 118000000,
      releaseNotes: '## What is new\n- Faster PYQ search\n- Stability fixes',
      publishedAt: '2026-12-20T10:00:00Z',
    },
  },
};

const VALID_STABLE_GH_RELEASE = {
  id: 500000001,
  tag_name: 'v1.5.0',
  name: 'OmiiPulse v1.5.0',
  draft: false,
  prerelease: false,
  published_at: '2026-12-20T10:05:00Z',
  assets: [
    {
      name: 'omiipulse-1.5.0-10500.apk',
      state: 'uploaded',
      size: 118000000,
      digest: `sha256:${STABLE_SHA}`,
      browser_download_url: 'https://github.com/renomerx/omiipulse-releases/releases/download/v1.5.0/omiipulse-1.5.0-10500.apk',
    },
  ],
};

function makeMockFetch(routes) {
  return async (url, init) => {
    const key = String(url);
    const handler = routes[key];
    if (!handler) return new Response('Not Found', { status: 404 });
    return handler(init);
  };
}

describe('Strict URL, Version, Tag, Filename & Asset Validation', () => {
  beforeEach(() => resetReleaseServiceCache());

  it('rejects wrong-version-prefix tags and mismatched versionCode filenames', () => {
    // Exact match passes
    const ok = validateApkUrl(VALID_BETA_MANIFEST.channels.beta.apkUrl, { version: '1.4.3', versionCode: 10403 });
    assert.equal(ok.valid, true);

    // Wrong version prefix in tag (v1.4.30-beta must NOT match 1.4.3)
    assert.equal(
      validateApkUrl(
        'https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.30-beta/omiipulse-1.4.3-10403.apk',
        { version: '1.4.3', versionCode: 10403 }
      ).valid,
      false
    );
    // Wrong prefix v11.4.3
    assert.equal(
      validateApkUrl(
        'https://github.com/renomerx/omiipulse-releases/releases/download/v11.4.3/omiipulse-1.4.3-10403.apk',
        { version: '1.4.3', versionCode: 10403 }
      ).valid,
      false
    );
    // Wrong version prefix in filename
    assert.equal(
      validateApkUrl(
        'https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3-beta/omiipulse-1.4.30-10403.apk',
        { version: '1.4.3', versionCode: 10403 }
      ).valid,
      false
    );
    // Mismatched versionCode in filename
    assert.equal(
      validateApkUrl(
        'https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3-beta/omiipulse-1.4.3-99999.apk',
        { version: '1.4.3', versionCode: 10403 }
      ).valid,
      false
    );
    // Traversal / encoded / query / wrong host
    assert.equal(validateApkUrl('https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3/omiipulse-1.4.3-10403.apk?a=1').valid, false);
    assert.equal(validateApkUrl('https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3%2F..%2Fv2/omiipulse-1.4.3-10403.apk').valid, false);
    assert.equal(validateApkUrl('https://drive.google.com/file/d/123/view').valid, false);
    assert.equal(isSafeApkUrl('https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.3/omiipulse-1.4.3-10403.apk?x=1'), false);
  });

  it('enforces schemaVersion 1, semver, sha256, ISO timestamp, and 300 MiB limit', () => {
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

    const badDate = structuredClone(VALID_BETA_MANIFEST.channels.beta);
    badDate.publishedAt = 'December 9, 2026';
    assert.equal(validateChannelEntry(badDate, 'beta').valid, false);
  });

  it('cross-checks active manifests against GitHub release assets', () => {
    const betaRel = validateManifestPayload(VALID_BETA_MANIFEST, 'beta').release;
    const stableRel = validateManifestPayload(VALID_STABLE_MANIFEST, 'stable').release;

    // Matching asset + digest passes
    const ok = verifyManifestAgainstReleaseObject(betaRel, VALID_BETA_GH_RELEASE);
    assert.equal(ok.ok, true);
    assert.equal(ok.assetVerification.digestVerified, true);

    // Draft rejected
    assert.equal(verifyManifestAgainstReleaseObject(betaRel, { ...VALID_BETA_GH_RELEASE, draft: true }).ok, false);

    // Prerelease cannot pass as Stable
    assert.equal(verifyManifestAgainstReleaseObject(stableRel, { ...VALID_STABLE_GH_RELEASE, prerelease: true }).ok, false);

    // Missing APK asset rejected
    assert.equal(verifyManifestAgainstReleaseObject(betaRel, { ...VALID_BETA_GH_RELEASE, assets: [] }).ok, false);

    // Non-uploaded asset state rejected
    const notUploaded = structuredClone(VALID_BETA_GH_RELEASE);
    notUploaded.assets[0].state = 'starter';
    assert.equal(verifyManifestAgainstReleaseObject(betaRel, notUploaded).ok, false);

    // Size mismatch rejected
    const wrongSize = structuredClone(VALID_BETA_GH_RELEASE);
    wrongSize.assets[0].size = 999;
    assert.equal(verifyManifestAgainstReleaseObject(betaRel, wrongSize).ok, false);

    // SHA-256 digest mismatch rejected
    const wrongDigest = structuredClone(VALID_BETA_GH_RELEASE);
    wrongDigest.assets[0].digest = `sha256:${'f'.repeat(64)}`;
    assert.equal(verifyManifestAgainstReleaseObject(betaRel, wrongDigest).ok, false);
  });

  it('sanitizes malicious metadata and XSS payloads', () => {
    const dirty = '## Notes\n- Safe <script>alert(1)</script> javascript:void(0) item\n<img src=x onerror=alert(1)>';
    const clean = sanitizeReleaseNotes(dirty);
    assert.equal(clean.includes('<script>'), false);
    assert.equal(clean.includes('<img'), false);
    assert.equal(/javascript:/i.test(clean), false);
    const blocks = parseReleaseNotesBlocks(dirty);
    assert.equal(blocks[0].type, 'heading');
    assert.equal(blocks[1].type, 'list');
  });
});

describe('Channel Resolution, Cross-Check, Fallback & Resilience', () => {
  beforeEach(() => resetReleaseServiceCache());

  it('handles beta-only availability with verified GitHub release asset', async () => {
    const fetchImpl = makeMockFetch({
      [RELEASE_CONFIG.stableManifestUrl]: () => new Response('404: Not Found', { status: 404 }),
      [RELEASE_CONFIG.betaManifestUrl]: () => new Response(JSON.stringify(VALID_BETA_MANIFEST), { status: 200 }),
      [RELEASE_CONFIG.releasesApiUrl]: () => new Response(JSON.stringify([VALID_BETA_GH_RELEASE]), { status: 200 }),
    });

    const snap = await getReleaseSnapshot({ fetchImpl });
    assert.equal(snap.availabilityState, 'available');
    assert.equal(snap.primaryChannel, 'beta');
    assert.equal(snap.primary.versionTag, 'v1.4.3');
    assert.equal(snap.primary.versionCode, 10403);
    assert.equal(snap.primary.assetVerification.status, 'verified');
    assert.equal(snap.primary.assetVerification.digestVerified, true);
    assert.equal(snap.primary.formattedSize, formatBytes(120437659));
    assert.equal(snap.channels.stable.status, 'not_published');
  });

  it('prioritizes activated stable over beta and keeps channels separate', async () => {
    const fetchImpl = makeMockFetch({
      [RELEASE_CONFIG.stableManifestUrl]: () => new Response(JSON.stringify(VALID_STABLE_MANIFEST), { status: 200 }),
      [RELEASE_CONFIG.betaManifestUrl]: () => new Response(JSON.stringify(VALID_BETA_MANIFEST), { status: 200 }),
      [RELEASE_CONFIG.releasesApiUrl]: () => new Response(JSON.stringify([VALID_STABLE_GH_RELEASE, VALID_BETA_GH_RELEASE]), { status: 200 }),
    });

    const snap = await getReleaseSnapshot({ fetchImpl });
    assert.equal(snap.primaryChannel, 'stable');
    assert.equal(snap.primary.versionTag, 'v1.5.0');
    assert.equal(snap.channels.beta.release.versionTag, 'v1.4.3');
  });

  it('marks transient GitHub API failure as unverified_transient without withdrawing valid manifest', async () => {
    const fetchImpl = makeMockFetch({
      [RELEASE_CONFIG.stableManifestUrl]: () => new Response('404', { status: 404 }),
      [RELEASE_CONFIG.betaManifestUrl]: () => new Response(JSON.stringify(VALID_BETA_MANIFEST), { status: 200 }),
      [RELEASE_CONFIG.releasesApiUrl]: () => new Response('rate limit', { status: 403, headers: { 'x-ratelimit-remaining': '0' } }),
    });

    const snap = await getReleaseSnapshot({ fetchImpl });
    assert.equal(snap.availabilityState, 'available');
    assert.equal(snap.primary.assetVerification.status, 'unverified_transient');
    assert.equal(snap.historyStatus, 'rate_limited');
    assert.deepEqual(snap.history, []);
  });

  it('rejects oversized manifest payloads and aborts slow response bodies', async () => {
    const hugeBody = JSON.stringify({ pad: 'x'.repeat(RELEASE_CONFIG.maxManifestPayloadBytes + 100) });
    const hugeFetch = makeMockFetch({
      [RELEASE_CONFIG.stableManifestUrl]: () => new Response('404', { status: 404 }),
      [RELEASE_CONFIG.betaManifestUrl]: () => new Response(hugeBody, { status: 200 }),
      [RELEASE_CONFIG.releasesApiUrl]: () => new Response('[]', { status: 200 }),
    });
    const hugeSnap = await getReleaseSnapshot({ fetchImpl: hugeFetch, maxRetries: 0 });
    assert.equal(hugeSnap.channels.beta.status, 'invalid_manifest');
    assert.equal(hugeSnap.primary, null);

    // Slow response body simulation
    const slowBodyFetch = async (url, init) => {
      if (String(url) !== RELEASE_CONFIG.betaManifestUrl) return new Response('404', { status: 404 });
      const stream = new ReadableStream({
        start(controller) {
          init.signal.addEventListener('abort', () => controller.error(Object.assign(new Error('Aborted'), { name: 'AbortError' })));
        },
      });
      return new Response(stream, { status: 200 });
    };
    const slowSnap = await getReleaseSnapshot({ fetchImpl: slowBodyFetch, timeoutMs: 80, maxRetries: 0 });
    assert.equal(slowSnap.channels.beta.status, 'upstream_error');
    assert.equal(slowSnap.primary, null);
  });

  it('never resurrects obsolete fallback snapshot for withdrawn or invalid manifests', async () => {
    const prev = process.env.OMIIPULSE_OFFLINE_BUILD;
    delete process.env.OMIIPULSE_OFFLINE_BUILD;
    try {
      const withdrawn = await loadBuildReleaseSnapshot({
        getSnapshotImpl: async () => ({
          schemaVersion: 1,
          fetchedAt: new Date().toISOString(),
          source: 'live',
          availabilityState: 'not_published',
          primaryChannel: null,
          primary: null,
          channels: { stable: { status: 'not_published', release: null }, beta: { status: 'not_published', release: null } },
          historyStatus: 'ok',
          history: [],
        }),
      });
      assert.equal(withdrawn.availabilityState, 'not_published');
      assert.equal(withdrawn.primary, null);

      const invalid = await loadBuildReleaseSnapshot({
        getSnapshotImpl: async () => ({
          schemaVersion: 1,
          fetchedAt: new Date().toISOString(),
          source: 'live',
          availabilityState: 'invalid_manifest',
          primaryChannel: null,
          primary: null,
          channels: { stable: { status: 'not_published', release: null }, beta: { status: 'invalid_manifest', release: null } },
          historyStatus: 'ok',
          history: [],
        }),
      });
      assert.equal(invalid.availabilityState, 'invalid_manifest');
      assert.equal(invalid.primary, null);

      // Expired offline snapshot (> 30 days) refused
      const expired = await loadBuildReleaseSnapshot({
        nowMs: Date.parse('2027-06-01T00:00:00Z'),
        getSnapshotImpl: async () => ({
          schemaVersion: 1,
          availabilityState: 'upstream_error',
          primaryChannel: null,
          primary: null,
          channels: {},
          history: [],
        }),
      });
      assert.equal(expired.source, 'fallback-expired');
      assert.equal(expired.primary, null);

      // Per-channel fallback: beta explicitly withdrawn (not_published) while stable
      // has upstream_error MUST NOT resurrect beta from release-fallback.json.
      const mixedWithdrawn = await loadBuildReleaseSnapshot({
        nowMs: Date.parse('2026-12-20T00:00:00Z'),
        getSnapshotImpl: async () => ({
          schemaVersion: 1,
          fetchedAt: '2026-12-20T00:00:00Z',
          source: 'live',
          availabilityState: 'upstream_error',
          primaryChannel: null,
          primary: null,
          channels: {
            stable: { status: 'upstream_error', error: 'timeout', release: null },
            beta: { status: 'not_published', error: null, release: null },
          },
          historyStatus: 'upstream_error',
          history: [],
        }),
      });
      assert.equal(mixedWithdrawn.channels.beta.status, 'not_published');
      assert.equal(mixedWithdrawn.channels.beta.release, null);
      assert.equal(mixedWithdrawn.primary, null);

      // Per-channel fallback: beta explicitly invalid_manifest while stable has
      // upstream_error MUST NOT resurrect beta either.
      const mixedInvalid = await loadBuildReleaseSnapshot({
        nowMs: Date.parse('2026-12-20T00:00:00Z'),
        getSnapshotImpl: async () => ({
          schemaVersion: 1,
          fetchedAt: '2026-12-20T00:00:00Z',
          source: 'live',
          availabilityState: 'invalid_manifest',
          primaryChannel: null,
          primary: null,
          channels: {
            stable: { status: 'upstream_error', error: 'timeout', release: null },
            beta: { status: 'invalid_manifest', error: 'sha mismatch', release: null },
          },
          historyStatus: 'upstream_error',
          history: [],
        }),
      });
      assert.equal(mixedInvalid.channels.beta.status, 'invalid_manifest');
      assert.equal(mixedInvalid.channels.beta.release, null);
      assert.equal(mixedInvalid.primary, null);

      // Deterministic fixture override ignores 30-day production expiry clock
      const fixtureSnap = await loadBuildReleaseSnapshot({
        nowMs: Date.parse('2030-01-01T00:00:00Z'),
        fixtureFile: 'tests/fixtures/release-snapshot.json',
      });
      assert.equal(fixtureSnap.source, 'fixture');
      assert.equal(fixtureSnap.isStale, false);
      assert.equal(fixtureSnap.primary.versionTag, 'v1.0.0');
    } finally {
      if (prev !== undefined) process.env.OMIIPULSE_OFFLINE_BUILD = prev;
    }
  });

  it('excludes draft and un-uploaded releases from supplementary history', () => {
    const history = normalizeReleaseHistory([
      { id: 1, tag_name: 'v1.5.0-draft', draft: true, prerelease: false, assets: [{ name: 'omiipulse-1.5.0-10500.apk', state: 'uploaded', size: 1000, browser_download_url: 'https://github.com/renomerx/omiipulse-releases/releases/download/v1.5.0-draft/omiipulse-1.5.0-10500.apk' }] },
      { id: 2, tag_name: 'v1.4.4-beta', draft: false, prerelease: true, assets: [{ name: 'omiipulse-1.4.4-10404.apk', state: 'starter', size: 1000, browser_download_url: 'https://github.com/renomerx/omiipulse-releases/releases/download/v1.4.4-beta/omiipulse-1.4.4-10404.apk' }] },
      VALID_BETA_GH_RELEASE,
    ], { betaTag: 'v1.4.3-beta-test' });
    assert.equal(history.length, 1);
    assert.equal(history[0].isCurrentBeta, true);
  });
});

describe('Hardened Netlify /api/releases Function', () => {
  it('enforces GET/HEAD, returns ETag/304, rejects POST, and sets Retry-After on 429', async () => {
    const postRes = await releasesHandler(new Request('https://omiipulse.netlify.app/api/releases', { method: 'POST' }));
    assert.equal(postRes.status, 405);

    const mockSnapshot = {
      schemaVersion: 1,
      fetchedAt: '2026-12-26T00:00:00Z',
      source: 'live',
      availabilityState: 'available',
      primaryChannel: 'beta',
      primary: { versionTag: 'v1.4.3' },
      channels: {},
      history: [],
    };
    const getRes = await releasesHandler(
      new Request('https://omiipulse.netlify.app/api/releases?refresh=1'),
      { getSnapshotImpl: async ({ bypassCache }) => { assert.equal(bypassCache, false); return mockSnapshot; } }
    );
    assert.equal(getRes.status, 200);
    const etag = getRes.headers.get('etag');
    assert.ok(etag);
    assert.match(getRes.headers.get('cache-control'), /s-maxage=120/);

    const notModRes = await releasesHandler(
      new Request('https://omiipulse.netlify.app/api/releases', { headers: { 'If-None-Match': etag } }),
      { getSnapshotImpl: async () => mockSnapshot }
    );
    assert.equal(notModRes.status, 304);

    const headRes = await releasesHandler(
      new Request('https://omiipulse.netlify.app/api/releases', { method: 'HEAD' }),
      { getSnapshotImpl: async () => mockSnapshot }
    );
    assert.equal(headRes.status, 200);
    assert.equal(await headRes.text(), '');

    const rateRes = await releasesHandler(
      new Request('https://omiipulse.netlify.app/api/releases'),
      { getSnapshotImpl: async () => ({ ...mockSnapshot, availabilityState: 'rate_limited', primary: null }) }
    );
    assert.equal(rateRes.status, 429);
    assert.equal(rateRes.headers.get('retry-after'), '60');
  });

  it('download center processes structured HTTP 503 invalid_manifest and clears stale links/checksum', async () => {
    function makeEl(tag = 'div', attrs = {}) {
      const listeners = {};
      const attrMap = { ...attrs };
      const children = [];
      return {
        tagName: tag.toUpperCase(),
        textContent: '',
        hidden: false,
        disabled: false,
        className: '',
        children,
        classList: {
          toggle() {},
        },
        getAttribute: (k) => (k in attrMap ? attrMap[k] : null),
        setAttribute: (k, v) => { attrMap[k] = String(v); },
        removeAttribute: (k) => { delete attrMap[k]; },
        addEventListener: (ev, fn) => { listeners[ev] = fn; },
        append: (...nodes) => children.push(...nodes),
        appendChild: (node) => { children.push(node); return node; },
        querySelector: () => null,
        querySelectorAll: () => [],
      };
    }

    const cardBody = makeEl('div');
    const unavailableBox = makeEl('div');
    unavailableBox.hidden = true;
    const downloadBtn = makeEl('a', {
      href: VALID_BETA_MANIFEST.channels.beta.apkUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
    });
    const copyShaBtn = makeEl('button', { 'data-copy-value': BETA_SHA });
    const unavailableTitle = makeEl('h3');
    const unavailableDesc = makeEl('p');
    const statusBanner = makeEl('p');

    const map = {
      '[data-release-card-body]': cardBody,
      '[data-release-unavailable]': unavailableBox,
      '[data-center-download]': downloadBtn,
      '[data-copy-sha256]': copyShaBtn,
      '[data-unavailable-title]': unavailableTitle,
      '[data-unavailable-desc]': unavailableDesc,
      '[data-channel-status-banner]': statusBanner,
    };

    const centerEl = {
      querySelector: (sel) => map[sel] || null,
      querySelectorAll: () => [],
    };

    const prevDocument = globalThis.document;
    const prevFetch = globalThis.fetch;
    globalThis.document = {
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: (t) => makeEl(t),
    };

    try {
      const initial = {
        schemaVersion: 1,
        availabilityState: 'available',
        primaryChannel: 'beta',
        primary: validateManifestPayload(VALID_BETA_MANIFEST, 'beta').release,
        channels: {
          stable: { status: 'not_published', error: null, release: null },
          beta: { status: 'available', error: null, release: validateManifestPayload(VALID_BETA_MANIFEST, 'beta').release },
        },
        historyStatus: 'ok',
        history: [],
      };

      const controller = createDownloadCenterController(centerEl, initial);
      assert.equal(cardBody.hidden, false);
      assert.equal(downloadBtn.getAttribute('href'), VALID_BETA_MANIFEST.channels.beta.apkUrl);

      // Simulate transient HTTP 503 upstream_error -> MUST keep existing valid release
      globalThis.fetch = async () => new Response(JSON.stringify({
        schemaVersion: 1,
        availabilityState: 'upstream_error',
        primaryChannel: null,
        primary: null,
        channels: {
          stable: { status: 'upstream_error', error: 'timeout', release: null },
          beta: { status: 'upstream_error', error: 'timeout', release: null },
        },
        history: [],
      }), { status: 503 });

      await controller.refreshFromApi(false);
      assert.equal(cardBody.hidden, false);
      assert.equal(downloadBtn.getAttribute('href'), VALID_BETA_MANIFEST.channels.beta.apkUrl);

      // Simulate authoritative HTTP 503 invalid_manifest -> MUST clear stale link & checksum
      globalThis.fetch = async () => new Response(JSON.stringify({
        schemaVersion: 1,
        availabilityState: 'invalid_manifest',
        primaryChannel: null,
        primary: null,
        channels: {
          stable: { status: 'not_published', error: null, release: null },
          beta: { status: 'invalid_manifest', error: 'SHA-256 mismatch', release: null },
        },
        historyStatus: 'ok',
        history: [],
      }), { status: 503 });

      await controller.refreshFromApi(false);
      assert.equal(cardBody.hidden, true);
      assert.equal(unavailableBox.hidden, false);
      assert.equal(downloadBtn.getAttribute('href'), '/download/');
      assert.equal(downloadBtn.getAttribute('target'), null);
      assert.equal(copyShaBtn.getAttribute('data-copy-value'), '');
      assert.match(unavailableTitle.textContent, /Integrity Check/i);
    } finally {
      globalThis.document = prevDocument;
      globalThis.fetch = prevFetch;
    }
  });
});
