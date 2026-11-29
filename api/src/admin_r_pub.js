import { PAGE, APP_JS } from './adminui.js';
import THEME_JS from './ui_theme.js';
import { BIRTHDAYS_JS } from './birthdaysui.js';
import { imageOrigin, siteUrl } from './config.js';
import EDITOR_JS from './editorjs.js';
import { J, UI, onSite, page } from './admin_base.js';
import { hibpRange } from './admin_pw.js';
import { rateOk } from './admin_db.js';

export function mountPub(app) {
  app.get(
    '/up',
    () => new Response('OK', { headers: { 'cache-control': 'no-store', 'content-type': 'text/plain; charset=UTF-8' } }),
  );
  app.get('/admin/login', () => new Response(null, { status: 302, headers: { location: '/admin' } }));
  app.get(
    '/favicon.ico',
    () => new Response(null, { status: 204, headers: { 'cache-control': 'public, max-age=86400' } }),
  );
  app.get('/admin', (c) =>
    onSite(c) || c.env.NO_REDIRECT
      ? UI(page(c.env.TURNSTILE_SITEKEY, c.env.TURNSTILE_SECRET), 'text/html; charset=utf-8')
      : new Response(null, { status: 302, headers: { location: `${siteUrl()}/admin`, 'cache-control': 'no-store' } }),
  );
  app.get('/admin-api/pw-range/:p{[0-9A-Fa-f]{5}}', async (c) => {
    if (!(await rateOk(c.env, 'pwr:' + (c.req.header('cf-connecting-ip') ?? 'x'), 60, 60)))
      return J({ message: 'Too many checks. Wait a minute.' }, 429);
    const t = await hibpRange(c.req.param('p').toUpperCase());
    return t === null
      ? J({ unavailable: true })
      : J({
          lines: t
            .split('\n')
            .map((l) => l.trim())
            .filter((l) => l && !/:0$/.test(l)),
        });
  });
  app.get('/admin/editor.js', () => UI(EDITOR_JS, 'text/javascript; charset=utf-8'));
  app.get('/admin/theme.js', () => UI(THEME_JS, 'text/javascript; charset=utf-8'));
  app.get('/admin/app.js', () => UI(APP_JS + BIRTHDAYS_JS, 'text/javascript; charset=utf-8'));
}
