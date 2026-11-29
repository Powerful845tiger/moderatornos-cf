// Admin views, part 3.
export default `function catList(rows) {
  const f = el(
    'form',
    {
      onsubmit: async (e) => {
        e.preventDefault();
        try {
          await api('POST', '/categories', {
            name: f.name.value,
            slug: f.slug.value,
            sort_order: Number(f.sort_order.value || 0),
          });
          await show('categories');
          say('Added');
        } catch (x) {
          say(x.message, true);
        }
      },
    },
    el('h2', { class: 'h3' }, 'Add category'),
    field('Name', txt('name', '')),
    field('Slug', txt('slug', '')),
    field('Sort order', txt('sort_order', '0')),
    el('button', {}, 'Add'),
  );
  app.append(
    el(
      'table',
      {},
      el(
        'tr',
        {},
        ['ID', 'Name', 'Slug', 'Order', 'Move', 'Actions'].map((h) =>
          el('th', {}, h === 'Actions' ? el('span', { class: 'sr' }, h) : h),
        ),
      ),
      rows.map((c) =>
        el(
          'tr',
          {},
          el('td', {}, c.id),
          el('td', {}, c.name),
          el('td', {}, c.slug),
          el('td', {}, c.sort_order),
          el(
            'td',
            {},
            ['Up', 'Down'].map((dir) => {
              const i = rows.indexOf(c),
                j = dir === 'Up' ? i - 1 : i + 1;
              return el(
                'button',
                {
                  'aria-label': 'Move ' + c.name + ' ' + dir.toLowerCase(),
                  disabled: j < 0 || j >= rows.length,
                  onclick: async () => {
                    const ids = rows.map((x) => x.id);
                    ids.splice(j, 0, ids.splice(i, 1)[0]);
                    try {
                      await api('PUT', '/categories/order', { ids });
                      await show('categories');
                      const nb =
                        [...document.querySelectorAll('button')].find(
                          (b) =>
                            b.getAttribute('aria-label') === 'Move ' + c.name + ' ' + dir.toLowerCase() && !b.disabled,
                        ) ||
                        [...document.querySelectorAll('button')].find(
                          (b) =>
                            b.getAttribute('aria-label') === 'Move ' + c.name + ' ' + (dir === 'Up' ? 'down' : 'up') &&
                            !b.disabled,
                        );
                      if (nb) setTimeout(() => nb.focus(), 80);
                      say('Moved ' + c.name + ' ' + dir.toLowerCase());
                    } catch (x) {
                      say(x.message, true);
                    }
                  },
                },
                dir,
              );
            }),
          ),
          el(
            'td',
            {},
            el(
              'button',
              {
                'aria-label': 'Rename ' + c.name,
                onclick: async () => {
                  const rr = await formBox(
                    'Rename category',
                    [
                      { label: 'Name', value: c.name, name: 'name' },
                      { label: 'Slug (lowercase letters, numbers, dashes)', value: c.slug, name: 'slug' },
                    ],
                    'Save',
                  );
                  if (!rr) return;
                  const name = rr[0],
                    slug = rr[1];
                  try {
                    await api('PUT', '/categories/' + c.id, { name, slug, sort_order: c.sort_order });
                    await show('categories');
                    say('Renamed to ' + name);
                  } catch (x) {
                    say(x.message, true);
                  }
                },
              },
              'Rename',
            ),
            el(
              'button',
              {
                class: 'danger',
                'aria-label': 'Delete category ' + c.name,
                onclick: async () => {
                  if (
                    !(await confirmBox(
                      'Delete category ' + c.name + '?',
                      'A category can only be deleted when no one is in it. If people are still in it, move them to another category first.',
                      'Delete category',
                      true,
                    ))
                  )
                    return;
                  try {
                    await api('DELETE', '/categories/' + c.id, {});
                    await show('categories');
                  } catch (x) {
                    say(x.message, true);
                  }
                },
              },
              'Delete',
            ),
          ),
        ),
      ),
    ),
    f,
  );
}
function userList(rows) {
  app.append(
    el(
      'table',
      {},
      el(
        'tr',
        {},
        ['ID', 'Username', 'Role', '2FA', 'Actions'].map((h) =>
          el('th', {}, h === 'Actions' ? el('span', { class: 'sr' }, h) : h),
        ),
      ),
      rows.map((u) =>
        el(
          'tr',
          {},
          el('td', {}, u.id),
          el('td', {}, u.username),
          el('td', {}, u.role),
          el('td', {}, u.totp_enabled ? 'on' : 'off'),
          el(
            'td',
            {},
            el(
              'button',
              {
                'aria-label': 'Reset link for ' + u.username,
                onclick: async () => {
                  try {
                    const r = await api('POST', '/users/' + u.id + '/reset-link', {});
                    linkBox(
                      'One-time password reset link for ' +
                        r.username +
                        ' (valid ' +
                        r.expires_in_hours +
                        ' hours, works once). Send it only to them.',
                      r.link,
                    );
                  } catch (x) {
                    say(x.message, true);
                  }
                },
              },
              'Reset link',
            ),
            u.username === ME.username
              ? el('span', { class: 'mut' }, ' This is you')
              : el(
                  'button',
                  {
                    'aria-label': (u.role === 'admin' ? 'Make editor: ' : 'Make admin: ') + u.username,
                    onclick: async () => {
                      const nr = u.role === 'admin' ? 'editor' : 'admin';
                      if (
                        !(await confirmBox(
                          'Make ' + u.username + ' ' + nr + '?',
                          nr === 'admin'
                            ? 'Admins can manage users, invitations, categories, birthdays and the audit log.'
                            : 'Editors can edit people and solutions only.',
                          'Make ' + nr,
                        ))
                      )
                        return;
                      try {
                        await api('PUT', '/users/' + u.id, { role: nr });
                        await show('users');
                        say(u.username + ' is now ' + nr);
                      } catch (x) {
                        say(x.message, true);
                      }
                    },
                  },
                  u.role === 'admin' ? 'Make editor' : 'Make admin',
                ),
            u.username === ME.username
              ? ''
              : el(
                  'button',
                  {
                    class: 'danger',
                    'aria-label': 'Delete user ' + u.username,
                    onclick: async () => {
                      if (
                        !(await confirmBox(
                          'Delete user ' + u.username + '?',
                          'They can no longer sign in.',
                          'Delete user',
                          true,
                        ))
                      )
                        return;
                      try {
                        await api('DELETE', '/users/' + u.id, {});
                        await show('users');
                        say('User deleted');
                      } catch (x) {
                        say(x.message, true);
                      }
                    },
                  },
                  'Delete',
                ),
          ),
        ),
      ),
    ),
  );
}`;
