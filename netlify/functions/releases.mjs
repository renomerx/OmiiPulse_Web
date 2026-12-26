import { getReleaseSnapshot } from '../../src/lib/release-service.mjs';

/**
 * Same-origin cached Netlify Function for OmiiPulse release metadata.
 * Preserves strict CSP (connect-src 'self') and never exposes tokens or
 * proxies the APK binary.
 */
export default async (request) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Allow: 'GET, HEAD',
      },
    });
  }

  const url = new URL(request.url);
  const bypassCache = url.searchParams.get('refresh') === '1';

  const snapshot = await getReleaseSnapshot({ bypassCache });
  const isHealthy = snapshot.availabilityState === 'available' || snapshot.availabilityState === 'not_published';
  const status = snapshot.availabilityState === 'rate_limited'
    ? 429
    : (isHealthy ? 200 : 503);

  const cacheControl = isHealthy
    ? 'public, max-age=60, s-maxage=120, stale-while-revalidate=300'
    : 'no-store, max-age=0';

  return new Response(JSON.stringify(snapshot), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    },
  });
};
