import { createHash } from 'node:crypto';
import { getReleaseSnapshot } from '../../src/lib/release-service.mjs';

const FUNCTION_TIMEOUT_MS = 8000;

/**
 * Same-origin cached Netlify Function for OmiiPulse release metadata.
 *
 * Security & caching properties:
 * - Preserves strict CSP (connect-src 'self') and never exposes tokens.
 * - Never proxies or buffers the APK binary.
 * - No unrestricted cache bypass query parameter (protects upstream rate limits).
 * - Proper GET and HEAD semantics with ETag / If-None-Match 304 support.
 * - Bounded end-to-end deadline timeout.
 */
export default async (request, contextOrOptions = {}) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store, max-age=0',
        Allow: 'GET, HEAD',
      },
    });
  }

  const getSnapshot = typeof contextOrOptions?.getSnapshotImpl === 'function'
    ? contextOrOptions.getSnapshotImpl
    : getReleaseSnapshot;

  let snapshot;
  let timeoutId;
  try {
    snapshot = await Promise.race([
      getSnapshot({ bypassCache: false }),
      new Promise((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(Object.assign(new Error('Release metadata request timed out.'), { code: 'FUNCTION_TIMEOUT' }));
        }, FUNCTION_TIMEOUT_MS);
      }),
    ]);
  } catch {
    snapshot = {
      schemaVersion: 1,
      fetchedAt: new Date().toISOString(),
      source: 'live',
      availabilityState: 'upstream_error',
      primaryChannel: null,
      primary: null,
      channels: {
        stable: { status: 'upstream_error', error: 'Timed out checking release manifests.', release: null },
        beta: { status: 'upstream_error', error: 'Timed out checking release manifests.', release: null },
      },
      historyStatus: 'upstream_error',
      history: [],
    };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }

  const isHealthy = snapshot.availabilityState === 'available' || snapshot.availabilityState === 'not_published';
  const status = snapshot.availabilityState === 'rate_limited'
    ? 429
    : (isHealthy ? 200 : 503);

  const body = JSON.stringify(snapshot);
  const etag = `"${createHash('sha256').update(body).digest('hex').slice(0, 32)}"`;

  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    ETag: etag,
    'Cache-Control': isHealthy
      ? 'public, max-age=60, s-maxage=120, stale-while-revalidate=300'
      : 'no-store, max-age=0',
  };

  if (status === 429) {
    headers['Retry-After'] = '60';
  }

  const ifNoneMatch = request.headers.get('if-none-match');
  if (isHealthy && ifNoneMatch && ifNoneMatch.split(',').map((s) => s.trim()).includes(etag)) {
    return new Response(null, { status: 304, headers });
  }

  if (request.method === 'HEAD') {
    return new Response(null, { status, headers });
  }

  return new Response(body, { status, headers });
};
