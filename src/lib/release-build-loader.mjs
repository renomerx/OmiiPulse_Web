import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getReleaseSnapshot,
  validateManifestPayload,
  RELEASE_CONFIG,
} from './release-service.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fallbackPath = path.resolve(__dirname, '../content/release-fallback.json');

const AUTHORITATIVE_STATUSES = new Set(['available', 'not_published', 'invalid_manifest']);

function loadChannelFromFallback(parsed, channel) {
  if (!parsed?.channels?.[channel]) {
    return { status: 'not_published', error: null, release: null };
  }
  const check = validateManifestPayload(parsed, channel);
  return check.valid
    ? { status: 'available', error: null, release: check.release }
    : { status: 'invalid_manifest', error: check.reason, release: null };
}

/**
 * Loads release metadata for static site generation.
 *
 * Per-channel rules:
 * 1. If OMIIPULSE_RELEASE_FIXTURE is set (deterministic CI/tests only), load
 *    that controlled fixture directly without applying the production 30-day
 *    fallback-expiration policy.
 * 2. Otherwise fetch live manifests (unless OMIIPULSE_OFFLINE_BUILD=1).
 * 3. Evaluate `stable` and `beta` independently: an authoritative live channel
 *    status (`available`, `not_published`, `invalid_manifest`) is NEVER
 *    overridden by fallback data, even if the other channel had an upstream error.
 * 4. Only channels experiencing transient failures (`upstream_error`/`rate_limited`)
 *    or explicit offline builds may use the fallback snapshot, subject to the
 *    production 30-day freshness window.
 */
export async function loadBuildReleaseSnapshot(options = {}) {
  const {
    nowMs = Date.now(),
    maxFallbackAgeMs = RELEASE_CONFIG.maxFallbackAgeMs,
    fallbackFile = fallbackPath,
    fixtureFile = process.env.OMIIPULSE_RELEASE_FIXTURE || null,
    getSnapshotImpl = getReleaseSnapshot,
  } = options;

  // Controlled CI/test fixture bypasses live network and production expiry clock
  if (fixtureFile) {
    const raw = await readFile(path.resolve(fixtureFile), 'utf8');
    const parsed = JSON.parse(raw);
    const stableCh = loadChannelFromFallback(parsed, 'stable');
    const betaCh = loadChannelFromFallback(parsed, 'beta');
    const primary = stableCh.release || betaCh.release || null;
    const primaryChannel = stableCh.release ? 'stable' : (betaCh.release ? 'beta' : null);
    return {
      schemaVersion: 1,
      fetchedAt: parsed.publishedAt || new Date(nowMs).toISOString(),
      source: 'fixture',
      isStale: false,
      fallbackAgeDays: null,
      availabilityState: primary ? 'available' : 'not_published',
      primaryChannel,
      primary,
      channels: { stable: stableCh, beta: betaCh },
      historyStatus: 'unavailable',
      history: [],
      releasesPageUrl: RELEASE_CONFIG.releasesPageUrl,
    };
  }

  let live = null;
  if (process.env.OMIIPULSE_OFFLINE_BUILD !== '1') {
    live = await getSnapshotImpl({ timeoutMs: 3500, maxRetries: 1 });
  }

  const liveStable = live?.channels?.stable || { status: 'upstream_error', error: 'Offline build', release: null };
  const liveBeta = live?.channels?.beta || { status: 'upstream_error', error: 'Offline build', release: null };

  const stableNeedsFallback = !AUTHORITATIVE_STATUSES.has(liveStable.status);
  const betaNeedsFallback = !AUTHORITATIVE_STATUSES.has(liveBeta.status);

  if (!stableNeedsFallback && !betaNeedsFallback) {
    return { ...live, isStale: false, fallbackAgeDays: null };
  }

  // Load offline fallback snapshot only for channel(s) with transient errors
  let fallbackParsed = null;
  let fallbackAgeDays = null;
  let fallbackExpired = false;
  try {
    const raw = await readFile(fallbackFile, 'utf8');
    const parsed = JSON.parse(raw);
    const snapshotTs = Date.parse(parsed?.publishedAt || '');
    const ageMs = Number.isNaN(snapshotTs) ? Infinity : Math.max(0, nowMs - snapshotTs);
    fallbackAgeDays = Number.isFinite(ageMs) ? Math.floor(ageMs / (24 * 60 * 60 * 1000)) : null;
    if (!Number.isFinite(ageMs) || ageMs > maxFallbackAgeMs) {
      fallbackExpired = true;
    } else {
      fallbackParsed = parsed;
    }
  } catch {
    fallbackParsed = null;
  }

  const resolveChannel = (channel, liveCh, needsFallback) => {
    if (!needsFallback) return liveCh;
    if (fallbackExpired) {
      return { status: 'upstream_error', error: 'Offline build snapshot exceeded freshness limit.', release: null };
    }
    if (!fallbackParsed) {
      return liveCh;
    }
    return loadChannelFromFallback(fallbackParsed, channel);
  };

  const stable = resolveChannel('stable', liveStable, stableNeedsFallback);
  const beta = resolveChannel('beta', liveBeta, betaNeedsFallback);

  const primary = stable.release || beta.release || null;
  const primaryChannel = stable.release ? 'stable' : (beta.release ? 'beta' : null);

  let availabilityState = 'unavailable';
  if (primary) {
    availabilityState = 'available';
  } else if (stable.status === 'invalid_manifest' || beta.status === 'invalid_manifest') {
    availabilityState = 'invalid_manifest';
  } else if (stable.status === 'not_published' && beta.status === 'not_published') {
    availabilityState = 'not_published';
  } else if (stable.status === 'rate_limited' || beta.status === 'rate_limited') {
    availabilityState = 'rate_limited';
  } else {
    availabilityState = 'upstream_error';
  }

  const usedFallback = Boolean(
    fallbackParsed && (
      (stableNeedsFallback && stable.status === 'available')
      || (betaNeedsFallback && beta.status === 'available')
    )
  );

  let source = live ? 'live' : 'fallback-snapshot';
  if (fallbackExpired && !primary) source = 'fallback-expired';
  else if (!fallbackParsed && !live) source = 'fallback-empty';
  else if (usedFallback && live) source = 'hybrid-fallback';

  return {
    schemaVersion: 1,
    fetchedAt: usedFallback ? fallbackParsed.publishedAt : (live?.fetchedAt || new Date(nowMs).toISOString()),
    source,
    isStale: usedFallback || fallbackExpired,
    fallbackAgeDays: usedFallback || fallbackExpired ? fallbackAgeDays : null,
    availabilityState,
    primaryChannel,
    primary,
    channels: { stable, beta },
    historyStatus: live?.historyStatus || 'unavailable',
    history: Array.isArray(live?.history) ? live.history : [],
    releasesPageUrl: RELEASE_CONFIG.releasesPageUrl,
  };
}
