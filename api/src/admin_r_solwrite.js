import { hmac, same, sha256, randHex, encrypt, decrypt, newSecret, checkTotp, otpauth, recoveryCode } from './auth.js';
import { J, now } from './admin_base.js';
import { first, run } from './admin_db.js';
import { bad, cleanTags, slugTaken, solClean } from './admin_clean.js';
import { saveTags, snapshot } from './admin_sol.js';

export function mountSolwrite(app) {
  app.post('/admin-api/solutions', async (c) => {
    let u, tags;
    try {
      const b = await c.req.json();
      for (const k of ['title', 'slug', 'fix']) if (!b[k]) throw new Error(`${k} is required`);
      b.edition ??= 'both';
      b.is_published ??= false;
      u = solClean(b);
      tags = b.tags === undefined ? null : cleanTags(b.tags);
    } catch (e) {
      return bad(e);
    }
    const cols = u.set.map((x) => x.split(' = ')[0]);
    try {
      const r = await first(
        c.env,
        `insert into solutions (${cols.join(', ')}, created_at, updated_at) values (${u.vals.map((_, i) => '?' + (i + 1)).join(', ')}, datetime('now'), datetime('now')) returning id`,
        ...u.vals,
      );
      if (tags) await saveTags(c.env, r.id, tags);
      await snapshot(c.env, r.id, c.get('user').username);
      return J({ id: r.id }, 201);
    } catch (e) {
      return slugTaken(e) ? J({ message: 'That slug is already taken.' }, 422) : J({ message: 'Server Error' }, 500);
    }
  });
  app.put('/admin-api/solutions/:id{[0-9]+}', async (c) => {
    let u, tags, b;
    try {
      b = await c.req.json();
      u = solClean(b);
      tags = b.tags === undefined ? null : cleanTags(b.tags);
    } catch (e) {
      return bad(e);
    }
    const id = Number(c.req.param('id'));
    if (!(await first(c.env, 'select 1 as x from solutions where id = ?1', id)))
      return J({ message: 'Not found' }, 404);
    if (typeof b.base_updated_at === 'string') {
      const cur = await first(c.env, 'select updated_at from solutions where id = ?1', id);
      if (cur && cur.updated_at !== b.base_updated_at && !b.force)
        return J(
          {
            message: 'Someone saved this solution after you opened it. Reload it, or save again to overwrite.',
            conflict: true,
          },
          409,
        );
    }
    if (typeof b.base_updated_at !== 'string' && !b.force)
      return J(
        { message: "Reload this solution before saving, so nobody else's changes are lost.", conflict: true },
        428,
      );
    const revId = await snapshot(c.env, id, c.get('user').username);
    try {
      if (u.set.length) {
        // The version check is part of the UPDATE, so two saves from the same base cannot both win.
        const guard = typeof b.base_updated_at === 'string' && !b.force;
        const n = u.vals.length;
        const won = await first(
          c.env,
          `update solutions set ${u.set.join(', ')}, updated_at = strftime('%Y-%m-%d %H:%M:%f', 'now') where id = ?${n + 1}${guard ? ` and updated_at = ?${n + 2}` : ''} returning id`,
          ...u.vals,
          id,
          ...(guard ? [b.base_updated_at] : []),
        );
        if (!won) {
          if (revId) await run(c.env, 'delete from solution_revisions where id = ?1', revId);
          return J(
            {
              message: 'Someone saved this solution after you opened it. Reload it, or save again to overwrite.',
              conflict: true,
            },
            409,
          );
        }
      }
    } catch (e) {
      return slugTaken(e) ? J({ message: 'That slug is already taken.' }, 422) : J({ message: 'Server Error' }, 500);
    }
    if (tags) await saveTags(c.env, id, tags);
    const cur = await first(c.env, 'select updated_at from solutions where id = ?1', id);
    return J({ ok: true, updated_at: cur.updated_at });
  });
  app.delete('/admin-api/solutions/:id{[0-9]+}', async (c) => {
    const r = await first(c.env, 'delete from solutions where id = ?1 returning id', c.req.param('id'));
    if (r) await run(c.env, 'delete from solution_revisions where solution_id = ?1', c.req.param('id'));
    return r ? J({ ok: true }) : J({ message: 'Not found' }, 404);
  });
}
