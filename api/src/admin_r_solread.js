import { renderMd, isOwnImage } from './render.js';
import { J } from './admin_base.js';
import { all, first } from './admin_db.js';
import { solTags } from './admin_sol.js';

export function mountSolread(app) {
  app.get('/admin-api/solutions', async (c) =>
    J({ data: await all(c.env, 'select id, title, slug, edition, is_published from solutions order by id') }),
  );
  app.get('/admin-api/solutions/:id{[0-9]+}', async (c) => {
    const r = await first(
      c.env,
      'select id, title, slug, symptoms, cause, fix, article, meta_description, social_image, edition, versions, last_verified_on, is_published, updated_at from solutions where id = ?1',
      c.req.param('id'),
    );
    return r ? J({ data: { ...r, tags: await solTags(c.env, r.id) } }) : J({ message: 'Not found' }, 404);
  });
  // Same markdown renderer as the public pages.
  app.post('/admin-api/preview', async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const one = (t) => (typeof t === 'string' && t.trim() && t.length <= 60000 ? renderMd(t) : null);
    return J({ html: { symptoms: one(b.symptoms), cause: one(b.cause), fix: one(b.fix), article: one(b.article) } });
  });
  app.get('/admin-api/tags', async (c) =>
    J({ data: (await all(c.env, 'select name from tags order by name')).map((x) => x.name) }),
  );
}
