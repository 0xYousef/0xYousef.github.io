/**
 * Reads the portfolio from MongoDB Atlas and shapes it for the site (src/app/models).
 * Read-only: only find() on the collections listed here. `users` is never read.
 */
import { MongoClient, ObjectId } from 'mongodb';

const DATABASE = process.env.MONGO_DB ?? 'Portfolio';

/** Builds a profile URL from an `accounts` username. */
const PROFILE_URL = {
  linkedin: (u) => `https://www.linkedin.com/in/${u.replace(/^\/+|\/+$/g, '')}/`,
  github: (u) => `https://github.com/${u}`,
  medium: (u) => `https://medium.com/@${u.replace(/^@/, '')}`,
};

const isAssetId = (v) => typeof v === 'string' && /^[0-9a-f]{24}$/.test(v);
const day = (iso) => (iso ? String(iso).slice(0, 10) : '');

/** One client per process; serverless platforms reuse it across warm invocations. */
let clientPromise;
export function getDb() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGO_URI is not set');
  clientPromise ??= new MongoClient(uri, { serverSelectionTimeoutMS: 10000, maxPoolSize: 5, appName: 'portfolio-api' })
    .connect()
    .catch((err) => {
      clientPromise = undefined; // retry on the next request
      throw err;
    });
  return clientPromise.then((c) => c.db(DATABASE));
}

/** Removes Mongo-only fields and swaps asset ids for their Cloudinary links. */
function clean(doc, links, assetFields = [], strip = []) {
  const copy = { ...doc };
  for (const key of ['_id', '__v', ...strip]) delete copy[key];
  for (const field of assetFields) {
    const ref = copy[field] == null ? '' : String(copy[field]);
    if (links.has(ref)) copy[field] = links.get(ref);
  }
  // Text fields that hold an asset id by mistake (e.g. a certificate's company) are blanked.
  for (const [k, v] of Object.entries(copy)) if (!assetFields.includes(k) && isAssetId(v)) copy[k] = '';
  return copy;
}

/** Everything the site needs except post bodies, in one round trip. */
export async function loadPortfolio(db) {
  const all = (name, sort = {}) => db.collection(name).find({}, { sort }).toArray();
  const [assets, user, accounts, services, experiences, education, skills, certificates, volunteers, metas, bodies] =
    await Promise.all([
      all('assets', { title: 1 }),
      db.collection('user-info').findOne({}),
      all('accounts'),
      all('services', { order: 1, name: 1 }),
      all('experiences', { 'duration.start': -1 }),
      db.collection('education').findOne({}),
      all('skills', { order: 1, title: 1 }),
      all('certificates'),
      all('volunteers'),
      all('meta-posts', { publishedAt: 1 }),
      // Only the first paragraph of each post, as a fallback description.
      db.collection('posts').find({}, { projection: { post: 1, content: { $elemMatch: { p: { $exists: true } } } } }).toArray(),
    ]);
  const intro = new Map(bodies.map((b) => [String(b.post), b.content?.[0]?.p?.content ?? '']));

  const links = new Map(assets.filter((a) => a.link).map((a) => [String(a._id), a.link]));
  const byTitle = Object.fromEntries(assets.map((a) => [a.title, a.link]));
  const { job, ...personal } = clean(user ?? {}, links, ['image']);

  return {
    personal: { ...personal, title: job ?? personal.title ?? '' },
    accounts: accounts.map(({ name, username, icon }) => ({
      name,
      link: PROFILE_URL[name]?.(username) ?? username,
      icon: links.get(String(icon)) ?? icon,
    })),
    services: services.map((d) => clean(d, links, ['image'])),
    experiences: experiences.map((d) => clean(d, links, ['image'])),
    education: clean(education ?? {}, links, ['image']),
    // Progress percentages are deliberately not published.
    skills: skills.map((d) => clean(d, links, ['icon'], ['progress'])),
    certificates: certificates.map((d) => clean(d, links, ['image'])),
    volunteers: volunteers.map((d) => clean(d, links, ['image'])),
    assets: byTitle,
    posts: metas.map((m) => postMeta(m, links, byTitle, intro.get(String(m._id)) ?? '')),
  };
}

function postMeta(m, links, byTitle, firstParagraph) {
  const id = String(m._id);
  const postType = m.postType ?? (/project|case study/i.test(m.type ?? '') ? 'project' : 'article');
  return {
    id,
    title: m.title,
    description: m.description ?? (firstParagraph.length > 160 ? firstParagraph.slice(0, 157).trimEnd() + '…' : firstParagraph),
    category: m.category ?? m.type ?? m.field ?? '',
    tags: m.tags ?? [],
    published: day(m.publishedAt),
    postType,
    field: m.field ?? '',
    image:
      links.get(String(m.image)) ??
      (/^https?:\/\//.test(m.image ?? '') ? m.image : byTitle[postType === 'project' ? 'project' : 'articles'] ?? ''),
    last_modified: day(m.modifiedAt ?? m.publishedAt),
    ...(m.link ? { link: m.link } : {}),
  };
}

/** Atlas post block -> the site's section format (src/app/models/blog.model.ts). */
function toSection(block, links) {
  const [kind, v = {}] = Object.entries(block)[0] ?? [];
  switch (kind) {
    case 'h':
      return { type: v.type === 'h1' ? 'h1' : 'h2', text: v.content };
    case 'p':
      return { type: 'p', text: v.content };
    case 'note':
    case 'tip':
      return { type: kind, text: v.content };
    case 'quote':
      return { type: 'quote', text: v.content, ...(v.author ? { author: v.author } : {}) };
    case 'list':
      return { type: 'list', items: v.content ?? [] };
    case 'code':
      return { type: 'code', language: v.language ?? '', ...(v.caption ? { caption: v.caption } : {}), snippet: v.content ?? '' };
    case 'media':
      return { type: 'image', url: links.get(String(v.url)) ?? v.url, ...(v.caption ? { caption: v.caption } : {}) };
    default:
      return null;
  }
}

/** A post body, or null when the id is unknown. */
export async function loadPost(db, id) {
  if (!ObjectId.isValid(id)) return null;
  const body = await db.collection('posts').findOne({ post: String(id) });
  if (!body) return null;
  const ids = (body.content ?? []).map((b) => b.media?.url).filter(isAssetId).map((x) => new ObjectId(x));
  const assets = ids.length ? await db.collection('assets').find({ _id: { $in: ids } }).toArray() : [];
  const links = new Map(assets.map((a) => [String(a._id), a.link]));
  return { content: (body.content ?? []).map((b) => toSection(b, links)).filter(Boolean) };
}
