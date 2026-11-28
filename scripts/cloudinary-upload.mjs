#!/usr/bin/env node
/**
 * Uploads the site's raster images to Cloudinary so the site can serve them from its CDN.
 *
 *   npm run cloudinary:upload            upload (or re-upload) everything
 *   npm run cloudinary:upload -- --dry-run   list what would be uploaded, no credentials needed
 *
 * Credentials are read from the environment, or from a git-ignored `.env` file in the repo root:
 *   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
 * (copy it from Cloudinary Console > Settings > API Keys). They are never written anywhere.
 *
 * Files in src/assets/images and src/assets/icons become public IDs like
 * `portfolio/images/profile-headshot`, which is what src/app/utils/read-assets.util.ts requests.
 * SVGs are skipped: the site keeps serving those locally.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const FOLDER = 'portfolio'; // must match environment.cloudinary.folder
const DIRS = ['images', 'icons'];
const RASTER = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif']);
const CONCURRENCY = 4;
const dryRun = process.argv.includes('--dry-run');

function loadDotEnv() {
  const file = join(ROOT, '.env');
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

function credentials() {
  loadDotEnv();
  const url = process.env.CLOUDINARY_URL;
  if (url) {
    const m = url.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
    if (!m) throw new Error('CLOUDINARY_URL must look like cloudinary://<api_key>:<api_secret>@<cloud_name>');
    return { apiKey: m[1], apiSecret: m[2], cloudName: m[3] };
  }
  const { CLOUDINARY_CLOUD_NAME: cloudName, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: apiSecret } =
    process.env;
  if (cloudName && apiKey && apiSecret) return { cloudName, apiKey, apiSecret };
  throw new Error(
    'No Cloudinary credentials found. Set CLOUDINARY_URL (or CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, ' +
      'CLOUDINARY_API_SECRET) in your shell or in a .env file in the repo root.',
  );
}

function collectFiles() {
  const files = [];
  for (const dir of DIRS) {
    const abs = join(ROOT, 'src/assets', dir);
    for (const name of readdirSync(abs).sort()) {
      if (!RASTER.has(extname(name).toLowerCase())) continue;
      files.push({ path: join(abs, name), publicId: `${FOLDER}/${dir}/${basename(name, extname(name))}` });
    }
  }
  return files;
}

/** Signed upload: SHA-1 of the sorted params plus the secret (Cloudinary's documented scheme). */
async function upload({ cloudName, apiKey, apiSecret }, file) {
  const params = { invalidate: 'true', overwrite: 'true', public_id: file.publicId, timestamp: String(Math.floor(Date.now() / 1000)) };
  const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&');
  const signature = createHash('sha1').update(toSign + apiSecret).digest('hex');

  const form = new FormData();
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append('api_key', apiKey);
  form.append('signature', signature);
  form.append('file', new Blob([readFileSync(file.path)]), basename(file.path));

  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: form });
    const body = await res.json().catch(() => ({}));
    if (res.ok) return body;
    if (res.status >= 500 && attempt < 3) continue;
    throw new Error(body?.error?.message ?? `HTTP ${res.status}`);
  }
}

async function main() {
  const files = collectFiles();
  if (dryRun) {
    console.log(`Would upload ${files.length} files:`);
    for (const f of files) console.log(`  ${f.publicId}`);
    return;
  }

  const creds = credentials();
  console.log(`Uploading ${files.length} files to cloud "${creds.cloudName}"...`);
  let ok = 0;
  const failures = [];
  const links = [];
  const queue = [...files];
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      for (let file; (file = queue.shift()); ) {
        try {
          const r = await upload(creds, file);
          ok++;
          links.push({ file: file.path.slice(ROOT.length), publicId: file.publicId, url: r.secure_url });
          console.log(`  ok    ${file.publicId}  (${r.format}, ${r.width}x${r.height}, ${Math.round(r.bytes / 1024)} KB)`);
        } catch (err) {
          failures.push(file.publicId);
          console.log(`  FAIL  ${file.publicId}: ${err.message}`);
        }
      }
    }),
  );

  // Public delivery links (no secrets), handy for reuse elsewhere.
  links.sort((a, b) => a.publicId.localeCompare(b.publicId));
  writeFileSync(join(ROOT, 'scripts/cloudinary-links.json'), JSON.stringify(links, null, 2) + '\n');
  console.log(`\nDone: ${ok} uploaded, ${failures.length} failed. Links saved to scripts/cloudinary-links.json`);
  if (failures.length) process.exitCode = 1;
  else console.log(`Next: set cloudName: '${creds.cloudName}' in src/environments/environment.ts`);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exit(1);
});
