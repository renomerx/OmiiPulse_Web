/**
 * Centralized OmiiPulse Release Management Service (Hardened)
 *
 * Consumes the same authoritative schemaVersion 1 channel manifests as the
 * OmiiPulse Flutter in-app updater:
 *   - https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/stable.json
 *   - https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/beta.json
 *
 * Active manifests are cross-checked against actual published, non-draft
 * GitHub release assets (uploaded state, exact filename, sizeBytes, and
 * SHA-256 digest when provided by GitHub API) without downloading or proxying
 * the APK binary.
 */

export const RELEASE_CONFIG = Object.freeze({
  repoOwner: 'renomerx',
  repoName: 'omiipulse-releases',
  stableManifestUrl: 'https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/stable.json',
  betaManifestUrl: 'https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/beta.json',
  releasesApiUrl: 'https://api.github.com/repos/renomerx/omiipulse-releases/releases?per_page=30',
  releaseByTagApiBase: 'https://api.github.com/repos/renomerx/omiipulse-releases/releases/tags/',
  releasesPageUrl: 'https://github.com/renomerx/omiipulse-releases/releases',
  allowedApkPrefix: 'https://github.com/renomerx/omiipulse-releases/releases/download/',
  maxApkSizeBytes: 300 * 1024 * 1024, // 300 MiB (matches Flutter in-app updater)
  maxManifestPayloadBytes: 64 * 1024, // 64 KiB cap for channel manifests
  maxReleasesApiPayloadBytes: 2 * 1024 * 1024, // 2 MiB cap for GitHub Releases API JSON
  defaultTimeoutMs: 4500,
  defaultCacheTtlMs: 60 * 1000, // 60s in-memory cache
  maxRetries: 2,
  maxFallbackAgeMs: 30 * 24 * 60 * 60 * 1000, // 30-day bounded freshness for offline build snapshots
});

const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/;
const SHA256_RE = /^[a-fA-F0-9]{64}$/;
const SAFE_APK_FILENAME_RE = /^[A-Za-z0-9._-]+\.apk$/;
const SAFE_TAG_RE = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,127}$/;
const ISO_8601_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;

const inFlightRequests = new Map();
const responseCache = new Map();

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Clears in-memory cache and in-flight deduplication map.
 */
export function resetReleaseServiceCache() {
  inFlightRequests.clear();
  responseCache.clear();
}

/**
 * Formats byte count into human-readable MiB/KiB string.
 * @param {number} bytes
 * @returns {string}
 */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return 'Unknown size';
  const mib = bytes / (1024 * 1024);
  if (mib >= 1) return `${mib.toFixed(1)} MiB`;
  const kib = bytes / 1024;
  return `${kib.toFixed(0)} KiB`;
}

/**
 * Validates strict ISO-8601 timestamp string.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidIsoTimestamp(value) {
  if (typeof value !== 'string' || !ISO_8601_RE.test(value)) return false;
  return !Number.isNaN(Date.parse(value));
}

/**
 * Formats an ISO-8601 timestamp into a clean UTC date string.
 * @param {string} isoString
 * @returns {string}
 */
export function formatReleaseDate(isoString) {
  if (!isValidIsoTimestamp(isoString)) return 'Unknown date';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.parse(isoString)));
}

/**
 * Strips HTML tags, control chars, and dangerous URI schemes from release notes.
 * @param {unknown} raw
 * @returns {string}
 */
export function sanitizeReleaseNotes(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\b(?:javascript|vbscript|data):/gi, '')
    .trim()
    .slice(0, 8000);
}

/**
 * Parses sanitized release notes into safe structural blocks (no HTML execution).
 * @param {string} notes
 * @returns {Array<{ type: 'heading' | 'list' | 'paragraph', text?: string, items?: string[] }>}
 */
