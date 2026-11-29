import { renderMd, isOwnImage } from './render.js';
import { J } from './admin_base.js';

// people
export const PERSON = {
  display_name: 'req',
  country_code: 'cc',
  website: 'str',
  bio: 'str',
  joined_on: 'date',
  left_on: 'date',
  joined_precision: 'prec',
  left_precision: 'prec',
  use_discord_name: 'bool',
  hide_discord_avatar: 'bool',
};
export const SOL = {
  title: 'req',
  slug: 'req',
  symptoms: 'str',
  cause: 'str',
  fix: 'req',
  article: 'str',
  meta_description: 'str',
  social_image: 'str',
  edition: 'ed',
  versions: 'str',
  last_verified_on: 'date',
  is_published: 'bool',
};
export const clean = (body, spec) => {
  const set = [],
    vals = [];
  for (const [k, t] of Object.entries(spec)) {
    if (!(k in body)) continue;
    let v = body[k];
    if (v === '') v = null;
    if (v !== null) {
      if (t === 'bool' && typeof v !== 'boolean') throw new Error(`${k} must be true or false`);
      if (
        t === 'date' &&
        (!/^\d{4}-\d{2}-\d{2}$/.test(v) ||
          Number.isNaN(Date.parse(v + 'T00:00:00Z')) ||
          new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) !== v)
      )
        throw new Error(`${k} must be a real date (YYYY-MM-DD)`);
      const LIM = {
        display_name: 80,
        title: 200,
        slug: 100,
        website: 300,
        meta_description: 300,
        versions: 100,
        social_image: 500,
      };
      if (typeof v === 'string' && LIM[k] && v.length > LIM[k])
        throw new Error(`${k} is too long (max ${LIM[k]} characters)`);
      if (k === 'website' && !/^https?:\/\/[^\s]+$/i.test(v))
        throw new Error('website must start with http:// or https://');
      if (t === 'cc' && !/^[A-Z]{2}$/.test(v)) throw new Error(`${k} must be a 2-letter country code`);
      if (t === 'prec' && !['day', 'month', 'year'].includes(v)) throw new Error(`${k} must be day, month or year`);
      if ((t === 'str' || t === 'req') && (typeof v !== 'string' || v.length > 60000))
        throw new Error(`${k} is invalid`);
      if (t === 'req' && !v.trim()) throw new Error(`${k} is required`);
      if (t === 'ed' && !['java', 'bedrock', 'both'].includes(v))
        throw new Error('edition must be java, bedrock or both');
    } else if (t === 'bool' || t === 'req' || t === 'ed') throw new Error(`${k} is required`);
    vals.push(typeof v === 'boolean' ? (v ? 1 : 0) : v);
    set.push(`${k} = ?${vals.length}`);
  }
  if (!set.length) throw new Error('Nothing to update');
  return { set, vals };
};
export const bad = (e) => J({ message: e.message }, 422);

export const DISCORD_ID = /^[0-9]{17,20}$/;
export const readDiscordId = (v) => {
  const t = v == null ? '' : String(v).trim();
  if (t && !DISCORD_ID.test(t)) throw new Error('A Discord id is 17 to 20 digits.');
  return t || null;
};
// solutions
export const solClean = (b) => {
  if (b.meta_description != null && String(b.meta_description).length > 300)
    throw new Error('The meta description can have up to 300 characters.');
  if (b.social_image && !isOwnImage(b.social_image)) throw new Error('The social image must be one uploaded here.');
  if (b.slug !== undefined && !/^[a-z0-9-]{1,255}$/.test(b.slug))
    throw new Error('slug must be lowercase letters, numbers and dashes');
  return clean(b, SOL);
};
export const tagSlug = (n) =>
  n
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
export const cleanTags = (t) => {
  if (!Array.isArray(t)) throw new Error('tags must be a list');
  const out = new Map();
  for (const x of t) {
    const n = String(x).trim().replace(/\s+/g, ' ');
    if (!n) continue;
    if (n.length > 40) throw new Error('A tag can have up to 40 characters.');
    const sl = tagSlug(n);
    if (!sl) throw new Error('Tags need letters or numbers.');
    out.set(sl, n);
  }
  if (out.size > 20) throw new Error('Up to 20 tags.');
  return [...out];
};
export const slugTaken = (e) => /UNIQUE/i.test(e.message);
