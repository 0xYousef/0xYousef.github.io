#!/usr/bin/env node
/**
 * Pulls portfolio data from MongoDB Atlas into src/assets/db/*.json, which the site is built from.
 * The site itself never talks to the database, so no credentials reach the browser.
 *
 *   npm run data:sync -- --list     read-only: show databases, collections and document counts
 *   npm run data:sync -- --dry-run  fetch and show what would change, write nothing
 *   npm run data:sync               fetch and write the JSON files
 *
 * The connection string comes from the environment or the git-ignored `.env`:
 *   MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/   (MONGODB_URI also works)
 * Use a read-only database user. This script only ever reads from the database.
 *
 * Which collection feeds which file is set in SOURCES below.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MongoClient, ObjectId } from 'mongodb';

const ROOT = new URL('..', import.meta.url).pathname;

/**
 * collection -> JSON file. `sort` keeps output stable; `strip` removes Mongo-only fields.
 */
const DATABASE = process.env.MONGO_DB ?? 'Portfolio';
const SOURCES = [
  // Add more here once their fields match the site's JSON (see `--list`).
  // Never sync `users`: it holds credentials and would be published with the site.
  // `assetFields` hold references to the `assets` collection; they are replaced by that asset's Cloudinary link.
  { collection: 'experiences', file: 'experiences.json', sort: { 'duration.start': -1 }, assetFields: ['image'] },
];

const args = new Set(process.argv.slice(2));

function loadDotEnv() {
  const file = join(ROOT, '.env');
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

function connectionString() {
  loadDotEnv();
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error('Set MONGO_URI (or MONGODB_URI) in your shell or in .env');
  return uri;
}

/** Host only, never credentials. */
function safeHost(uri) {
  try {
    return new URL(uri.replace(/^mongodb(\+srv)?:/, 'http:')).host;
  } catch {
    return '(unparsed host)';
  }
}

async function list(client) {
  const admin = client.db().admin();
  const { databases } = await admin.listDatabases({ nameOnly: true });
  for (const { name } of databases) {
    if (['admin', 'local', 'config'].includes(name)) continue;
    const db = client.db(name);
    const collections = await db.listCollections({}, { nameOnly: true }).toArray();
    console.log(`\n${name}`);
    for (const { name: c } of collections.sort((a, b) => a.name.localeCompare(b.name))) {
      const count = await db.collection(c).estimatedDocumentCount();
      const sample = await db.collection(c).findOne({}, { projection: { _id: 0 } });
      console.log(`  ${c.padEnd(24)} ${String(count).padStart(4)} docs   fields: ${sample ? Object.keys(sample).join(', ') : '-'}`);
    }
  }
}

async function sync(client, dryRun) {
  if (!DATABASE || SOURCES.length === 0) {
    throw new Error('No collections mapped yet. Run with --list, then fill in DATABASE and SOURCES.');
  }
  const db = client.db(DATABASE);
  let changed = 0;
  const assetLinks = await loadAssetLinks(db);
  for (const { collection, file, sort = {}, strip = ['_id', '__v'], assetFields = [] } of SOURCES) {
    const docs = await db.collection(collection).find({}, { sort }).toArray();
    const clean = docs.map((d) => {
      const copy = { ...d };
      for (const key of strip) delete copy[key];
      for (const field of assetFields) {
        const ref = copy[field] == null ? '' : String(copy[field]);
        if (assetLinks.has(ref)) copy[field] = assetLinks.get(ref);
        else if (ObjectId.isValid(ref) && ref.length === 24) console.warn(`  warning: ${collection}.${field} -> asset ${ref} not found`);
      }
      return copy;
    });
    const path = join(ROOT, 'src/assets/db', file);
    const next = JSON.stringify(clean, null, 2) + '\n';
    const prev = existsSync(path) ? readFileSync(path, 'utf8') : '';
    const same = prev === next;
    console.log(`  ${same ? 'same   ' : dryRun ? 'differs' : 'updated'}  ${collection} -> ${file} (${clean.length} docs)`);
    if (!same) {
      changed++;
      if (!dryRun) writeFileSync(path, next);
    }
  }
  console.log(dryRun ? `\nDry run: ${changed} file(s) would change.` : `\nDone: ${changed} file(s) updated.`);
}

/** asset _id -> link, from the `assets` collection (title, link). */
async function loadAssetLinks(db) {
  const map = new Map();
  for (const a of await db.collection('assets').find({}, { projection: { link: 1 } }).toArray()) {
    if (a.link) map.set(String(a._id), a.link);
  }
  return map;
}

async function main() {
  const uri = connectionString();
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000, appName: 'portfolio-sync' });
  console.log(`Connecting to ${safeHost(uri)} ...`);
  await client.connect();
  try {
    if (args.has('--list')) await list(client);
    else await sync(client, args.has('--dry-run'));
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  // Driver errors can echo the URI; never print credentials.
  const message = String(err?.message ?? err).replace(/mongodb(\+srv)?:\/\/[^\s@]+@/g, 'mongodb$1://<credentials>@');
  console.error(`Error: ${message}`);
  process.exit(1);
});
