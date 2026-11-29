import { configure } from './config.js';
import { syncDiscord } from './sync.js';
import { postReminders } from './reminders.js';
import { bumpVersion } from './cache.js';

export const scheduled = (event, env, ctx) =>
  ctx.waitUntil(
    (async () => {
      configure(env, 'https://localhost');
      // Each job is wrapped separately so one failing does not stop the other.
      try {
        const r = await syncDiscord(env);
        await bumpVersion(env);
        console.log(r);
      } catch (e) {
        console.log('discord sync failed', e.message);
      }
      try {
        const r = await postReminders(env, { now: env.BIRTHDAY_NOW ? new Date(env.BIRTHDAY_NOW) : new Date() });
        console.log(
          'birthday reminders',
          JSON.stringify({
            date: r.date,
            posted: r.posted,
            skipped: r.skipped,
            today: r.today.length,
            tomorrow: r.tomorrow.length,
          }),
        );
      } catch (e) {
        console.log('birthday reminders failed', e.message);
      }
    })(),
  );
