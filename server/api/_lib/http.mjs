/** Shared response helpers: CORS for the site's origins, short CDN caching, safe errors. */

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? 'https://yousef-mohamed-swe.vercel.app,https://0xyousef.github.io,http://localhost:4200,http://127.0.0.1:4200')
  .split(',')
  .map((o) => o.trim().toLowerCase());

export function send(req, res, status, body) {
  const origin = String(req.headers.origin ?? '').toLowerCase();
  if (ALLOWED_ORIGINS.includes(origin)) res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  // Edge cache for a minute, then serve stale while refreshing: Atlas edits show up within ~1 min.
  if (status === 200) res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600');
  else res.setHeader('Cache-Control', 'no-store');
  res.statusCode = status;
  res.end(JSON.stringify(body));
}

/** Wraps a GET-only handler: rejects other methods and hides internal errors (they can echo the URI). */
export function handler(fn) {
  return async (req, res) => {
    if (req.method === 'OPTIONS') return send(req, res, 204, null);
    if (req.method !== 'GET') return send(req, res, 405, { error: 'Method not allowed' });
    try {
      await fn(req, res);
    } catch (err) {
      console.error(String(err?.message ?? err).replace(/mongodb(\+srv)?:\/\/[^\s@]+@/g, 'mongodb$1://<credentials>@'));
      send(req, res, 500, { error: 'Could not load data' });
    }
  };
}
