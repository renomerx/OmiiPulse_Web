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

/**
 * Loads release metadata for static site generation.
 *
 * Rules:
 * 1. Always attempts live manifest synchronization + GitHub release asset
 *    cross-checking unless OMIIPULSE_OFFLINE_BUILD=1.
 * 2. Authoritative live states (`available`, `not_published`, `invalid_manifest`)
 *    are NEVER overridden by the offline fallback snapshot, preventing withdrawn
 *    or invalid releases from being resurrected.
 * 3. Only transient build-time connectivity failures (`upstream_error` /
 *    `rate_limited`) or explicit offline builds may use the validated snapshot,
 *    and only within the bounded 30-day freshness window.
 */
export async function loadBuildReleaseSnapshot(options = {}) {
  const {
    nowMs = Date.now(),
    maxFallbackAgeMs = RELEASE_CONFIG.maxFallbackAgeMs,
    fallbackFile = fallbackPath,
    getSnapshotImpl = getReleaseSnapshot,
  } = options;

  if (process.env.OMIIPULSE_OFFLINE_BUILD !== '1') {
    const live = await getSnapshotImpl({ timeoutMs: 3500, maxRetries: 1 });
    if (
      live.availabilityState === 'available'
      || live.availabilityState === 'not_published'
      || live.availabilityState === 'invalid_manifest'
    ) {
      return { ...live, isStale: false, fallbackAgeDays: null };
    }
  }

  try {
    const raw = await readFile(fallbackFile, 'utf8');
    const parsed = JSON.parse(raw);
    const snapshotTs = Date.parse(parsed?.publishedAt || '');
    const ageMs = Number.isNaN(snapshotTs) ? Infinity : Math.max(0, nowMs - snapshotTs);
    const ageDays = Number.isFinite(ageMs) ? Math.floor(ageMs / (24 * 60 * 60 * 1000)) : null;

    if (!Number.isFinite(ageMs) || ageMs > maxFallbackAgeMs) {
      return {
        schemaVersion: 1,
        fetchedAt: new Date(nowMs).toISOString(),
        source: 'fallback-expired',
        isStale: true,
        fallbackAgeDays: ageDays,
        availabilityState: 'upstream_error',
        primaryChannel: null,
        primary: null,
        channels: {
          stable: { status: 'upstream_error', error: 'Offline build snapshot exceeded freshness limit.', release: null },
          beta: { status: 'upstream_error', error: 'Offline build snapshot exceeded freshness limit.', release: null },
        },
        historyStatus: 'upstream_error',
        history: [],
        releasesPageUrl: RELEASE_CONFIG.releasesPageUrl,
      };
    }

    const stableCheck = parsed?.channels?.stable
      ? validateManifestPayload(parsed, 'stable')
      : { valid: false, reason: 'No stable channel in fallback' };
    const betaCheck = parsed?.channels?.beta
      ? validateManifestPayload(parsed, 'beta')
      : { valid: false, reason: 'No beta channel in fallback' };

    const stable = stableCheck.valid ? stableCheck.release : null;
    const beta = betaCheck.valid ? betaCheck.release : null;
    const primaryChannel = stable ? 'stable' : (beta ? 'beta' : null);
    const primary = stable || beta || null;

    return {
      schemaVersion: 1,
      fetchedAt: parsed.publishedAt,
      source: 'fallback-snapshot',
      isStale: true,
      fallbackAgeDays: ageDays,
      availabilityState: primary ? 'available' : 'not_published',
      primaryChannel,
      primary,
      channels: {
        stable: { status: stable ? 'available' : 'not_published', error: null, release: stable },
        beta: { status: beta ? 'available' : 'not_published', error: null, release: beta },
      },
      historyStatus: 'unavailable',
      history: [],
      releasesPageUrl: RELEASE_CONFIG.releasesPageUrl,
    };
  } catch {
    return {
      schemaVersion: 1,
      fetchedAt: new Date(nowMs).toISOString(),
      source: 'fallback-empty',
      isStale: true,
      fallbackAgeDays: null,
      availabilityState: 'upstream_error',
      primaryChannel: null,
      primary: null,
      channels: {
        stable: { status: 'upstream_error', error: 'Unable to load release metadata', release: null },
        beta: { status: 'upstream_error', error: 'Unable to load release metadata', release: null },
      },
      historyStatus: 'upstream_error',
      history: [],
      releasesPageUrl: RELEASE_CONFIG.releasesPageUrl,
    };
  }
}
