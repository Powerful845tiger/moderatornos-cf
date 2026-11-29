import { countryName, countryNames } from './countries.js';
import { q } from './api_db.js';

// people
export const isDeleted = (n) => typeof n === 'string' && /^deleted[ _]user/i.test(n);
export const filled = (s) => typeof s === 'string' && s.trim() !== '';
export const shownName = (p) => {
  const names = p.use_discord_name ? [p.discord_global_name, p.discord_username] : [];
  return names.find((n) => filled(n) && !isDeleted(n)) || p.display_name;
};
export const DEL = (c) => `(${c} like 'deleted_user%')`;
export const SHOWN_NAME_SQL = `lower(case when use_discord_name then coalesce(case when ${DEL('discord_global_name')} then null else nullif(discord_global_name, '') end, case when ${DEL('discord_username')} then null else nullif(discord_username, '') end, display_name) else display_name end)`;
export const PERSON_COLS = `id, display_name, country_code, website, bio, avatar_path, joined_on::text as joined_on, left_on::text as left_on, joined_precision, left_precision, discord_username, discord_global_name, discord_avatar_path, hide_discord_avatar, use_discord_name, to_char(updated_at, 'YYYY-MM-DD"T"HH24:MI:SS".000000Z"') as updated_at`;

export function personJson(p, cats, origin) {
  let avatar = null;
  if (p.avatar_path) avatar = `${origin}/storage/${p.avatar_path}`;
  else if (!p.hide_discord_avatar && p.discord_avatar_path) avatar = `${origin}/api/avatars/${p.discord_avatar_path}`;
  return {
    id: Number(p.id),
    display_name: shownName(p),
    categories: cats.map((c) => ({ name: c.name, slug: c.slug })),
    country: p.country_code ? { code: p.country_code, name: countryName(p.country_code) } : null,
    website: p.website,
    bio: p.bio,
    avatar_url: avatar,
    joined_on: p.joined_on,
    left_on: p.left_on,
    joined_precision: p.joined_precision,
    left_precision: p.left_precision,
    updated_at: p.updated_at,
  };
}
export async function categoriesFor(env, ids) {
  if (!ids.length) return {};
  const rows = await q(
    env,
    'select cp.person_id, c.name, c.slug from category_person cp join categories c on c.id = cp.category_id where cp.person_id = any($1::bigint[]) order by c.sort_order',
    [ids],
  );
  const m = {};
  for (const r of rows) (m[r.person_id] ??= []).push(r);
  return m;
}
// Each word must match the name or a country.
export function searchSql(search, params, startAt = 1) {
  const parts = [];
  for (const term of (search ?? '').trim().split(/\s+/).filter(Boolean)) {
    const codes = Object.entries(countryNames())
      .filter(([, n]) => n.toLowerCase().includes(term.toLowerCase()))
      .map(([c]) => c);
    params.push(`%${term}%`);
    const like = `$${startAt + params.length - 1}`;
    params.push(codes);
    parts.push(
      `(display_name ilike ${like} or discord_username ilike ${like} or discord_global_name ilike ${like} or country_code = any($${startAt + params.length - 1}::text[]))`,
    );
  }
  return parts.length ? parts.join(' and ') : 'true';
}

export const DELETED = /^deleted[ _]user/i;
export const nameOf = (p) => shownName(p).toLowerCase();
export async function allPeople(env) {
  return q(
    env,
    `select ${PERSON_COLS}, (select group_concat(c.slug) from category_person cp join categories c on c.id = cp.category_id where cp.person_id = people.id) as cat_slugs from people where hidden = 0`,
  );
}
export function matchPeople(rows, search) {
  const terms = (search ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.toLowerCase());
  return rows.filter((p) =>
    terms.every(
      (t) =>
        [p.display_name, p.discord_username, p.discord_global_name].some((n) => n && n.toLowerCase().includes(t)) ||
        (p.country_code && (countryName(p.country_code) ?? '').toLowerCase().includes(t)),
    ),
  );
}