export function parseReleaseNotesBlocks(notes) {
  const clean = sanitizeReleaseNotes(notes);
  if (!clean) return [];
  const lines = clean.split('\n');
  const blocks = [];
  let listItems = [];

  const flushList = () => {
    if (listItems.length) {
      blocks.push({ type: 'list', items: listItems });
      listItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    if (/^#{1,4}\s+/.test(line)) {
      flushList();
      blocks.push({ type: 'heading', text: line.replace(/^#{1,4}\s+/, '') });
    } else if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ''));
    } else {
      flushList();
      blocks.push({ type: 'paragraph', text: line });
    }
  }
  flushList();
  return blocks;
}

/**
 * Strictly validates an APK download URL against the authorized
 * renomerx/omiipulse-releases GitHub Releases path, enforcing exact
 * semantic version, tag, and APK filename + versionCode consistency.
 *
 * Rejects wrong-version-prefix matches (e.g. version 1.4.3 vs tag v1.4.30
 * or filename omiipulse-1.4.30-10403.apk or omiipulse-1.4.3-99999.apk).
 *
 * @param {unknown} rawUrl
 * @param {{ version?: string, versionCode?: number, enforceConsistency?: boolean }} [opts]
 * @returns {{ valid: true, url: string, tag: string, fileName: string, releasePageUrl: string } | { valid: false, reason: string }}
 */
export function validateApkUrl(rawUrl, opts = {}) {
  if (typeof rawUrl !== 'string' || !rawUrl.startsWith(RELEASE_CONFIG.allowedApkPrefix)) {
    return { valid: false, reason: 'APK URL must use the authorized GitHub Releases HTTPS origin and repository path.' };
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return { valid: false, reason: 'APK URL is malformed.' };
  }

  if (parsed.protocol !== 'https:' || parsed.hostname !== 'github.com' || parsed.port || parsed.username || parsed.password) {
    return { valid: false, reason: 'APK URL must use standard HTTPS on github.com without credentials or custom ports.' };
  }
  if (parsed.search || parsed.hash) {
    return { valid: false, reason: 'APK URL must not include unexpected query parameters or fragments.' };
  }
  if (parsed.pathname !== rawUrl.slice('https://github.com'.length) || rawUrl.includes('..') || rawUrl.includes('%')) {
    return { valid: false, reason: 'APK URL must not contain path traversal or encoded segments.' };
  }

  const relative = rawUrl.slice(RELEASE_CONFIG.allowedApkPrefix.length);
  const parts = relative.split('/');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, reason: 'APK URL must follow /releases/download/<tag>/<filename>.apk.' };
  }

  const [tag, fileName] = parts;
  if (!SAFE_TAG_RE.test(tag)) {
    return { valid: false, reason: `Release tag "${tag}" contains invalid characters.` };
  }
  if (!SAFE_APK_FILENAME_RE.test(fileName)) {
    return { valid: false, reason: 'APK filename contains invalid characters or does not end with .apk.' };
  }

  if (opts.enforceConsistency !== false && opts.version) {
    const cleanVersion = opts.version.trim();
    const coreVersion = cleanVersion.split('+')[0].split('-')[0];
    // Tag must match exact v<coreVersion> or v<coreVersion>-<suffix> (never v1.4.30 or v11.4.3)
    const exactTagRe = new RegExp(`^v${escapeRegExp(coreVersion)}(?:-[0-9A-Za-z._-]+)?$`);
    if (!exactTagRe.test(tag)) {
      return { valid: false, reason: `Release tag "${tag}" does not strictly match version "${cleanVersion}".` };
    }

    if (Number.isInteger(opts.versionCode) && opts.versionCode > 0) {
      // Exact publishing contract: omiipulse-<version>-<versionCode>.apk
      const exactFileRe = new RegExp(`^omiipulse-${escapeRegExp(coreVersion)}-${opts.versionCode}\\.apk$`);
      if (!exactFileRe.test(fileName)) {
        return {
          valid: false,
          reason: `APK filename "${fileName}" does not strictly match expected omiipulse-${coreVersion}-${opts.versionCode}.apk.`,
        };
      }
    } else {
      const exactFileVersionRe = new RegExp(`^omiipulse-${escapeRegExp(coreVersion)}(?:-[0-9]+)?\\.apk$`);
      if (!exactFileVersionRe.test(fileName)) {
        return { valid: false, reason: `APK filename "${fileName}" does not strictly match version "${cleanVersion}".` };
      }
    }
  }

  return {
    valid: true,
    url: rawUrl,
    tag,
    fileName,
    releasePageUrl: `https://github.com/${RELEASE_CONFIG.repoOwner}/${RELEASE_CONFIG.repoName}/releases/tag/${encodeURIComponent(tag)}`,
  };
}

