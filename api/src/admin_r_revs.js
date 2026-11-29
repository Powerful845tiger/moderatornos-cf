import { J, now } from './admin_base.js';
import { all, first, run } from './admin_db.js';
import { cleanTags, slugTaken } from './admin_clean.js';
import { saveTags, snapshot } from './admin_sol.js';

export function mountRevs(app) {
  app.get('/admin-api/solutions/:id{[0-9]+}/revisions', async (c) =>
    J({
      data: await all(
        c.env,
        'select id, ts, username, length(data) as size from solution_revisions where solution_id = ?1 order by id desc',
        c.req.param('id'),
      ),
    }),
  );
  app.get('/admin-api/solutions/:id{[0-9]+}/revisions/:rid{[0-9]+}', async (c) => {
    const r = await first(
      c.env,
      'select id, ts, username, data from solution_revisions where id = ?1 and solution_id = ?2',
      c.req.param('rid'),
      c.req.param('id'),
    );
    return r
      ? J({ data: { id: r.id, ts: r.ts, username: r.username, ...JSON.parse(r.data) } })
      : J({ message: 'Not found' }, 404);
  });
  app.post('/admin-api/solutions/:id{[0-9]+}/revisions/:rid{[0-9]+}/restore', async (c) => {
    const id = Number(c.req.param('id'));
    const r = await first(
      c.env,
      'select data from solution_revisions where id = ?1 and solution_id = ?2',
      c.req.param('rid'),
      id,
    );
    if (!r) return J({ message: 'Not found' }, 404);
    const d = JSON.parse(r.data);
    if (!(await first(c.env, 'select 1 as x from solutions where id = ?1', id)))
      return J({ message: 'Not found' }, 404);
    await snapshot(c.env, id, c.get('user').username);
    try {
      await run(
        c.env,
        "update solutions set title = ?2, slug = ?3, symptoms = ?4, cause = ?5, fix = ?6, article = ?7, edition = ?8, versions = ?9, last_verified_on = ?10, is_published = ?11, meta_description = ?12, social_image = ?13, updated_at = datetime('now') where id = ?1",
        id,
        d.title,
        d.slug,
        d.symptoms ?? null,
        d.cause ?? null,
        d.fix,
        d.article ?? null,
        d.edition,
        d.versions ?? null,
        d.last_verified_on ?? null,
        d.is_published ? 1 : 0,
        d.meta_description ?? null,
        d.social_image ?? null,
      );
    } catch (e) {
      return slugTaken(e)
        ? J({ message: 'The slug of that version is now used by another solution.' }, 422)
        : J({ message: 'Server Error' }, 500);
    }
    await saveTags(c.env, id, cleanTags(d.tags ?? []));
    return J({ ok: true });
  });
}
