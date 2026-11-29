import { Hono } from 'hono';
import { configure, siteUrl } from './config.js';
import { syncDiscord } from './sync.js';
import { cacheMiddleware, bumpVersion } from './cache.js';
import { mountAdmin } from './admin.js';
import { q, json, notFound } from './api_db.js';
import { mountPeopleApi } from './api_r_people.js';
import { mountSolutionsApi } from './api_r_sol.js';
import { scheduled } from './api_cron.js';

const app = new Hono();
app.use('/api/*', cacheMiddleware);
mountPeopleApi(app);
mountSolutionsApi(app);

app.post('/api/discord-sync', async (c) => {
  const secret = c.env.DISCORD_SYNC_TOKEN ?? '';
  const given = c.req.header('X-Sync-Token') ?? '';
  const eq = secret.length >= 24 && secret.length === given.length && [...secret].every((ch, i) => ch === given[i]);
  if (!eq) return notFound('');
  const result = await syncDiscord(c.env);
  await bumpVersion(c.env);
  return json({ ok: !/ 0 synced, 0 not found, [1-9]/.test(result), result });
});

mountAdmin(app, q);
app.notFound((c) =>
  /text\/html/.test(c.req.header('accept') ?? '') && !/^\/(api|admin-api|storage)\//.test(new URL(c.req.url).pathname)
    ? new Response(null, {
        status: 302,
        headers: { location: siteUrl() + new URL(c.req.url).pathname, 'cache-control': 'no-store' },
      })
    : notFound(`The route ${new URL(c.req.url).pathname.replace(/^\//, '')} could not be found.`),
);
app.onError((e, c) => {
  console.error(e.message);
  return json({ message: 'Server Error' }, 500);
});

export default {
  fetch(request, env, ctx) {
    configure(env, request.url);
    return app.fetch(request, env, ctx);
  },
  scheduled,
};