/**
 * Validates a single channel release entry against the schemaVersion 1 contract.
 *
 * @param {unknown} entry
 * @param {'stable' | 'beta'} channel
 * @returns {{ valid: true, release: object } | { valid: false, reason: string }}
 */
export function validateChannelEntry(entry, channel) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return { valid: false, reason: `Channel "${channel}" entry is missing or not an object.` };
  }

  const {
    version,
    versionCode,
    apkUrl,
    sha256,
    sizeBytes,
    publishedAt,
    releaseNotes,
    forceUpdate,
    minSupportedVersionCode,
  } = entry;

  if (typeof version !== 'string' || !SEMVER_RE.test(version.trim())) {
    return { valid: false, reason: `Invalid semantic version "${String(version)}" in ${channel} channel.` };
  }
  const cleanVersion = version.trim();

  if (!Number.isInteger(versionCode) || versionCode <= 0 || versionCode > 2147483647) {
    return { valid: false, reason: `Invalid versionCode "${String(versionCode)}" in ${channel} channel.` };
  }

  if (typeof forceUpdate !== 'boolean') {
    return { valid: false, reason: `forceUpdate must be a boolean in ${channel} channel.` };
  }

  if (minSupportedVersionCode !== undefined && minSupportedVersionCode !== null) {
    if (!Number.isInteger(minSupportedVersionCode) || minSupportedVersionCode <= 0 || minSupportedVersionCode > versionCode) {
      return { valid: false, reason: `Invalid minSupportedVersionCode in ${channel} channel.` };
    }
  }

  const urlCheck = validateApkUrl(apkUrl, {
    version: cleanVersion,
    versionCode,
    enforceConsistency: true,
  });
  if (!urlCheck.valid) {
    return { valid: false, reason: urlCheck.reason };
  }

  if (typeof sha256 !== 'string' || !SHA256_RE.test(sha256.trim())) {
    return { valid: false, reason: `Invalid SHA-256 checksum in ${channel} channel.` };
  }

  if (!Number.isInteger(sizeBytes) || sizeBytes <= 0 || sizeBytes > RELEASE_CONFIG.maxApkSizeBytes) {
    return {
      valid: false,
      reason: `sizeBytes (${String(sizeBytes)}) must be between 1 byte and ${RELEASE_CONFIG.maxApkSizeBytes} bytes (300 MiB).`,
    };
  }

  if (!isValidIsoTimestamp(publishedAt)) {
    return { valid: false, reason: `Invalid ISO-8601 publishedAt timestamp in ${channel} channel.` };
  }

  if (typeof releaseNotes !== 'string') {
    return { valid: false, reason: `releaseNotes must be a string in ${channel} channel.` };
  }

  const sanitizedNotes = sanitizeReleaseNotes(releaseNotes);

  return {
    valid: true,
    release: {
      channel,
      channelLabel: channel === 'stable' ? 'Stable Release' : 'Beta / Early Access',
      isPrerelease: channel === 'beta',
      version: cleanVersion,
      versionTag: `v${cleanVersion}`,
      versionCode,
      forceUpdate,
      minSupportedVersionCode: minSupportedVersionCode ?? null,
      apkUrl: urlCheck.url,
      fileName: urlCheck.fileName,
      tag: urlCheck.tag,
      releasePageUrl: urlCheck.releasePageUrl,
      sha256: sha256.trim().toLowerCase(),
      sizeBytes,
      formattedSize: formatBytes(sizeBytes),
      publishedAt,
      formattedDate: formatReleaseDate(publishedAt),
      releaseNotes: sanitizedNotes || `OmiiPulse ${cleanVersion} (build ${versionCode})`,
      assetVerification: { status: 'pending', digestVerified: false, reason: null },
    },
  };
}

/**
 * Validates a full manifest document (schemaVersion 1).
 *
 * @param {unknown} payload
 * @param {'stable' | 'beta'} expectedChannel
 * @returns {{ valid: true, release: object, publishedAt: string } | { valid: false, reason: string }}
 */
