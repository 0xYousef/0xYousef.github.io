#!/usr/bin/env node
/**
 * Deletes ALL blog posts from MongoDB (`meta-posts` and `posts`), after saving a full backup.
 *
 *   node scripts/delete-all-posts.mjs           dry run: back up and show what would be deleted
 *   node scripts/delete-all-posts.mjs --delete  back up, then delete
 *
 * The backup goes to scripts/backup-posts-<time>.json (git-ignored). Needs a user with write
 * access: MONGO_WRITE_URI in .env (falls back to MONGO_URI). Nothing else is touched.
 * To write new posts afterwards, see docs/writing-posts.md.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MongoClient } from 'mongodb';

const ROOT = new URL('..', import.meta.url).pathname;
const doDelete = process.argv.includes('--delete');
const env = join(ROOT, '.env');
if (existsSync(env)) {
  for (const line of readFileSync(env, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

const client = await new MongoClient(process.env.MONGO_WRITE_URI || process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 }).connect();
try {
  const db = client.db(process.env.MONGO_DB ?? 'Portfolio');
  const backup = {
    'meta-posts': await db.collection('meta-posts').find({}).toArray(),
    posts: await db.collection('posts').find({}).toArray(),
  };
  const file = join(ROOT, `scripts/backup-posts-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  writeFileSync(file, JSON.stringify(backup, null, 2) + '\n');
  console.log(`Backup: ${file.slice(ROOT.length)}  (${backup['meta-posts'].length} meta-posts, ${backup.posts.length} posts)`);
  for (const m of backup['meta-posts']) console.log(`  ${doDelete ? 'delete' : 'would delete'}  ${m.title}`);

  if (!doDelete) {
    console.log('\nDry run. Re-run with --delete to remove them.');
  } else {
    const a = await db.collection('meta-posts').deleteMany({});
    const b = await db.collection('posts').deleteMany({});
    console.log(`\nDeleted ${a.deletedCount} meta-posts and ${b.deletedCount} posts.`);
  }
} catch (err) {
  console.error(`Error: ${String(err?.message ?? err).replace(/mongodb(\+srv)?:\/\/[^\s@]+@/g, 'mongodb$1://<credentials>@')}`);
  process.exitCode = 1;
} finally {
  await client.close();
}
