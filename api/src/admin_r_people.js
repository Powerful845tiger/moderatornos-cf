import { syncDiscord } from './sync.js';
import { J, now } from './admin_base.js';
import { adminOnly, all, first, run } from './admin_db.js';
import { PERSON, bad, clean, readDiscordId } from './admin_clean.js';

export function mountPeople(app) {
  app.get('/admin-api/people', async (c) =>
    J({
      data: await all(
        c.env,
        `select id, display_name, country_code, website, bio, joined_on, left_on, joined_precision, left_precision, use_discord_name, hide_discord_avatar, (discord_id is not null) as has_discord_id, discord_id, discord_username, hidden, (avatar_path is not null) as has_photo, avatar_path, (select group_concat(category_id) from category_person where person_id = people.id) as category_ids from people order by id`,
      ),
    }),
  );
  app.put('/admin-api/people/:id{[0-9]+}', async (c) => {
    let u, body;
    try {
      body = await c.req.json();
      u = clean(body, PERSON);
    } catch (e) {
      return bad(e);
    }
    if (body.joined_on && body.left_on && String(body.left_on) < String(body.joined_on))
      return J({ message: 'The left date is before the joined date. Check both dates.' }, 422);
    const r = await first(
      c.env,
      `update people set ${u.set.join(', ')}, updated_at = datetime('now') where id = ?${u.vals.length + 1} returning id`,
      ...u.vals,
      c.req.param('id'),
    );
    return r ? J({ ok: true }) : J({ message: 'Not found' }, 404);
  });
  app.post('/admin-api/people', async (c) => {
    let b, name, did;
    try {
      b = await c.req.json();
      name = typeof b.display_name === 'string' ? b.display_name.trim() : '';
      did = readDiscordId(b.discord_id);
    } catch (e) {
      return bad(e);
    }
    if (!name && !did) return J({ message: 'Enter a name, a Discord id, or both.' }, 422);
    if (name.length > 100) return J({ message: 'The name is longer than 100 characters.' }, 422);
    if (did && (await first(c.env, 'select id from people where discord_id = ?1', did)))
      return J({ message: 'That Discord id is already on the list.' }, 409);
    const lookup = !!(did && c.env.DISCORD_BOT_TOKEN);
    if (!name && !lookup) return J({ message: 'Discord lookup is not set up here, so enter a name.' }, 422);
    const row = await first(
      c.env,
      "insert into people (display_name, discord_id, created_at, updated_at) values (?1, ?2, datetime('now'), datetime('now')) returning id",
      name || 'New person',
      did,
    );
    let note = '';
    if (lookup) {
      await syncDiscord(c.env, 1, row.id);
      const d = await first(c.env, 'select discord_username, discord_global_name from people where id = ?1', row.id);
      const found = d.discord_global_name || d.discord_username;
      if (!name && !found) {
        await run(c.env, 'delete from people where id = ?1', row.id);
        return J({ message: 'Discord did not return that account. Check the id, or enter a name.' }, 422);
      }
      if (!name) await run(c.env, 'update people set display_name = ?2 where id = ?1', row.id, found);
      else if (!found) note = 'Added, but Discord did not return that id yet.';
    }
    return J({ ok: true, id: row.id, note }, 201);
  });
  app.post('/admin-api/people/sync', adminOnly, async (c) => {
    if (!c.env.DISCORD_BOT_TOKEN) return J({ message: 'Discord is not set up here (no bot token).' }, 422);
    return J({ ok: true, result: await syncDiscord(c.env, 10) });
  });
  app.put('/admin-api/people/:id{[0-9]+}/discord', async (c) => {
    let did;
    try {
      did = readDiscordId((await c.req.json()).discord_id);
    } catch (e) {
      return bad(e);
    }
    const id = Number(c.req.param('id'));
    const cur = await first(c.env, 'select id, discord_id from people where id = ?1', id);
    if (!cur) return J({ message: 'Not found' }, 404);
    if (did === cur.discord_id) return J({ ok: true, note: '' });
    if (did && (await first(c.env, 'select id from people where discord_id = ?1 and id <> ?2', did, id)))
      return J({ message: 'That Discord id is already on another person.' }, 409);
    await c.env.DB.batch([
      c.env.DB.prepare(
        "update people set discord_id = ?2, discord_synced_at = null, discord_avatar_hash = null, discord_avatar_path = null, discord_username = null, discord_global_name = null, updated_at = datetime('now') where id = ?1",
      ).bind(id, did),
      c.env.DB.prepare('delete from person_avatars where person_id = ?1').bind(id),
    ]);
    let note = '';
    if (did && c.env.DISCORD_BOT_TOKEN) {
      await syncDiscord(c.env, 1, id);
      const d = await first(c.env, 'select discord_username from people where id = ?1', id);
      if (!d.discord_username) note = 'Saved, but Discord did not return that id.';
    }
    return J({ ok: true, note });
  });
  app.put('/admin-api/people/:id{[0-9]+}/hidden', async (c) => {
    let b;
    try {
      b = await c.req.json();
    } catch (e) {
      return bad(e);
    }
    if (typeof b.hidden !== 'boolean') return J({ message: 'hidden must be true or false.' }, 422);
    const r = await first(
      c.env,
      "update people set hidden = ?2, updated_at = datetime('now') where id = ?1 returning id",
      Number(c.req.param('id')),
      b.hidden ? 1 : 0,
    );
    return r ? J({ ok: true }) : J({ message: 'Not found' }, 404);
  });
  app.delete('/admin-api/people/:id{[0-9]+}', adminOnly, async (c) => {
    const id = Number(c.req.param('id'));
    if (!(await first(c.env, 'select id from people where id = ?1', id))) return J({ message: 'Not found' }, 404);
    await c.env.DB.batch([
      c.env.DB.prepare('update birthdays set person_id = null where person_id = ?1').bind(id),
      c.env.DB.prepare('delete from category_person where person_id = ?1').bind(id),
      c.env.DB.prepare('delete from person_photos where person_id = ?1').bind(id),
      c.env.DB.prepare('delete from person_avatars where person_id = ?1').bind(id),
      c.env.DB.prepare('delete from people where id = ?1').bind(id),
    ]);
    return J({ ok: true });
  });
  app.get('/admin-api/categories', async (c) =>
    J({ data: await all(c.env, 'select id, name, slug, sort_order from categories order by sort_order, name') }),
  );
  app.put('/admin-api/people/:id{[0-9]+}/categories', async (c) => {
    const b = await c.req.json().catch(() => ({}));
    const id = Number(c.req.param('id'));
    if (!Array.isArray(b.ids) || b.ids.some((x) => !Number.isInteger(x)))
      return J({ message: 'ids must be a list of category ids' }, 422);
    if (!(await first(c.env, 'select 1 from people where id = ?1', id))) return J({ message: 'Not found' }, 404);
    const valid = new Set((await all(c.env, 'select id from categories')).map((r) => r.id));
    if (b.ids.some((x) => !valid.has(x))) return J({ message: 'Unknown category.' }, 422);
    await c.env.DB.batch([
      c.env.DB.prepare('delete from category_person where person_id = ?1').bind(id),
      ...[...new Set(b.ids)].map((cid) =>
        c.env.DB.prepare('insert into category_person (category_id, person_id) values (?1, ?2)').bind(cid, id),
      ),
      c.env.DB.prepare("update people set updated_at = datetime('now') where id = ?1").bind(id),
    ]);
    return J({ ok: true });
  });
}
