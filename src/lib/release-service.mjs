/**
 * Centralized OmiiPulse Release Management Service
 *
 * Consumes the same authoritative schemaVersion 1 channel manifests as the
 * OmiiPulse Flutter in-app updater:
 *   - https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/stable.json
 *   - https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/beta.json
 *
 * Supplementary release history is fetched from the public GitHub Releases API
 * for renomerx/omiipulse-releases, never from /releases/latest alone, never from
 * temporary GitHub Actions artifacts, and never from private repositories.
 */

export const RELEASE_CONFIG = Object.freeze({
  repoOwner: 'renomerx',
  repoName: 'omiipulse-releases',
  stableManifestUrl: 'https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/stable.json',
  betaManifestUrl: 'https://raw.githubusercontent.com/renomerx/omiipulse-releases/main/manifests/beta.json',
  releasesApiUrl: 'https://api.github.com/repos/renomerx/omiipulse-releases/releases?per_page=20',
  releasesPageUrl: 'https://github.com/renomerx/omiipulse-releases/releases',
  allowedApkPrefix: 'https://github.com/renomerx/omiipulse-releases/releases/download/',
  maxApkSizeBytes: 300 * 1024 * 1024, // 300 MiB (matches Flutter in-app updater)
  defaultTimeoutMs: 4500,
  defaultCacheTtlMs: 60 * 1000, // 60s in-memory cache
  maxRetries: 2,
});

const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const SHA256_RE = /^[a-fA-F0-9]{64}$/;
const SAFE_APK_FILENAME_RE = /^[A-Za-z0-9._-]+\.apk$/;

const inFlightRequests = new Map();
const responseCache = new Map();

/**
 * Clears in-memory cache and in-flight map (useful for deterministic tests).
 */
export function resetReleaseServiceCache() {
  inFlightRequests.clear();
  responseCache.clear();
}

/**
 * Formats byte count into human-readable MiB string.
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
 * Formats an ISO-8601 timestamp into a clean UTC/IST-friendly date string.
 * @param {string} isoString
 * @returns {string}
 */
export function formatReleaseDate(isoString) {
  const ts = Date.parse(isoString);
  if (Number.isNaN(ts)) return 'Unknown date';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(ts));
}

/**
 * Strips any HTML tags, dangerous schemes, and control characters from release notes.
 * @param {unknown} raw
 * @returns {string}
 */
