import bcrypt from 'bcryptjs';
import QRCode from './qr/index.js';
import { hmac, same, sha256, randHex, encrypt, decrypt, newSecret, checkTotp, otpauth, recoveryCode } from './auth.js';
import { ISSUER, J, cookie, ipFails, now } from './admin_base.js';
import { DUMMY, pwCheck, pwFull, pwHash } from './admin_pw.js';
import {
  failure,
  first,
  knownDevice,
  pendingToken,
  rateOk,
  readPending,
  reauth,
  run,
  session,
  turnstileOk,
  withDev,
} from './admin_db.js';

export function mountAuth(app) {
  app.post('/admin-api/login', async (c) => {
    const ip = c.req.header('cf-connecting-ip') ?? 'x';
    const f = ipFails.get(ip) ?? { n: 0, t: Date.now() };
    if (f.n >= 20 && Date.now() - f.t < 60000) return J({ message: 'Too many attempts. Try again in a minute.' }, 429);
    if (!(await rateOk(c.env, 'login:' + ip, 10, 60)))
      return J({ message: 'Too many attempts. Try again in a minute.' }, 429);
    const b = await c.req.json().catch(() => ({}));
    if (c.env.TURNSTILE_SECRET && !(await turnstileOk(c.env, b.turnstile, ip)))
      return J({ message: 'Please complete the human check and try again.' }, 422);
    const u = await first(c.env, 'select * from users where lower(username) = lower(?1)', String(b.username ?? ''));
    // Lockout is per username and IP. Every failure gets the same answer.
    const lockKey =
        'lock:' +
        String(b.username ?? '')
          .toLowerCase()
          .slice(0, 60) +
        '|' +
        ip,
      lockWin = Math.floor(Date.now() / 1000 / 900);
    const lk = await first(c.env, 'select n from rate_limits where k = ?1 and w = ?2', lockKey, lockWin);
    const FAIL = {
      message:
        'Sign-in failed. Check your username and password and try again. After several failed tries, wait 15 minutes.',
    };
    const known = await knownDevice(c, u);
    // Known devices skip the per-IP lock but are capped at 15 wrong tries per 15 minutes.
    const devKey = 'devlock:' + (u ? u.id : 0),
      dk = known ? await first(c.env, 'select n from rate_limits where k = ?1 and w = ?2', devKey, lockWin) : null;
    if (known ? (dk?.n ?? 0) >= 15 : (lk?.n ?? 0) >= 5 || (u && u.locked_until > now())) {
      await bcrypt.compare('x', DUMMY);
      return J(FAIL, 422);
    }
    const ok = await pwCheck(String(b.password ?? ''), u ? u.password : DUMMY);
    if (!u || !ok) {
      ipFails.set(ip, { n: f.n + 1, t: f.n ? f.t : Date.now() });
      await rateOk(c.env, lockKey, 1000, 900);
      if (known) await rateOk(c.env, devKey, 1000, 900);
      return J(FAIL, 422);
    }
    await run(c.env, 'delete from rate_limits where k in (?1, ?2)', lockKey, devKey);
    if (u.totp_enabled) return J({ needs_2fa: true, pending: await pendingToken(c.env, u.id) });
    await run(c.env, 'update users set failed_attempts = 0 where id = ?1', u.id);
    return withDev(c, u, J({ ok: true }, 200, { 'set-cookie': await session(c.env, u) }));
  });
  app.post('/admin-api/login/2fa', async (c) => {
    const b = await c.req.json().catch(() => ({}));
    if (!(await rateOk(c.env, 'twofa:' + (c.req.header('cf-connecting-ip') ?? 'x'), 15, 60)))
      return J({ message: 'Too many attempts. Try again in a minute.' }, 429);
    const id = await readPending(c.env, b.pending);
    if (!id) return J({ message: 'That sign-in expired. Start again.' }, 422);
    const u = await first(c.env, 'select * from users where id = ?1', id);
    if (!u || !u.totp_enabled) return J({ message: 'That sign-in expired. Start again.' }, 422);
    if (u.locked_until > now()) return J({ message: 'Too many failed attempts. Try again in 15 minutes.' }, 429);
    const code = String(b.code ?? '').trim();
    let good = false;
    const step = await checkTotp(await decrypt(c.env, u.totp_secret), code, u.totp_last_step);
    if (step) {
      await run(c.env, 'update users set totp_last_step = ?2, failed_attempts = 0 where id = ?1', u.id, step);
      good = true;
    } else if (/^[0-9a-f]{6}-[0-9a-f]{6}$/i.test(code)) {
      const hashes = JSON.parse(u.recovery_hashes ?? '[]');
      const h = await sha256(code.toLowerCase());
      if (hashes.includes(h)) {
        await run(
          c.env,
          'update users set recovery_hashes = ?2, failed_attempts = 0 where id = ?1',
          u.id,
          JSON.stringify(hashes.filter((x) => x !== h)),
        );
        good = true;
      }
    }
    if (!good) {
      await failure(c.env, u);
      return J({ message: 'That code is not right.' }, 422);
    }
    return withDev(c, u, J({ ok: true }, 200, { 'set-cookie': await session(c.env, u) }));
  });
  app.post('/admin-api/logout', async (c) => {
    // Logging out bumps the account's epoch so old session cookies stop working.
    const m = /(?:^|; )mn_admin=([^;]+)/.exec(c.req.header('cookie') ?? '');
    if (m) {
      const [id, epoch, exp, sig] = m[1].split('.');
      if (sig && Number(exp) > now() && same(sig, await hmac(c.env, 'session', `${id}.${epoch}.${exp}`)))
        await run(
          c.env,
          'update users set token_epoch = token_epoch + 1 where id = ?1 and token_epoch = ?2',
          id,
          Number(epoch),
        );
    }
    return J({ ok: true }, 200, { 'set-cookie': cookie('', 0) });
  });

  app.get('/admin-api/me', (c) => {
    const u = c.get('user');
    return J({ username: u.username, role: u.role, totp_enabled: !!u.totp_enabled });
  });
  app.post('/admin-api/me/password', async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const u = await reauth(c, b);
    if (!u) return J({ message: 'Current password is wrong.' }, 422);
    if (typeof b.new_password === 'string' && (await pwCheck(b.new_password, u.password)))
      return J({ message: 'Choose a password that is different from the current one.' }, 422);
    {
      const pe = await pwFull(b.new_password, u.username);
      if (pe) return J({ message: pe }, 422);
    }
    await run(
      c.env,
      'update users set password = ?2, token_epoch = token_epoch + 1 where id = ?1',
      u.id,
      await pwHash(b.new_password),
    );
    const nu = await first(c.env, 'select id, token_epoch from users where id = ?1', u.id);
    return J({ ok: true }, 200, { 'set-cookie': await session(c.env, nu) });
  });

  // two-factor (authenticator app)
  app.post('/admin-api/2fa/setup', async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const u = await reauth(c, b);
    if (!u) return J({ message: 'Password is wrong.' }, 422);
    if (u.totp_enabled) return J({ message: 'Two-factor is already on.' }, 422);
    const secret = newSecret();
    await run(c.env, 'update users set totp_pending = ?2 where id = ?1', u.id, await encrypt(c.env, secret));
    const uri = otpauth(secret, u.username, ISSUER);
    // The browser draws the QR code from this grid.
    let qr = null;
    for (let t = 4; t <= 12 && !qr; t++) {
      try {
        const q = new QRCode(t, 2);
        q.addData(uri);
        q.make();
        const n = q.getModuleCount();
        qr = Array.from({ length: n }, (_, r) =>
          Array.from({ length: n }, (_, k) => (q.isDark(r, k) ? '1' : '0')).join(''),
        );
      } catch {
        qr = null;
      }
    }
    return J({ secret, otpauth: uri, qr });
  });
  app.post('/admin-api/2fa/enable', async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const u = await first(c.env, 'select * from users where id = ?1', c.get('user').id);
    if (!u.totp_pending) return J({ message: 'Start the setup first.' }, 422);
    const secret = await decrypt(c.env, u.totp_pending);
    const step = await checkTotp(secret, String(b.code ?? '').trim(), 0);
    if (!step) return J({ message: 'That code is not right.' }, 422);
    const codes = Array.from({ length: 8 }, recoveryCode);
    await run(
      c.env,
      'update users set totp_secret = ?2, totp_pending = null, totp_enabled = 1, totp_last_step = ?3, recovery_hashes = ?4, token_epoch = token_epoch + 1 where id = ?1',
      u.id,
      await encrypt(c.env, secret),
      step,
      JSON.stringify(await Promise.all(codes.map((x) => sha256(x)))),
    );
    const nu = await first(c.env, 'select id, token_epoch from users where id = ?1', u.id);
    return J({ ok: true, recovery_codes: codes }, 200, { 'set-cookie': await session(c.env, nu) });
  });
  app.post('/admin-api/2fa/disable', async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const u = await reauth(c, b);
    if (!u) return J({ message: 'Password is wrong.' }, 422);
    if (!u.totp_enabled) return J({ message: 'Two-factor is not on.' }, 422);
    if (!(await checkTotp(await decrypt(c.env, u.totp_secret), String(b.code ?? '').trim(), u.totp_last_step)))
      return J({ message: 'That code is not right.' }, 422);
    await run(
      c.env,
      'update users set totp_secret = null, totp_pending = null, totp_enabled = 0, recovery_hashes = null, token_epoch = token_epoch + 1 where id = ?1',
      u.id,
    );
    const nu = await first(c.env, 'select id, token_epoch from users where id = ?1', u.id);
    return J({ ok: true }, 200, { 'set-cookie': await session(c.env, nu) });
  });
}
