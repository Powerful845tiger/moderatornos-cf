import { imageOrigin, siteUrl } from './config.js';
import { hmac, same, sha256, randHex, encrypt, decrypt, newSecret, checkTotp, otpauth, recoveryCode } from './auth.js';
import { J, now } from './admin_base.js';
import { first, rateOk } from './admin_db.js';
import { IMG_TYPES, imgInfo } from './admin_img.js';

export function mountImages(app) {
  app.post('/admin-api/images', async (c) => {
    if (!(await rateOk(c.env, 'img:' + c.get('user').id, 30, 60)))
      return J({ message: 'Too many uploads. Wait a minute.' }, 429);
    const buf = new Uint8Array(await c.req.arrayBuffer());
    if (!buf.length) return J({ message: 'No file received.' }, 422);
    if (buf.length > 700000)
      return J({ message: 'Images can be up to 700 KB. Smaller photos are resized in the browser first.' }, 413);
    const info = imgInfo(buf);
    if (!info) return J({ message: 'That file is not a valid PNG, JPEG, GIF or WebP image.' }, 422);
    const mime = info.mime;
    let s = '';
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    const b64 = btoa(s);
    const key = randHex(12) + '.' + IMG_TYPES[mime];
    const st = [
      c.env.DB.prepare(
        "insert into solution_images (key, mime, bytes, image, created_by, created_at) values (?1, ?2, ?3, '', ?4, datetime('now'))",
      ).bind(key, mime, buf.length, c.get('user').username),
    ];
    for (let i = 0; i < b64.length; i += 60000)
      st.push(
        c.env.DB.prepare('update solution_images set image = image || ?2 where key = ?1').bind(
          key,
          b64.slice(i, i + 60000),
        ),
      );
    await c.env.DB.batch(st);
    return J({ url: `${imageOrigin()}/api/images/${key}`, bytes: buf.length }, 201);
  });
}