export function validateManifestPayload(payload, expectedChannel) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, reason: 'Manifest payload is not a JSON object.' };
  }

  if (payload.schemaVersion !== 1) {
    return { valid: false, reason: `Unsupported manifest schemaVersion: ${String(payload.schemaVersion)}.` };
  }

  if (!isValidIsoTimestamp(payload.publishedAt)) {
    return { valid: false, reason: 'Manifest top-level publishedAt timestamp is invalid.' };
  }

  if (!payload.channels || typeof payload.channels !== 'object' || Array.isArray(payload.channels)) {
    return { valid: false, reason: 'Manifest channels object is missing.' };
  }

  const channelResult = validateChannelEntry(payload.channels[expectedChannel], expectedChannel);
  if (!channelResult.valid) {
    return channelResult;
  }

  return {
    valid: true,
    publishedAt: payload.publishedAt,
    release: channelResult.release,
  };
}

/**
 * Reads a fetch Response body with strict byte-size enforcement while the
 * caller's AbortController timeout remains active end-to-end.
 */
async function readBoundedText(res, maxBytes, controller) {
  const contentLengthHeader = res.headers?.get?.('content-length');
  if (contentLengthHeader) {
    const declared = Number(contentLengthHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      controller.abort();
      throw Object.assign(new Error(`Response payload exceeds ${maxBytes} bytes limit.`), { code: 'PAYLOAD_TOO_LARGE' });
    }
  }

  if (res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let totalBytes = 0;
    let text = '';
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          controller.abort();
          try { await reader.cancel(); } catch { /* ignore */ }
          throw Object.assign(new Error(`Response payload exceeds ${maxBytes} bytes limit.`), { code: 'PAYLOAD_TOO_LARGE' });
        }
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
      return text;
    } finally {
      reader.releaseLock();
    }
  }

  const text = await res.text();
  const byteLen = new TextEncoder().encode(text).byteLength;
  if (byteLen > maxBytes) {
    throw Object.assign(new Error(`Response payload exceeds ${maxBytes} bytes limit.`), { code: 'PAYLOAD_TOO_LARGE' });
  }
  return text;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Performs an end-to-end bounded, deduplicated, payload-limited,
 * conditional-request-capable JSON fetch with safe retry/backoff.
 */
async function fetchJsonWithResilience(url, options = {}) {
  const {
    fetchImpl = globalThis.fetch,
    timeoutMs = RELEASE_CONFIG.defaultTimeoutMs,
    maxRetries = RELEASE_CONFIG.maxRetries,
    cacheTtlMs = RELEASE_CONFIG.defaultCacheTtlMs,
    maxPayloadBytes = RELEASE_CONFIG.maxManifestPayloadBytes,
    bypassCache = false,
  } = options;

  if (typeof fetchImpl !== 'function') {
    return { status: 'upstream_error', httpStatus: 0, error: 'Fetch API unavailable in runtime.' };
  }

  const now = Date.now();
  const cached = responseCache.get(url);
  if (!bypassCache && cached && now - cached.fetchedAt < cacheTtlMs) {
    return { ...cached.result, cached: true };
  }

  if (inFlightRequests.has(url)) {
    return inFlightRequests.get(url);
  }

  const task = (async () => {
    let lastError = 'Unknown network error';
    for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const headers = {
          Accept: 'application/json',
          'User-Agent': 'OmiiPulse-Web/2.0 (+https://omiipulse.netlify.app)',
        };
        if (cached?.etag && !bypassCache) {
          headers['If-None-Match'] = cached.etag;
        }

        const res = await fetchImpl(url, { headers, signal: controller.signal });

        if (res.status === 304 && cached) {
          const refreshed = { ...cached.result, cached: true };
          responseCache.set(url, { fetchedAt: Date.now(), etag: cached.etag, result: cached.result });
          return refreshed;
        }

        if (res.status === 404 || res.status === 410) {
          const result = { status: 'not_published', httpStatus: res.status };
          responseCache.set(url, { fetchedAt: Date.now(), etag: res.headers?.get?.('etag') || null, result });
          return result;
        }

        const rateRemaining = res.headers?.get?.('x-ratelimit-remaining');
        if (res.status === 429 || (res.status === 403 && rateRemaining === '0')) {
          const retryAfter = res.headers?.get?.('retry-after') || null;
          return { status: 'rate_limited', httpStatus: res.status, retryAfter };
        }

        if (!res.ok) {
          lastError = `HTTP ${res.status}`;
          if (res.status >= 500 && attempt < maxRetries) {
            clearTimeout(timer);
            await sleep(200 * 2 ** attempt + Math.floor(Math.random() * 80));
            continue;
          }
          return { status: 'upstream_error', httpStatus: res.status, error: lastError };
        }

        // Keep timer active through full body read to catch slow response bodies
        let rawText;
        try {
          rawText = await readBoundedText(res, maxPayloadBytes, controller);
        } catch (readErr) {
          if (readErr?.code === 'PAYLOAD_TOO_LARGE') {
            return { status: 'invalid_manifest', httpStatus: res.status, error: readErr.message };
          }
          throw readErr;
        }

        let data;
        try {
          data = JSON.parse(rawText);
        } catch {
          return { status: 'invalid_manifest', httpStatus: res.status, error: 'Response body is not valid JSON.' };
        }

        const etag = res.headers?.get?.('etag') || null;
        const result = { status: 'ok', httpStatus: res.status, data };
        responseCache.set(url, { fetchedAt: Date.now(), etag, result });
        return result;
      } catch (err) {
        lastError = err?.name === 'AbortError'
          ? `Request timed out after ${timeoutMs}ms`
          : (err?.message || 'Network failure');
        if (attempt < maxRetries) {
          clearTimeout(timer);
          await sleep(200 * 2 ** attempt + Math.floor(Math.random() * 80));
          continue;
        }
      } finally {
        clearTimeout(timer);
      }
    }
    return { status: 'upstream_error', httpStatus: 0, error: lastError };
  })();

  inFlightRequests.set(url, task);
  try {
    return await task;
  } finally {
    inFlightRequests.delete(url);
  }
}