export function sanitizeReleaseNotes(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, '')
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
 * Validates that an APK download URL strictly points to the authorized
 * renomerx/omiipulse-releases GitHub Releases download path and matches
 * expected tag and filename consistency.
 *
 * @param {unknown} rawUrl
 * @param {{ version?: string, enforceConsistency?: boolean }} [opts]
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

  if (parsed.protocol !== 'https:' || parsed.hostname !== 'github.com') {
    return { valid: false, reason: 'APK URL must use HTTPS on github.com.' };
  }
  if (parsed.search || parsed.hash) {
    return { valid: false, reason: 'APK URL must not include unexpected query parameters or fragments.' };
  }

  const relative = rawUrl.slice(RELEASE_CONFIG.allowedApkPrefix.length);
  const parts = relative.split('/');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return { valid: false, reason: 'APK URL must follow /releases/download/<tag>/<filename>.apk.' };
  }

  const [tag, fileName] = parts;
  if (!SAFE_APK_FILENAME_RE.test(fileName)) {
    return { valid: false, reason: 'APK filename contains invalid characters or does not end with .apk.' };
  }

  if (opts.enforceConsistency !== false && opts.version) {
    const baseVersion = opts.version.split('+')[0].split('-')[0];
    if (!tag.includes(baseVersion)) {
      return { valid: false, reason: `Release tag "${tag}" does not match declared version "${opts.version}".` };
    }
    if (!fileName.includes(baseVersion)) {
      return { valid: false, reason: `APK filename "${fileName}" does not match declared version "${opts.version}".` };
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

  const urlCheck = validateApkUrl(apkUrl, { version: cleanVersion, enforceConsistency: true });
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

  if (typeof publishedAt !== 'string' || Number.isNaN(Date.parse(publishedAt))) {
    return { valid: false, reason: `Invalid publishedAt timestamp in ${channel} channel.` };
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

  if (typeof payload.publishedAt !== 'string' || Number.isNaN(Date.parse(payload.publishedAt))) {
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

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Performs a bounded, deduplicated, conditional-request-capable fetch with retries.
 */
async function fetchJsonWithResilience(url, options = {}) {
  const {
    fetchImpl = globalThis.fetch,
    timeoutMs = RELEASE_CONFIG.defaultTimeoutMs,
    maxRetries = RELEASE_CONFIG.maxRetries,
    cacheTtlMs = RELEASE_CONFIG.defaultCacheTtlMs,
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
        if (cached?.etag) {
          headers['If-None-Match'] = cached.etag;
        }

        const res = await fetchImpl(url, { headers, signal: controller.signal });
        clearTimeout(timer);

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
            await sleep(250 * 2 ** attempt + Math.floor(Math.random() * 100));
            continue;
          }
          return { status: 'upstream_error', httpStatus: res.status, error: lastError };
        }

        let data;
        try {
          data = await res.json();
        } catch {
          return { status: 'invalid_manifest', httpStatus: res.status, error: 'Response body is not valid JSON.' };
        }

        const etag = res.headers?.get?.('etag') || null;
        const result = { status: 'ok', httpStatus: res.status, data };
        responseCache.set(url, { fetchedAt: Date.now(), etag, result });
        return result;
      } catch (err) {
        clearTimeout(timer);
        lastError = err?.name === 'AbortError' ? `Request timed out after ${timeoutMs}ms` : (err?.message || 'Network failure');
        if (attempt < maxRetries) {
          await sleep(250 * 2 ** attempt + Math.floor(Math.random() * 100));
          continue;
        }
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
 * Fetches and validates a single channel manifest.
 * @param {'stable' | 'beta'} channel
 * @param {object} [options]
 */
export async function fetchChannelManifest(channel, options = {}) {
  const url = channel === 'stable' ? RELEASE_CONFIG.stableManifestUrl : RELEASE_CONFIG.betaManifestUrl;
  const response = await fetchJsonWithResilience(url, options);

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
 * Draft releases, releases without a valid APK asset under renomerx/omiipulse-releases,
 * or oversized APKs (> 300 MiB) are excluded.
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
      const urlCheck = validateApkUrl(asset.browser_download_url, { enforceConsistency: false });
      return urlCheck.valid && Number.isInteger(asset.size) && asset.size > 0 && asset.size <= RELEASE_CONFIG.maxApkSizeBytes;
    });

    if (!apkAsset) continue;
    const urlCheck = validateApkUrl(apkAsset.browser_download_url, { enforceConsistency: false });
    if (!urlCheck.valid) continue;

    const tag = typeof item.tag_name === 'string' ? item.tag_name : urlCheck.tag;
    const publishedAt = item.published_at || item.created_at || '';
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
      fileName: apkAsset.name || urlCheck.fileName,
      sizeBytes: apkAsset.size,
      formattedSize: formatBytes(apkAsset.size),
      publishedAt,
      formattedDate: formatReleaseDate(publishedAt),
      releasePageUrl: item.html_url || urlCheck.releasePageUrl,
      notes: sanitizeReleaseNotes(item.body || ''),
    });
  }

  return entries;
}

/**
 * Fetches complete release snapshot across stable manifest, beta manifest,
 * and supplementary GitHub Releases history.
 *
 * Prioritizes an activated valid stable channel over beta. Never promotes
 * draft, invalid, or unactivated releases to the primary download experience.
 *
 * @param {object} [options]
 */
export async function getReleaseSnapshot(options = {}) {
  const [stableRes, betaRes, historyRes] = await Promise.all([
    fetchChannelManifest('stable', options),
    fetchChannelManifest('beta', options),
    fetchJsonWithResilience(RELEASE_CONFIG.releasesApiUrl, options),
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
  } else if (stableRes.status === 'rate_limited' || betaRes.status === 'rate_limited') {
    availabilityState = 'rate_limited';
  } else if (stableRes.status === 'upstream_error' || betaRes.status === 'upstream_error') {
    availabilityState = 'upstream_error';
  } else if (stableRes.status === 'not_published' && betaRes.status === 'not_published') {
    availabilityState = 'not_published';
  } else if (stableRes.status === 'invalid_manifest' || betaRes.status === 'invalid_manifest') {
    availabilityState = 'invalid_manifest';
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
