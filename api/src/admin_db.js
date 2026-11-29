import { hmac, same, sha256, randHex, encrypt, decrypt, newSecret, checkTotp, otpauth, recoveryCode } from './auth.js';
import { J, cookie, now } from './admin_base.js';
import { pwCheck } from './admin_pw.js';

export const all = async (env, sql, ...p) =>
  (
    await env.DB.prepare(sql)
      .bind(...p)
      .all()
  ).results;
export const first = (env, sql, ...p) =>
  env.DB.prepare(sql)
    .bind(...p)
    .first();
export const run = (env, sql, ...p) =>
  env.DB.prepare(sql)
    .bind(...p)
    .run();

// sessions
export const session = async (env, u) => {
  const exp = now() + 7200;
  const body = `${u.id}.${u.token_epoch}.${exp}`;
  return cookie(`${body}.${await hmac(env, 'session', body)}`, 7200);
};
// Cookie for known devices, so guesses from elsewhere cannot lock out someone signed in here.
export const devCookie = async (env, u) =>
  `mn_dev=${u.id}.${await hmac(env, 'device', String(u.id))}; Path=/admin-api; HttpOnly; Secure; SameSite=Strict; Max-Age=7776000`;
export const knownDevice = async (c, u) => {
  if (!u) return false;
  const m = /(?:^|; )mn_dev=(\d+)\.([a-f0-9]+)/.exec(c.req.header('cookie') ?? '');
  return !!m && Number(m[1]) === u.id && same(m[2], await hmac(c.env, 'device', String(u.id)));
};
export const withDev = async (c, u, res) => {
  res.headers.append('set-cookie', await devCookie(c.env, u));
  return res;
};
export const pendingToken = async (env, id) => {
  const body = `p.${id}.${now() + 300}`;
  return `${body}.${await hmac(env, 'pending', body)}`;
};
export const readPending = async (env, t) => {
  const [p, id, exp, sig] = String(t).split('.');
  return p === 'p' && sig && Number(exp) > now() && same(sig, await hmac(env, 'pending', `${p}.${id}.${exp}`))
    ? id
    : null;
};

export const adminOnly = async (c, next) =>
  c.get('user').role === 'admin' ? next() : J({ message: 'Admins only.' }, 403);
// Fixed-window rate limit kept in D1 so every isolate shares it.
export const rateOk = async (env, key, limit, secs) => {
  const w = Math.floor(Date.now() / 1000 / secs);
  const r = await first(
    env,
    'insert into rate_limits (k, w, n) values (?1, ?2, 1) on conflict (k, w) do update set n = n + 1 returning n',
    key,
    w,
  );
  if (Math.random() < 0.02)
    await run(env, 'delete from rate_limits where k like ?2 and w < ?1', w - 5, key.split(':')[0] + ':%');
  return r.n <= limit;
};
export const turnstileOk = async (env, token, ip) => {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip }),
    });
    const j = await r.json();
    return j.success === true;
  } catch {
    return false;
  }
};
// login (password, then optional authenticator code)
export const failure = async (env, u) => {
  if (!u) return;
  const n = u.failed_attempts + 1;
  await run(
    env,
    'update users set failed_attempts = ?2, locked_until = ?3 where id = ?1',
    u.id,
    n >= 5 ? 0 : n,
    n >= 5 ? now() + 900 : 0,
  );
};
export const bumpEpoch = (env, id) => run(env, 'update users set token_epoch = token_epoch + 1 where id = ?1', id);
export const reauth = async (c, b) => {
  if (!(await rateOk(c.env, 'reauth:' + c.get('user').id, 8, 600))) return null;
  const u = await first(c.env, 'select * from users where id = ?1', c.get('user').id);
  return (await pwCheck(String(b.password ?? ''), u.password)) ? u : null;
};