/**
 * Cross-checks an active validated channel manifest against an actual GitHub
 * release object. Returns `{ ok: true, release }` or `{ ok: false, reason }`.
 */
export function verifyManifestAgainstReleaseObject(channelRelease, ghRelease) {
  if (!ghRelease || typeof ghRelease !== 'object') {
    return { ok: false, reason: `Published GitHub release "${channelRelease.tag}" was not found.` };
  }
  if (ghRelease.draft === true) {
    return { ok: false, reason: `GitHub release "${channelRelease.tag}" is a draft and cannot be served.` };
  }
  if (channelRelease.channel === 'stable' && ghRelease.prerelease === true) {
    return { ok: false, reason: `GitHub release "${channelRelease.tag}" is marked prerelease and cannot be promoted as Stable.` };
  }

  const assets = Array.isArray(ghRelease.assets) ? ghRelease.assets : [];
  const asset = assets.find((a) => (
    a && typeof a === 'object'
    && a.name === channelRelease.fileName
    && a.browser_download_url === channelRelease.apkUrl
  ));

  if (!asset) {
    return {
      ok: false,
      reason: `Expected APK asset "${channelRelease.fileName}" is missing from release "${channelRelease.tag}".`,
    };
  }
  if (typeof asset.state === 'string' && asset.state !== 'uploaded') {
    return {
      ok: false,
      reason: `APK asset "${channelRelease.fileName}" is not in uploaded state (state: ${asset.state}).`,
    };
  }
  if (Number.isInteger(asset.size) && asset.size !== channelRelease.sizeBytes) {
    return {
      ok: false,
      reason: `APK size mismatch for "${channelRelease.fileName}" (manifest: ${channelRelease.sizeBytes}, release: ${asset.size}).`,
    };
  }

  let digestVerified = false;
  if (typeof asset.digest === 'string' && asset.digest.startsWith('sha256:')) {
    const assetSha = asset.digest.slice('sha256:'.length).trim().toLowerCase();
    if (!SHA256_RE.test(assetSha) || assetSha !== channelRelease.sha256) {
      return {
        ok: false,
        reason: `SHA-256 digest mismatch for "${channelRelease.fileName}" between manifest and GitHub release asset.`,
      };
    }
    digestVerified = true;
  }

  return {
    ok: true,
    assetVerification: {
      status: 'verified',
      releaseId: ghRelease.id ?? null,
      digestVerified,
      reason: null,
    },
  };
}

