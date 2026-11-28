#!/usr/bin/env node
/**
 * Runs the API locally on http://127.0.0.1:3000 with the same handlers Vercel uses.
 * Reads MONGO_URI from the repo's git-ignored .env.   npm run api
 */
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const env = join(new URL('..', import.meta.url).pathname, '.env');
if (existsSync(env)) {
  for (const line of readFileSync(env, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

const portfolio = (await import('./api/portfolio.mjs')).default;
const post = (await import('./api/posts/[id].mjs')).default;
const PORT = Number(process.env.PORT ?? 3000);

createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  if (path === '/api/portfolio') return portfolio(req, res);
  const m = path.match(/^\/api\/posts\/([^/]+)$/);
  if (m) return post(Object.assign(req, { query: { id: m[1] } }), res);
  res.statusCode = 404;
  res.end('Not found');
}).listen(PORT, '127.0.0.1', () => console.log(`API on http://127.0.0.1:${PORT}/api/portfolio`));
