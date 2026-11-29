import bcrypt from 'bcryptjs';
import { hmac, same, sha256, randHex, encrypt, decrypt, newSecret, checkTotp, otpauth, recoveryCode } from './auth.js';
import { J, USERNAME, USERNAME_MSG, cookie, ipFails, now } from './admin_base.js';
import { DUMMY, pwFull, pwHash } from './admin_pw.js';
import { adminOnly, failure, first, rateOk, run, session, turnstileOk } from './admin_db.js';
import { bad } from './admin_clean.js';
import { auditAs, findInvite, findReset, setPassword } from './admin_sol.js';

export function mountRecover(app) {
  app.post('/admin-api/users/:id{[0-9]+}/reset-link', adminOnly, async (c) => {
    const id = Number(c.req.param('id'));
    const t = await first(c.env, 'select id, username from users where id = ?1', id);
    if (!t) return J({ message: 'Not found' }, 404);
    await run(c.env, 'delete from password_resets where user_id = ?1', id);
    const token = randHex(32);
    await run(
      c.env,
      "insert into password_resets (user_id, token_hash, expires_at, created_by, created_at) values (?1, ?2, ?3, ?4, datetime('now'))",
      id,
      await sha256(token),
      now() + 86400,
      c.get('user').id,
    );
    await auditAs(c.env, c.get('user'), 'POST', `/admin-api/users/${id}/reset-link`, 'reset link for ' + t.username);
    return J(
      { link: `${new URL(c.req.url).origin}/admin#reset=${token}`, username: t.username, expires_in_hours: 24 },
      201,
    );
  });
  app.post('/admin-api/reset-info', async (c) => {
    if (!(await rateOk(c.env, 'resetinfo:' + (c.req.header('cf-connecting-ip') ?? 'x'), 20, 60)))
      return J({ message: 'Too many attempts. Try again in a minute.' }, 429);
    const b = await c.req.json().catch(() => ({}));
    const r = await findReset(c.env, b.token);
    return r
      ? J({ ok: true, username: r.username })
      : J({ message: 'This reset link is invalid, used or expired.' }, 422);
  });
  app.post('/admin-api/reset', async (c) => {
    if (!(await rateOk(c.env, 'reset:' + (c.req.header('cf-connecting-ip') ?? 'x'), 10, 60)))
      return J({ message: 'Too many attempts. Try again in a minute.' }, 429);
    const b = await c.req.json().catch(() => ({}));
    const r = await findReset(c.env, b.token);
    if (!r) return J({ message: 'This reset link is invalid, used or expired.' }, 422);
    {
      const ru = await first(c.env, 'select username from users where id = ?1', r.user_id);
      const pe = await pwFull(b.password, ru?.username);
      if (pe) return J({ message: pe }, 422);
    }
    const used = await first(
      c.env,
      'update password_resets set used_at = ?2 where id = ?1 and used_at is null returning id',
      r.id,
      now(),
    );
    if (!used) return J({ message: 'This reset link is invalid, used or expired.' }, 422);
    await setPassword(c.env, r.user_id, b.password);
    await auditAs(
      c.env,
      { id: r.user_id, username: r.username },
      'POST',
      '/admin-api/reset',
      'password reset with a link',
    );
    return J({ ok: true });
  });
  app.post('/admin-api/recover', async (c) => {
    const ip = c.req.header('cf-connecting-ip') ?? 'x';
    if (!(await rateOk(c.env, 'recover:' + ip, 6, 60)))
      return J({ message: 'Too many attempts. Try again in a minute.' }, 429);
    const b = await c.req.json().catch(() => ({}));
    if (c.env.TURNSTILE_SECRET && !(await turnstileOk(c.env, b.turnstile, ip)))
      return J({ message: 'Please complete the human check and try again.' }, 422);
    const bad = () => J({ message: 'That username and recovery code do not match.' }, 422);
    const code = String(b.code ?? '')
      .trim()
      .toLowerCase();
    const u = await first(c.env, 'select * from users where lower(username) = lower(?1)', String(b.username ?? ''));
    {
      const pe = await pwFull(b.password, String(b.username ?? ''));
      if (pe) return J({ message: pe }, 422);
    }
    if (!u || !u.totp_enabled || !/^[0-9a-f]{6}-[0-9a-f]{6}$/.test(code)) {
      await bcrypt.compare('x', DUMMY);
      return bad();
    }
    if (u.locked_until > now()) return J({ message: 'Too many failed attempts. Try again in 15 minutes.' }, 429);
    const hashes = JSON.parse(u.recovery_hashes ?? '[]');
    const h = await sha256(code);
    if (!hashes.includes(h)) {
      await failure(c.env, u);
      return bad();
    }
    await run(
      c.env,
      'update users set recovery_hashes = ?2 where id = ?1',
      u.id,
      JSON.stringify(hashes.filter((x) => x !== h)),
    );
    await setPassword(c.env, u.id, b.password);
    await auditAs(c.env, u, 'POST', '/admin-api/recover', 'password reset with a recovery code');
    return J({ ok: true, codes_left: hashes.length - 1 });
  });

  app.post('/admin-api/invite-info', async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const inv = await findInvite(c.env, b.token);
    return inv
      ? J({ ok: true, role: inv.role, label: inv.label })
      : J({ message: 'This invitation is invalid, used or expired.' }, 422);
  });
  app.post('/admin-api/accept', async (c) => {
    const ip = c.req.header('cf-connecting-ip') ?? 'x';
    const f = ipFails.get('a' + ip) ?? { n: 0, t: Date.now() };
    if (f.n >= 10 && Date.now() - f.t < 60000) return J({ message: 'Too many attempts. Try again in a minute.' }, 429);
    const b = await c.req.json().catch(() => ({}));
    const inv = await findInvite(c.env, b.token);
    if (!inv) {
      ipFails.set('a' + ip, { n: f.n + 1, t: f.n ? f.t : Date.now() });
      return J({ message: 'This invitation is invalid, used or expired.' }, 422);
    }
    if (!USERNAME.test(String(b.username ?? '')))
      return J({ message: USERNAME_MSG, errors: { username: [USERNAME_MSG] } }, 422);
    {
      const pe = await pwFull(b.password, b.username);
      if (pe) return J({ message: pe }, 422);
    }
    if (await first(c.env, 'select 1 from users where lower(username) = lower(?1)', b.username))
      return J({ message: 'That username is taken.' }, 422);
    const hash = await pwHash(b.password);
    try {
      const u = await first(
        c.env,
        "insert into users (username, password, role, created_at) values (?1, ?2, ?3, datetime('now')) returning id, token_epoch",
        b.username,
        hash,
        inv.role,
      );
      const used = await first(
        c.env,
        'update invitations set used_at = ?2, used_by = ?3 where id = ?1 and used_at is null returning id',
        inv.id,
        now(),
        u.id,
      );
      if (!used) {
        await run(c.env, 'delete from users where id = ?1', u.id);
        return J({ message: 'This invitation is invalid, used or expired.' }, 422);
      }
      return J({ ok: true }, 200, { 'set-cookie': await session(c.env, u) });
    } catch (e) {
      return /UNIQUE/i.test(e.message)
        ? J({ message: 'That username is taken.' }, 422)
        : J({ message: 'Server Error' }, 500);
    }
  });
}