/**
 * Fetches and validates a single channel manifest.
 * @param {'stable' | 'beta'} channel
 * @param {object} [options]
 */
export async function fetchChannelManifest(channel, options = {}) {
  const url = channel === 'stable' ? RELEASE_CONFIG.stableManifestUrl : RELEASE_CONFIG.betaManifestUrl;
  const response = await fetchJsonWithResilience(url, {
    ...options,
    maxPayloadBytes: RELEASE_CONFIG.maxManifestPayloadBytes,
  });

  if (response.status !== 'ok') {
    return {
      channel,
      status: response.status,
      httpStatus: response.httpStatus || 0,
      retryAfter: response.retryAfter || null,
      error: response.error || null,
      release: null,
    };
  }

  const validation = validateManifestPayload(response.data, channel);
  if (!validation.valid) {
    return {
      channel,
      status: 'invalid_manifest',
      httpStatus: response.httpStatus,
      error: validation.reason,
      release: null,
    };
  }

  return {
    channel,
    status: 'available',
    httpStatus: response.httpStatus,
    cached: Boolean(response.cached),
    release: validation.release,
  };
}

/**
 * Normalizes supplementary GitHub Releases API items into verified history entries.
 * Draft releases, incomplete uploads, invalid URLs, or oversized APKs (> 300 MiB)
 * are excluded.
 *
 * @param {unknown} rawReleases
 * @param {{ stableTag?: string, betaTag?: string }} [activeTags]
 */
export function normalizeReleaseHistory(rawReleases, activeTags = {}) {
  if (!Array.isArray(rawReleases)) return [];

  const entries = [];
  for (const item of rawReleases) {
    if (!item || typeof item !== 'object' || item.draft === true) continue;
    const assets = Array.isArray(item.assets) ? item.assets : [];
    const apkAsset = assets.find((asset) => {
      if (!asset || typeof asset !== 'object') return false;
      if (typeof asset.state === 'string' && asset.state !== 'uploaded') return false;
      const urlCheck = validateApkUrl(asset.browser_download_url, { enforceConsistency: false });
      return urlCheck.valid
        && asset.name === urlCheck.fileName
        && Number.isInteger(asset.size)
        && asset.size > 0
        && asset.size <= RELEASE_CONFIG.maxApkSizeBytes;
    });

    if (!apkAsset) continue;
    const urlCheck = validateApkUrl(apkAsset.browser_download_url, { enforceConsistency: false });
    if (!urlCheck.valid) continue;

    const tag = typeof item.tag_name === 'string' && SAFE_TAG_RE.test(item.tag_name) ? item.tag_name : urlCheck.tag;
    const publishedAt = isValidIsoTimestamp(item.published_at)
      ? item.published_at
      : (isValidIsoTimestamp(item.created_at) ? item.created_at : '');
    const isCurrentStable = Boolean(activeTags.stableTag && tag === activeTags.stableTag);
    const isCurrentBeta = Boolean(activeTags.betaTag && tag === activeTags.betaTag);

    entries.push({
      id: item.id ?? tag,
      tag,
      name: sanitizeReleaseNotes(item.name || tag),
      prerelease: Boolean(item.prerelease),
      channelLabel: item.prerelease ? 'Beta / Pre-release' : 'Stable',
      isCurrentStable,
      isCurrentBeta,
      isHistorical: !isCurrentStable && !isCurrentBeta,
      apkUrl: urlCheck.url,
      fileName: apkAsset.name,
      sizeBytes: apkAsset.size,
      formattedSize: formatBytes(apkAsset.size),
      publishedAt,
      formattedDate: publishedAt ? formatReleaseDate(publishedAt) : 'Unknown date',
      releasePageUrl: urlCheck.releasePageUrl,
      notes: sanitizeReleaseNotes(item.body || ''),
    });
  }

  return entries;
}

/**
 * Cross-checks a channel result against the fetched releases list (or targeted
 * tag lookup when the tag isn't on the first page of releases).
 */
