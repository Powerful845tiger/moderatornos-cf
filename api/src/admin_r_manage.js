import { hmac, same, sha256, randHex, encrypt, decrypt, newSecret, checkTotp, otpauth, recoveryCode } from './auth.js';
import { J, now } from './admin_base.js';
import { adminOnly, all, first, run } from './admin_db.js';
import { slugTaken } from './admin_clean.js';
import { invLink } from './admin_sol.js';

export function mountManage(app) {
  // admin only: categories, users, invitations
  app.post('/admin-api/categories', adminOnly, async (c) => {
    const b = await c.req.json().catch(() => ({}));
    if (!b.name || !/^[a-z0-9-]{1,100}$/.test(b.slug ?? ''))
      return J({ message: 'Name and a slug (lowercase, dashes) are required.' }, 422);
    try {
      const r = await first(
        c.env,
        'insert into categories (name, slug, sort_order) values (?1, ?2, ?3) returning id',
        String(b.name).slice(0, 100),
        b.slug,
        Number.isInteger(b.sort_order) ? b.sort_order : 0,
      );
      return J({ id: r.id }, 201);
    } catch (e) {
      return slugTaken(e) ? J({ message: 'That slug is already taken.' }, 422) : J({ message: 'Server Error' }, 500);
    }
  });
  app.put('/admin-api/categories/order', adminOnly, async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const ids = Array.isArray(b.ids) ? b.ids.map(Number) : [];
    const have = (await all(c.env, 'select id from categories')).map((r) => r.id).sort((x, y) => x - y);
    if (ids.length !== have.length || [...ids].sort((x, y) => x - y).some((v, i) => v !== have[i]))
      return J({ message: 'The list of categories changed. Reload and try again.' }, 409);
    await c.env.DB.batch(
      ids.map((id, i) => c.env.DB.prepare('update categories set sort_order = ?2 where id = ?1').bind(id, i + 1)),
    );
    return J({ ok: true });
  });
  app.put('/admin-api/categories/:id{[0-9]+}', adminOnly, async (c) => {
    const b = await c.req.json().catch(() => ({}));
    if (!b.name || !/^[a-z0-9-]{1,100}$/.test(b.slug ?? ''))
      return J({ message: 'Name and a slug (lowercase, dashes) are required.' }, 422);
    try {
      const r = await first(
        c.env,
        'update categories set name = ?2, slug = ?3, sort_order = ?4 where id = ?1 returning id',
        c.req.param('id'),
        String(b.name).slice(0, 100),
        b.slug,
        Number.isInteger(b.sort_order) ? b.sort_order : 0,
      );
      return r ? J({ ok: true }) : J({ message: 'Not found' }, 404);
    } catch (e) {
      return slugTaken(e) ? J({ message: 'That slug is already taken.' }, 422) : J({ message: 'Server Error' }, 500);
    }
  });
  app.delete('/admin-api/categories/:id{[0-9]+}', adminOnly, async (c) => {
    if (!(await first(c.env, 'select 1 x from categories where id = ?1', c.req.param('id'))))
      return J({ message: 'Not found' }, 404);
    const n = await first(c.env, 'select count(*) n from category_person where category_id = ?1', c.req.param('id'));
    if (n.n > 0) return J({ message: 'Move the people out of this category first.' }, 422);
    await run(c.env, 'delete from categories where id = ?1', c.req.param('id'));
    return J({ ok: true });
  });

  app.get('/admin-api/audit', adminOnly, async (c) =>
    J({
      data: await all(
        c.env,
        'select id, ts, username, method, path, status, fields from audit_log order by id desc limit 200',
      ),
    }),
  );
  app.get('/admin-api/users', adminOnly, async (c) =>
    J({ data: await all(c.env, 'select id, username, role, totp_enabled, created_at from users order by id') }),
  );
  app.put('/admin-api/users/:id{[0-9]+}', adminOnly, async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const id = Number(c.req.param('id'));
    if (!['admin', 'editor'].includes(b.role)) return J({ message: 'role must be admin or editor' }, 422);
    if (id === c.get('user').id && b.role !== 'admin')
      return J({ message: 'You cannot remove your own admin role.' }, 422);
    const r = await first(
      c.env,
      'update users set role = ?2, token_epoch = token_epoch + 1 where id = ?1 returning id',
      id,
      b.role,
    );
    return r ? J({ ok: true }) : J({ message: 'Not found' }, 404);
  });
  app.delete('/admin-api/users/:id{[0-9]+}', adminOnly, async (c) => {
    const id = Number(c.req.param('id'));
    if (id === c.get('user').id) return J({ message: 'You cannot delete yourself.' }, 422);
    const r = await first(c.env, 'delete from users where id = ?1 returning id', id);
    return r ? J({ ok: true }) : J({ message: 'Not found' }, 404);
  });

  app.get('/admin-api/invitations', adminOnly, async (c) =>
    J({
      data: await all(
        c.env,
        'select i.id, i.label, i.role, i.expires_at, i.used_at, cu.username as created_by, uu.username as used_by from invitations i left join users cu on cu.id = i.created_by left join users uu on uu.id = i.used_by order by i.id desc',
      ),
    }),
  );
  app.post('/admin-api/invitations', adminOnly, async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const role = b.role ?? 'editor',
      days = b.expires_in_days ?? 7;
    if (!['admin', 'editor'].includes(role)) return J({ message: 'role must be admin or editor' }, 422);
    if (![1, 7, 30].includes(days)) return J({ message: 'expires_in_days must be 1, 7 or 30' }, 422);
    const token = randHex(32);
    const r = await first(
      c.env,
      "insert into invitations (label, role, token_hash, token_enc, expires_at, created_by, created_at) values (?1, ?2, ?3, ?4, ?5, ?6, datetime('now')) returning id",
      b.label ? String(b.label).slice(0, 100) : null,
      role,
      await sha256(token),
      await encrypt(c.env, token),
      now() + days * 86400,
      c.get('user').id,
    );
    return J({ id: r.id, link: `${new URL(c.req.url).origin}/admin#invite=${token}` }, 201);
  });
  app.get('/admin-api/invitations/:id{[0-9]+}/link', adminOnly, async (c) => {
    const row = await first(
      c.env,
      'select token_enc, used_at, expires_at from invitations where id = ?1',
      c.req.param('id'),
    );
    if (!row) return J({ message: 'Not found' }, 404);
    if (row.used_at || row.expires_at < now()) return J({ message: 'This invitation is used or expired.' }, 422);
    return J({ link: await invLink(c, row) });
  });
  app.delete('/admin-api/invitations/:id{[0-9]+}', adminOnly, async (c) => {
    await run(c.env, 'delete from invitations where id = ?1', c.req.param('id'));
    return J({ ok: true });
  });
}
