import { hmac, same, sha256, randHex, encrypt, decrypt, newSecret, checkTotp, otpauth, recoveryCode } from './auth.js';
import { now } from './admin_base.js';
import { pwHash } from './admin_pw.js';
import { all, first, run } from './admin_db.js';

export const solTags = async (env, id) =>
  (
    await all(
      env,
      'select t.name from solution_tag st join tags t on t.id = st.tag_id where st.solution_id = ?1 order by t.name',
      id,
    )
  ).map((x) => x.name);
export const saveTags = async (env, id, tags) => {
  const st = [env.DB.prepare('delete from solution_tag where solution_id = ?1').bind(id)];
  for (const [sl, n] of tags) {
    st.push(env.DB.prepare('insert into tags (name, slug) values (?1, ?2) on conflict(slug) do nothing').bind(n, sl));
    st.push(
      env.DB.prepare(
        'insert or ignore into solution_tag (solution_id, tag_id) select ?1, id from tags where slug = ?2',
      ).bind(id, sl),
    );
  }
  await env.DB.batch(st);
};
export const snapshot = async (env, id, who) => {
  const r = await first(
    env,
    'select title, slug, symptoms, cause, fix, article, meta_description, social_image, edition, versions, last_verified_on, is_published from solutions where id = ?1',
    id,
  );
  if (!r) return;
  const ins = await first(
    env,
    'insert into solution_revisions (solution_id, ts, username, data) values (?1, ?2, ?3, ?4) returning id',
    id,
    now(),
    who,
    JSON.stringify({ ...r, tags: await solTags(env, id) }),
  );
  await run(
    env,
    'delete from solution_revisions where solution_id = ?1 and id not in (select id from solution_revisions where solution_id = ?1 order by id desc limit 50)',
    id,
  );
  return ins?.id;
};
export const invLink = async (c, row) =>
  `${new URL(c.req.url).origin}/admin#invite=${await decrypt(c.env, row.token_enc)}`;
// password recovery without email
// An admin can make a one-time reset link, or a user with 2FA can reset with a recovery code.
// Neither signs anyone in.
export const auditAs = (env, u, method, path, note) =>
  run(
    env,
    'insert into audit_log (ts, user_id, username, method, path, status, fields) values (?1, ?2, ?3, ?4, ?5, 200, ?6)',
    now(),
    u.id,
    u.username,
    method,
    path,
    note,
  );
export const setPassword = async (env, uid, pw) =>
  run(
    env,
    'update users set password = ?2, token_epoch = token_epoch + 1, failed_attempts = 0, locked_until = 0 where id = ?1',
    uid,
    await pwHash(pw),
  );
export const findReset = async (env, token) => {
  if (!/^[a-f0-9]{64}$/.test(String(token))) return null;
  const r = await first(
    env,
    'select r.id, r.user_id, u.username from password_resets r join users u on u.id = r.user_id where r.token_hash = ?1 and r.used_at is null and r.expires_at > ?2',
    await sha256(token),
    now(),
  );
  return r ?? null;
};
// Public: check an invitation, then accept it.
export const findInvite = async (env, token) => {
  if (!/^[a-f0-9]{64}$/.test(String(token))) return null;
  const r = await first(env, 'select * from invitations where token_hash = ?1', await sha256(token));
  return r && !r.used_at && r.expires_at > now() ? r : null;
};
