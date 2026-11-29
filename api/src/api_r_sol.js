import { json, notFound, q } from './api_db.js';
import { invalid, paginate, validate } from './api_validate.js';
import { SOL_COLS, ftsQuery, solutionsJson, wordSim } from './api_solhelp.js';

export function mountSolutionsApi(app) {
  app.get('/api/solutions', async (c) => {
    const input = new URL(c.req.url).searchParams;
    const { out, errors } = validate(input, {
      search: { max: 200 },
      tag: {},
      edition: { in: ['java', 'bedrock'] },
      page: { int: true, min: 1, max: 1000000 },
      per_page: { int: true, min: 1, max: 100 },
    });
    if (out.tag !== undefined) {
      const ex = await q(c.env, 'select 1 from tags where slug = $1', [out.tag]);
      if (!ex.length) (errors.tag ??= []).push('The selected tag is invalid.');
    }
    if (Object.keys(errors).length) return invalid(errors);
    const page = out.page ?? 1,
      perPage = out.per_page ?? 20;
    const params = [];
    let where = 'is_published = 1';
    if (out.edition) {
      params.push(out.edition);
      where += ` and edition in ($${params.length}, 'both')`;
    }
    if (out.tag !== undefined) {
      params.push(out.tag);
      where += ` and exists (select 1 from solution_tag st join tags t on t.id = st.tag_id where st.solution_id = solutions.id and t.slug = $${params.length})`;
    }
    let rows = await q(c.env, `select ${SOL_COLS} from solutions where ${where}`, params);
    const search = (out.search ?? '').trim();
    if (search) {
      const fq = ftsQuery(search);
      const rank = new Map();
      if (fq)
        for (const r of await q(
          c.env,
          'select rowid, bm25(solutions_fts, 10, 3, 2, 1) as r from solutions_fts where solutions_fts match $1',
          [fq],
        ))
          rank.set(Number(r.rowid), r.r);
      const sims = new Map(rows.map((r) => [Number(r.id), wordSim(search, r.title)]));
      rows = rows.filter((r) => rank.has(Number(r.id)) || sims.get(Number(r.id)) >= 0.4);
      rows.sort(
        (a, b) =>
          (rank.get(Number(a.id)) ?? 1e9) - (rank.get(Number(b.id)) ?? 1e9) ||
          sims.get(Number(b.id)) - sims.get(Number(a.id)) ||
          a.title.toLowerCase().localeCompare(b.title.toLowerCase()) ||
          a.id - b.id,
      );
    } else
      rows.sort(
        (a, b) =>
          (a.title.toLowerCase() < b.title.toLowerCase()
            ? -1
            : a.title.toLowerCase() > b.title.toLowerCase()
              ? 1
              : 0) || a.id - b.id,
      );
    const total = rows.length;
    return json(
      paginate(
        c,
        '/api/solutions',
        await solutionsJson(c.env, rows.slice((page - 1) * perPage, page * perPage)),
        total,
        page,
        perPage,
      ),
    );
  });
  app.get('/api/solutions/:slug{[a-z0-9-]{1,255}}', async (c) => {
    const rows = await q(c.env, `select ${SOL_COLS} from solutions where is_published = true and slug = $1`, [
      c.req.param('slug'),
    ]);
    if (!rows.length) return notFound('No query results for model [App\\Models\\Solution]');
    return json({ data: (await solutionsJson(c.env, rows))[0] });
  });
  const MCLOGS = /^(?:https?:\/\/)?(?:www\.)?mclo\.gs\/([A-Za-z0-9]{1,32})\/?$/;
  app.post('/api/solutions/match', async (c) => {
    let body = {};
    try {
      body = await c.req.json();
    } catch {
      /* form or empty */
    }
    const url = typeof body.url === 'string' ? body.url : '';
    const msg = 'Paste a link to a log on mclo.gs, like https://mclo.gs/abc123.';
    if (!url)
      return json({ message: 'The url field is required.', errors: { url: ['The url field is required.'] } }, 422);
    if ([...url].length > 200)
      return json(
        {
          message: 'The url field must not be greater than 200 characters.',
          errors: { url: ['The url field must not be greater than 200 characters.'] },
        },
        422,
      );
    const m = MCLOGS.exec(url.trim());
    if (!m) return json({ message: msg, errors: { url: [msg] } }, 422);
    let res;
    try {
      res = await fetch(`https://api.mclo.gs/1/raw/${m[1]}`, { headers: { accept: 'text/plain' } });
    } catch {
      return json({ message: 'mclo.gs isn’t responding right now. Try again in a moment.' }, 502);
    }
    if (res.status === 404) {
      const nf = 'We couldn’t find that log on mclo.gs.';
      return json({ message: nf, errors: { url: [nf] } }, 422);
    }
    if (!res.ok) return json({ message: 'mclo.gs isn’t responding right now. Try again in a moment.' }, 502);
    const log = (await res.text()).slice(0, 10 * 1024 * 1024).toLowerCase();
    const sigs = await q(
      c.env,
      'select s.solution_id, s.pattern from solution_signatures s join solutions so on so.id = s.solution_id where so.is_published = true',
    );
    const hits = {};
    for (const s of sigs)
      if (log.includes(s.pattern.toLowerCase())) hits[s.solution_id] = (hits[s.solution_id] ?? 0) + 1;
    const ids = Object.keys(hits);
    if (!ids.length) return json({ data: [] });
    const rows = await q(c.env, `select ${SOL_COLS} from solutions where id = any($1::bigint[])`, [ids]);
    rows.sort((a, b) => hits[b.id] - hits[a.id] || a.title.toLowerCase().localeCompare(b.title.toLowerCase()));
    return json({ data: await solutionsJson(c.env, rows.slice(0, 10)) });
  });
}
