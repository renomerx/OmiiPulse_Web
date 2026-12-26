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
 * Attempts live manifest synchronization first; if the build environment is
 * offline, falls back to the validated build-time manifest snapshot so static
 * builds remain deterministic and crawler-readable.
 */
export async function loadBuildReleaseSnapshot() {
  if (process.env.OMIIPULSE_OFFLINE_BUILD !== '1') {
    try {
      const live = await getReleaseSnapshot({ timeoutMs: 3500, maxRetries: 1 });
      if (live.availabilityState === 'available' || live.availabilityState === 'not_published') {
        return live;
      }
    } catch {
      // Fall through to validated offline snapshot
    }
  }

  try {
    const raw = await readFile(fallbackPath, 'utf8');
    const parsed = JSON.parse(raw);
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
      fetchedAt: parsed.publishedAt || new Date().toISOString(),
      source: 'fallback-snapshot',
      availabilityState: primary ? 'available' : 'not_published',
      primaryChannel,
      primary,
      channels: {
        stable: { status: stable ? 'available' : 'not_published', error: null, release: stable },
        beta: { status: beta ? 'available' : 'not_published', error: null, release: beta },
      },
      historyStatus: 'unavailable',
      history: beta ? [{
        id: 'fallback-beta',
        tag: beta.tag,
        name: `OmiiPulse ${beta.tag}`,
        prerelease: true,
        channelLabel: 'Beta / Pre-release',
        isCurrentStable: false,
        isCurrentBeta: true,
        isHistorical: false,
        apkUrl: beta.apkUrl,
        fileName: beta.fileName,
        sizeBytes: beta.sizeBytes,
        formattedSize: beta.formattedSize,
        publishedAt: beta.publishedAt,
        formattedDate: beta.formattedDate,
        releasePageUrl: beta.releasePageUrl,
        notes: beta.releaseNotes,
      }] : [],
      releasesPageUrl: RELEASE_CONFIG.releasesPageUrl,
    };
  } catch {
    return {
      schemaVersion: 1,
      fetchedAt: new Date().toISOString(),
      source: 'fallback-empty',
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
