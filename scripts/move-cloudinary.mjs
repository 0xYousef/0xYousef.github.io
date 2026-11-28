#!/usr/bin/env node
/**
 * Moves every image the portfolio uses from the old Cloudinary cloud to the one in CLOUDINARY_URL,
 * then points MongoDB at the new links.
 *
 *   node scripts/move-cloudinary.mjs             dry run: show what would move, change nothing
 *   node scripts/move-cloudinary.mjs --upload    copy the images into the new cloud (Cloudinary fetches
 *                                                each one by URL; keeps the same public ID). Safe to re-run.
 *   node scripts/move-cloudinary.mjs --update-db rewrite the old links in MongoDB (needs MONGO_WRITE_URI)
 *
 * Old -> new links are saved in scripts/cloudinary-moved.json between the two steps.
 * `users` is never read or written.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MongoClient } from 'mongodb';

const ROOT = new URL('..', import.meta.url).pathname;
const MAP_FILE = join(ROOT, 'scripts/cloudinary-moved.json');
const args = new Set(process.argv.slice(2));

const env = join(ROOT, '.env');
if (existsSync(env)) {
  for (const line of readFileSync(env, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

function cloudinary() {
  const m = (process.env.CLOUDINARY_URL ?? '').match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
  if (!m) throw new Error('Set CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name> in .env');
  return { apiKey: m[1], apiSecret: m[2], cloudName: m[3] };
}

const CLOUD_URL = /^https:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/(?:v\d+\/)?(.+)\.([a-z0-9]+)$/i;

/** Signed upload from a remote URL (Cloudinary downloads it itself). Existing IDs are left as they are. */
async function uploadFromUrl({ cloudName, apiKey, apiSecret }, url, publicId) {
  const params = { overwrite: 'false', public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
  const signature = createHash('sha1')
    .update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&') + apiSecret)
    .digest('hex');
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append('api_key', apiKey);
  form.append('signature', signature);
  form.append('file', url);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: form });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error?.message ?? `HTTP ${res.status}`);
  return body.secure_url;
}

/** Every string inside a document, with a function to replace values. */
function rewrite(value, map) {
  if (typeof value === 'string') return map[value] ?? value;
  if (Array.isArray(value)) return value.map((v) => rewrite(v, map));
  if (value && typeof value === 'object' && value.constructor === Object) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, rewrite(v, map)]));
  }
  return value;
}

async function withDb(uri, fn) {
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 15000, appName: 'portfolio-move' }).connect();
  try {
    return await fn(client.db(process.env.MONGO_DB ?? 'Portfolio'));
  } finally {
    await client.close();
  }
}

async function main() {
  const target = cloudinary().cloudName;
  const moved = existsSync(MAP_FILE) ? JSON.parse(readFileSync(MAP_FILE, 'utf8')) : {};

  if (args.has('--update-db')) {
    const uri = process.env.MONGO_WRITE_URI;
    if (!uri) throw new Error('Set MONGO_WRITE_URI (a user with readWrite on Portfolio) in .env');
    if (!Object.keys(moved).length) throw new Error('Nothing moved yet: run with --upload first');
    await withDb(uri, async (db) => {
      let updated = 0;
      for (const { name } of await db.listCollections({}, { nameOnly: true }).toArray()) {
        if (name === 'users') continue;
        for (const doc of await db.collection(name).find({}).toArray()) {
          const { _id, ...rest } = doc;
          const next = rewrite(rest, moved);
          const changed = Object.keys(rest).filter((k) => JSON.stringify(rest[k]) !== JSON.stringify(next[k]));
          if (!changed.length) continue;
          await db.collection(name).updateOne({ _id }, { $set: Object.fromEntries(changed.map((k) => [k, next[k]])) });
          updated++;
        }
      }
      console.log(`Updated ${updated} document(s) in MongoDB.`);
    });
    return;
  }

  const assets = await withDb(process.env.MONGO_URI, (db) => db.collection('assets').find({}).toArray());
  const todo = assets
    .map((a) => ({ title: a.title, url: a.link, m: CLOUD_URL.exec(a.link ?? '') }))
    .filter((a) => a.m && a.m[1] !== target && !moved[a.url]);
  console.log(`${assets.length} assets; ${Object.keys(moved).length} already moved; ${todo.length} to copy into "${target}".`);

  if (!args.has('--upload')) {
    for (const a of todo) console.log(`  would copy  ${a.m[2]}.${a.m[3]}  (${a.title})`);
    console.log('\nDry run. Re-run with --upload, then --update-db.');
    return;
  }

  const creds = cloudinary();
  for (const a of todo) {
    try {
      moved[a.url] = await uploadFromUrl(creds, a.url, a.m[2]);
      writeFileSync(MAP_FILE, JSON.stringify(moved, null, 2) + '\n');
      console.log(`  ok    ${a.m[2]}`);
    } catch (err) {
      console.log(`  FAIL  ${a.m[2]}: ${err.message}`);
      if (/permission|api_key|signature/i.test(err.message)) throw new Error('Stopping: fix the Cloudinary key first.');
    }
  }
  console.log(`\nMoved ${Object.keys(moved).length}/${assets.length}. Next: --update-db`);
}

main().catch((err) => {
  console.error(`Error: ${String(err?.message ?? err).replace(/mongodb(\+srv)?:\/\/[^\s@]+@/g, 'mongodb$1://<credentials>@')}`);
  process.exit(1);
});
