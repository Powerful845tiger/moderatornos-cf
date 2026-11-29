import { hmac, same, sha256, randHex, encrypt, decrypt, newSecret, checkTotp, otpauth, recoveryCode } from './auth.js';
import { J, now } from './admin_base.js';
import { first } from './admin_db.js';
import { sniff } from './admin_img.js';

export function mountPhotos(app) {
  app.put('/admin-api/people/:id{[0-9]+}/photo', async (c) => {
    const id = Number(c.req.param('id'));
    if (!(await first(c.env, 'select 1 from people where id = ?1', id))) return J({ message: 'Not found' }, 404);
    const buf = new Uint8Array(await c.req.arrayBuffer());
    if (!buf.length) return J({ message: 'No file received.' }, 422);
    if (buf.length > 1024 * 1024) return J({ message: 'The photo must be 1 MB or smaller.' }, 422);
    const kind = sniff(buf);
    if (!kind) return J({ message: 'That file is not a valid PNG, JPEG, GIF or WebP image.' }, 422);
    let s = '';
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    const data = btoa(s);
    const key = `${randHex(12)}.${kind.ext}`;
    const D = c.env.DB;
    const st = [
      D.prepare('delete from person_photos where person_id = ?1').bind(id),
      D.prepare("insert into person_photos (person_id, key, mime, image) values (?1, ?2, ?3, '')").bind(
        id,
        key,
        kind.mime,
      ),
    ];
    for (let i = 0; i < data.length; i += 60000)
      st.push(
        D.prepare('update person_photos set image = image || ?2 where person_id = ?1').bind(
          id,
          data.slice(i, i + 60000),
        ),
      );
    st.push(
      D.prepare("update people set avatar_path = ?2, updated_at = datetime('now') where id = ?1").bind(
        id,
        `avatars/${key}`,
      ),
    );
    await D.batch(st);
    return J({ ok: true, avatar_path: `avatars/${key}` });
  });
  app.delete('/admin-api/people/:id{[0-9]+}/photo', async (c) => {
    const id = Number(c.req.param('id'));
    await c.env.DB.batch([
      c.env.DB.prepare('delete from person_photos where person_id = ?1').bind(id),
      c.env.DB.prepare("update people set avatar_path = null, updated_at = datetime('now') where id = ?1").bind(id),
    ]);
    return J({ ok: true });
  });
  app.get('/storage/avatars/:key{[a-f0-9]{24}\\.(?:png|jpg|gif|webp)}', async (c) => {
    const r = await first(c.env, 'select mime, image from person_photos where key = ?1', c.req.param('key'));
    if (!r)
      return new Response(JSON.stringify({ message: 'Not found.' }), {
        status: 404,
        headers: { 'content-type': 'application/json' },
      });
    const bin = Uint8Array.from(atob(r.image), (ch) => ch.charCodeAt(0));
    return new Response(bin, {
      headers: {
        'content-type': r.mime,
        'cache-control': 'public, max-age=31536000, immutable',
        'x-content-type-options': 'nosniff',
        'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
        'access-control-allow-origin': '*',
      },
    });
  });
}
