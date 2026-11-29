import { renderMd } from './render.js';
import { q } from './api_db.js';
import { filled } from './api_people.js';

// solutions
export const md = (t) => (filled(t) ? renderMd(t) : null);
export const SOL_COLS =
  'id, slug, title, symptoms, cause, fix, article, meta_description, social_image, edition, versions, last_verified_on::text as last_verified_on, to_char(updated_at, \'YYYY-MM-DD"T"HH24:MI:SS".000000Z"\') as updated_at';
export async function solutionsJson(env, rows) {
  const tags = {};
  if (rows.length) {
    const t = await q(
      env,
      'select st.solution_id, t.name, t.slug from solution_tag st join tags t on t.id = st.tag_id where st.solution_id = any($1::bigint[]) order by t.name',
      [rows.map((r) => r.id)],
    );
    for (const r of t) (tags[r.solution_id] ??= []).push({ name: r.name, slug: r.slug });
  }
  return rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    symptoms: r.symptoms,
    cause: r.cause,
    fix: r.fix,
    html: { symptoms: md(r.symptoms), cause: md(r.cause), fix: md(r.fix), article: md(r.article) },
    article: r.article ?? null,
    meta_description: r.meta_description ?? null,
    social_image: r.social_image ?? null,
    edition: r.edition,
    versions: r.versions,
    tags: tags[r.id] ?? [],
    last_verified_on: r.last_verified_on,
    updated_at: r.updated_at,
  }));
}
export const tri = (w) => {
  const t = new Set();
  const x = `  ${w.toLowerCase()} `;
  for (let i = 0; i < x.length - 2; i++) t.add(x.slice(i, i + 3));
  return t;
};
export const sim = (a, b) => {
  const A = tri(a),
    B = tri(b);
  let n = 0;
  for (const t of A) if (B.has(t)) n++;
  return n / (A.size + B.size - n || 1);
};
// Typo-tolerant title match: best score of the search against any run of words in the title.
export const wordSim = (search, title) => {
  const ws = title.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const k = search.trim().split(/\s+/).length;
  let best = 0;
  for (let i = 0; i < ws.length; i++) best = Math.max(best, sim(search, ws.slice(i, i + k).join(' ')));
  return best;
};
export const ftsQuery = (s) =>
  s
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((w) => `"${w}"`)
    .join(' ');