async function crossCheckChannel(channelRes, historyRes, options) {
  if (channelRes.status !== 'available' || !channelRes.release) return channelRes;
  const rel = channelRes.release;

  if (historyRes.status !== 'ok' || !Array.isArray(historyRes.data)) {
    // Transient GitHub API failure (rate limit / network error): keep manifest
    // usable but clearly mark verification as unverified_transient.
    return {
      ...channelRes,
      release: {
        ...rel,
        assetVerification: {
          status: 'unverified_transient',
          digestVerified: false,
          reason: `GitHub Releases API check skipped (${historyRes.status}).`,
        },
      },
    };
  }

  let ghRelease = historyRes.data.find((item) => item && item.tag_name === rel.tag);
  if (!ghRelease) {
    // Targeted tag lookup avoids false negatives when release history exceeds page size
    const tagRes = await fetchJsonWithResilience(
      `${RELEASE_CONFIG.releaseByTagApiBase}${encodeURIComponent(rel.tag)}`,
      { ...options, maxPayloadBytes: RELEASE_CONFIG.maxManifestPayloadBytes }
    );
    if (tagRes.status === 'ok') {
      ghRelease = tagRes.data;
    } else if (tagRes.status !== 'not_published') {
      return {
        ...channelRes,
        release: {
          ...rel,
          assetVerification: {
            status: 'unverified_transient',
            digestVerified: false,
            reason: `Tag lookup unavailable (${tagRes.status}).`,
          },
        },
      };
    }
  }

  const check = verifyManifestAgainstReleaseObject(rel, ghRelease);
  if (!check.ok) {
    return {
      channel: channelRes.channel,
      status: 'invalid_manifest',
      httpStatus: channelRes.httpStatus,
      error: check.reason,
      release: null,
    };
  }

  return {
    ...channelRes,
    release: {
      ...rel,
      assetVerification: check.assetVerification,
    },
  };
}

/**
 * Fetches complete release snapshot across stable manifest, beta manifest,
 * and published GitHub Releases (cross-checking active manifests against
 * actual release assets).
 *
 * Prioritizes an activated validated stable channel over beta. Never promotes
 * draft, invalid, mismatched, or unactivated releases to the primary download.
 *
 * @param {object} [options]
 */
export async function getReleaseSnapshot(options = {}) {
  const [rawStableRes, rawBetaRes, historyRes] = await Promise.all([
    fetchChannelManifest('stable', options),
    fetchChannelManifest('beta', options),
    fetchJsonWithResilience(RELEASE_CONFIG.releasesApiUrl, {
      ...options,
      maxPayloadBytes: RELEASE_CONFIG.maxReleasesApiPayloadBytes,
    }),
  ]);

  const [stableRes, betaRes] = await Promise.all([
    crossCheckChannel(rawStableRes, historyRes, options),
    crossCheckChannel(rawBetaRes, historyRes, options),
  ]);

  const stable = stableRes.status === 'available' ? stableRes.release : null;
  const beta = betaRes.status === 'available' ? betaRes.release : null;

  let primaryChannel = null;
  let primary = null;
  if (stable) {
    primaryChannel = 'stable';
    primary = stable;
  } else if (beta) {
    primaryChannel = 'beta';
    primary = beta;
  }

  const history = historyRes.status === 'ok'
    ? normalizeReleaseHistory(historyRes.data, {
      stableTag: stable?.tag,
      betaTag: beta?.tag,
    })
    : [];

  let availabilityState = 'unavailable';
  if (primary) {
    availabilityState = 'available';
  } else if (stableRes.status === 'invalid_manifest' || betaRes.status === 'invalid_manifest') {
    availabilityState = 'invalid_manifest';
  } else if (stableRes.status === 'not_published' && betaRes.status === 'not_published') {
    availabilityState = 'not_published';
  } else if (stableRes.status === 'rate_limited' || betaRes.status === 'rate_limited') {
    availabilityState = 'rate_limited';
  } else if (stableRes.status === 'upstream_error' || betaRes.status === 'upstream_error') {
    availabilityState = 'upstream_error';
  }

  return {
    schemaVersion: 1,
    fetchedAt: new Date().toISOString(),
    source: 'live',
    availabilityState,
    primaryChannel,
    primary,
    channels: {
      stable: {
        status: stableRes.status,
        error: stableRes.error || null,
        release: stable,
      },
      beta: {
        status: betaRes.status,
        error: betaRes.error || null,
        release: beta,
      },
    },
    historyStatus: historyRes.status,
    history,
  };
}
