import { mountBirthdays } from './birthdays.js';
import { bumpVersion } from './cache.js';
import { hmac, same, sha256, randHex, encrypt, decrypt, newSecret, checkTotp, otpauth, recoveryCode } from './auth.js';
import { J, cookie, now } from './admin_base.js';
import { adminOnly, all, first, run, session } from './admin_db.js';

export function mountMw(app) {
  // Origin check on writes, on top of SameSite=Strict.
  app.use('/admin-api/*', async (c, next) => {
    if (c.req.method !== 'GET') {
      const o = c.req.header('origin');
      if (o && o !== new URL(c.req.url).origin) return J({ message: 'Bad origin.' }, 403);
      const ct = c.req.header('content-type') ?? '';
      if (ct.includes('json')) {
        let ok = false;
        try {
          const tx = await c.req.raw.clone().text();
          if (!tx.trim()) ok = true;
          else {
            const v = JSON.parse(tx);
            ok = v !== null && typeof v === 'object' && !Array.isArray(v);
          }
        } catch {}
        if (!ok) return J({ message: 'The request was not a valid JSON object.' }, 400);
      }
      if (
        Number(c.req.header('content-length') ?? 0) > 1_000_000 &&
        !/\/admin-api\/images$/.test(c.req.path) &&
        !/\/photo$/.test(c.req.path)
      )
        return J({ message: 'Request too large.' }, 413);
      const isPhoto =
        (c.req.method === 'PUT' && /\/photo$/.test(c.req.path)) ||
        (c.req.method === 'POST' && c.req.path === '/admin-api/images');
      if (!isPhoto && !ct.includes('application/json')) return J({ message: 'JSON required.' }, 415);
    }
    await next();
    if (c.req.method !== 'GET' && c.res.status < 300) {
      if (/^\/admin-api\/(people|solutions|categories)/.test(c.req.path)) await bumpVersion(c.env);
      const u = c.get('user');
      if (u && !/^\/admin-api\/(logout|invite-info|reset-info)/.test(c.req.path)) {
        let keys = '';
        try {
          if ((c.req.header('content-type') ?? '').includes('json')) {
            const b = await c.req.json();
            if (b && typeof b === 'object' && !/password|2fa|invitations|reset|recover/.test(c.req.path))
              keys = Object.keys(b).join(',');
          }
        } catch {}
        await run(
          c.env,
          'insert into audit_log (ts, user_id, username, method, path, status, fields) values (?1, ?2, ?3, ?4, ?5, ?6, ?7)',
          now(),
          u.id,
          u.username,
          c.req.method,
          c.req.path.slice(0, 120),
          c.res.status,
          keys.slice(0, 200),
        );
      }
    }
  });

  const PUBLIC = new Set([
    '/admin-api/login',
    '/admin-api/login/2fa',
    '/admin-api/logout',
    '/admin-api/accept',
    '/admin-api/invite-info',
    '/admin-api/config',
    '/admin-api/reset-info',
    '/admin-api/reset',
    '/admin-api/recover',
  ]);
  const PUBLIC_RANGE = /^\/admin-api\/pw-range\/[0-9A-Fa-f]{5}$/;
  app.use('/admin-api/*', async (c, next) => {
    if (PUBLIC.has(c.req.path) || PUBLIC_RANGE.test(c.req.path)) return next();
    const m = /(?:^|; )mn_admin=([^;]+)/.exec(c.req.header('cookie') ?? '');
    if (m) {
      const [id, epoch, exp, sig] = m[1].split('.');
      if (sig && Number(exp) > now() && same(sig, await hmac(c.env, 'session', `${id}.${epoch}.${exp}`))) {
        const u = await first(
          c.env,
          'select id, username, role, token_epoch, totp_enabled from users where id = ?1',
          id,
        );
        if (u && String(u.token_epoch) === epoch) {
          c.set('user', u);
          return next();
        }
      }
    }
    if (c.req.path === '/admin-api/me') return J({ anonymous: true });
    return J({ message: 'Unauthenticated.' }, 401);
  });
  mountBirthdays(app, { J, all, first, run, adminOnly });

  app.get('/admin-api/config', (c) =>
    J({ turnstile_sitekey: c.env.TURNSTILE_SECRET ? (c.env.TURNSTILE_SITEKEY ?? null) : null }),
  );
}
