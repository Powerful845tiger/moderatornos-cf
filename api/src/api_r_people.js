import { BASE_HEADERS, json, notFound, q } from './api_db.js';
import { invalid, paginate, validate } from './api_validate.js';
import { PERSON_COLS, allPeople, categoriesFor, matchPeople, nameOf, personJson } from './api_people.js';

export function mountPeopleApi(app) {
  app.get('/api/people', async (c) => {
    const input = new URL(c.req.url).searchParams;
    const { out, errors } = validate(input, {
      search: { max: 100 },
      category: {},
      sort: { in: ['joined', 'joined_desc', 'name'] },
      page: { int: true, min: 1, max: 1000000 },
      per_page: { int: true, min: 1, max: 100 },
    });
    if (out.category !== undefined) {
      const ex = await q(c.env, 'select 1 from categories where slug = $1', [out.category]);
      if (!ex.length) (errors.category ??= []).push('The selected category is invalid.');
    }
    if (Object.keys(errors).length) return invalid(errors);
    const page = out.page ?? 1,
      perPage = out.per_page ?? 12,
      sort = out.sort ?? 'joined';
    let rows = matchPeople(await allPeople(c.env), out.search);
    if (out.category !== undefined) rows = rows.filter((p) => (p.cat_slugs ?? '').split(',').includes(out.category));
    const byName = (a, b) => (nameOf(a) < nameOf(b) ? -1 : nameOf(a) > nameOf(b) ? 1 : 0) || a.id - b.id;
    const byJoined = (dir) => (a, b) => {
      if ((a.joined_on == null) !== (b.joined_on == null)) return a.joined_on == null ? 1 : -1;
      return (a.joined_on === b.joined_on ? 0 : (a.joined_on < b.joined_on ? -1 : 1) * dir) || byName(a, b);
    };
    rows.sort(sort === 'name' ? byName : byJoined(sort === 'joined_desc' ? -1 : 1));
    const total = rows.length;
    const slice = rows.slice((page - 1) * perPage, page * perPage);
    const cats = await categoriesFor(
      c.env,
      slice.map((r) => r.id),
    );
    const origin = new URL(c.req.url).origin;
    return json(
      paginate(
        c,
        '/api/people',
        slice.map((r) => personJson(r, cats[r.id] ?? [], origin)),
        total,
        page,
        perPage,
      ),
    );
  });

  app.get('/api/people/:id{[0-9]{1,18}}', async (c) => {
    const rows = await q(c.env, `select ${PERSON_COLS} from people where id = $1 and hidden = 0`, [c.req.param('id')]);
    if (!rows.length) return notFound(`No query results for model [App\\Models\\Person] ${c.req.param('id')}`);
    const cats = await categoriesFor(c.env, [rows[0].id]);
    return json({ data: personJson(rows[0], cats[rows[0].id] ?? [], new URL(c.req.url).origin) });
  });

  app.get('/api/categories', async (c) => {
    const input = new URL(c.req.url).searchParams;
    const { out, errors } = validate(input, { search: { max: 100 } });
    if (Object.keys(errors).length) return invalid(errors);
    const rows = matchPeople(await allPeople(c.env), out.search);
    const cats = await q(c.env, 'select name, slug from categories order by sort_order, name');
    return json({
      data: cats.map((k) => ({
        name: k.name,
        slug: k.slug,
        people_count: rows.filter((p) => (p.cat_slugs ?? '').split(',').includes(k.slug)).length,
      })),
      meta: { total_people: rows.length },
    });
  });

  app.get('/api/avatars/:key{[a-f0-9]{24}-[a-z0-9_]{1,40}}', async (c) => {
    const rows = await q(c.env, 'select mime, image, still from person_avatars where key = $1', [c.req.param('key')]);
    if (!rows.length) return notFound('No query results for model [App\\Models\\PersonAvatar]');
    const still = c.req.query('still') === '1' && rows[0].still;
    if (still) rows[0] = { mime: 'image/png', image: rows[0].still };
    const bin = Uint8Array.from(atob(rows[0].image), (ch) => ch.charCodeAt(0));
    return new Response(bin, {
      headers: {
        ...BASE_HEADERS,
        'content-type': rows[0].mime,
        'cache-control': 'public, max-age=31536000, immutable',
      },
    });
  });

  app.get('/api/images/:key{[a-f0-9]{24}\\.(?:png|jpg|webp|gif)}', async (c) => {
    const rows = await q(c.env, 'select mime, image from solution_images where key = $1', [c.req.param('key')]);
    if (!rows.length) return notFound('Not found.');
    const bin = Uint8Array.from(atob(rows[0].image), (ch) => ch.charCodeAt(0));
    return new Response(bin, {
      headers: {
        ...BASE_HEADERS,
        'content-type': rows[0].mime,
        'cache-control': 'public, max-age=31536000, immutable',
        'cross-origin-resource-policy': 'cross-origin',
      },
    });
  });
}
