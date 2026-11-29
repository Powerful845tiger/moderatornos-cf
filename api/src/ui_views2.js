// Admin views, part 2.
export default `function personForm(p) {
  const have = new Set(
    String(p.category_ids ?? '')
      .split(',')
      .filter(Boolean)
      .map(Number),
  );
  const cats = el(
    'div',
    {},
    CATS.map((c) => {
      const i = el('input', { type: 'checkbox', 'data-cat': c.id });
      i.checked = have.has(c.id);
      return el('label', {}, i, ' ' + c.name);
    }),
  );
  const prev = el('img', {
    alt: '',
    width: 96,
    height: 96,
    src: p.avatar_path ? '/storage/avatars/' + p.avatar_path.split('/').slice(1).join('/') : '',
  });
  if (!p.has_photo) prev.hidden = true;
  const file = el('input', {
    type: 'file',
    'aria-label': 'Photo file (PNG, JPEG, GIF or WebP, up to 1 MB)',
    accept: 'image/png,image/jpeg,image/gif,image/webp',
  });
  file.onchange = () => {
    const f = file.files[0];
    fieldErr(file, '');
    if (f && f.size > 1048576) {
      fieldErr(
        file,
        'This photo is ' + (f.size / 1048576).toFixed(1) + ' MB. The limit is 1 MB. Choose a smaller one.',
      );
      file.value = '';
      return;
    }
    if (f) {
      prev.src = URL.createObjectURL(f);
      prev.hidden = false;
    }
  };
  const saveBtn = el('button', {}, 'Save');
  let dirty = false;
  const f = el(
    'form',
    {
      class: 'cols',
      oninput: () => {
        dirty = true;
      },
      onsubmit: async (e) => {
        e.preventDefault();
        const b = {};
        for (const n of [
          'display_name',
          'country_code',
          'website',
          'bio',
          'joined_on',
          'left_on',
          'joined_precision',
          'left_precision',
        ])
          b[n] = val(f, n);
        for (const n of ['use_discord_name', 'hide_discord_avatar']) b[n] = val(f, n);
        const did = val(f, 'discord_id');
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';
        try {
          const pf = file.files[0];
          if (pf) {
            if (pf.size > 1048576) {
              fieldErr(
                file,
                'This photo is ' + (pf.size / 1048576).toFixed(1) + ' MB. The limit is 1 MB. Nothing was saved.',
              );
              file.focus();
              return;
            }
            const r = await fetch('/admin-api/people/' + p.id + '/photo', {
              method: 'PUT',
              headers: { 'content-type': pf.type },
              body: pf,
              credentials: 'same-origin',
            });
            if (!r.ok) {
              const m = (await r.json().catch(() => ({}))).message || 'Photo upload failed';
              fieldErr(file, m + ' Nothing else was saved.');
              file.focus();
              return;
            }
          }
          await api('PUT', '/people/' + p.id, b);
          let dnote = '';
          if (did !== (p.discord_id ?? null))
            dnote = (await api('PUT', '/people/' + p.id + '/discord', { discord_id: did })).note || '';
          const ids = [...cats.querySelectorAll('input')]
            .filter((i) => i.checked)
            .map((i) => Number(i.getAttribute('data-cat')));
          await api('PUT', '/people/' + p.id + '/categories', { ids });
          await show('people');
          say(dnote || 'Saved ' + (b.display_name || ''), !!dnote);
        } catch (x) {
          say(x.message, true);
        } finally {
          saveBtn.disabled = false;
          saveBtn.textContent = 'Save';
        }
      },
    },
    el('h2', {}, 'Edit person ' + p.id),
    field('Display name', txt('display_name', p.display_name)),
    field('Country code (2 letters, e.g. NL)', txt('country_code', p.country_code)),
    field('Website', txt('website', p.website)),
    field('Bio', area('bio', p.bio)),
    field('Joined', txt('joined_on', p.joined_on, 'date')),
    field(
      'Joined precision',
      sel(
        'joined_precision',
        [
          ['', ''],
          ['day', 'day'],
          ['month', 'month'],
          ['year', 'year'],
        ],
        p.joined_precision,
      ),
    ),
    field('Left', txt('left_on', p.left_on, 'date')),
    field(
      'Left precision',
      sel(
        'left_precision',
        [
          ['', ''],
          ['day', 'day'],
          ['month', 'month'],
          ['year', 'year'],
        ],
        p.left_precision,
      ),
    ),
    field('Discord id (17 to 20 digits, leave empty for none)', txt('discord_id', p.discord_id)),
    field('Show Discord name instead', chk('use_discord_name', p.use_discord_name)),
    field('Hide Discord avatar', chk('hide_discord_avatar', p.hide_discord_avatar)),
    el('h3', {}, 'Categories'),
    cats,
    el('h3', {}, 'Photo (PNG, JPEG, GIF or WebP, up to 1 MB)'),
    el('div', {}, prev, file),
    p.has_photo
      ? el(
          'button',
          {
            type: 'button',
            onclick: async () => {
              if (!(await confirmBox('Remove the uploaded photo?', '', 'Remove photo', true))) return;
              try {
                await api('DELETE', '/people/' + p.id + '/photo', {});
                await show('people');
                say('Photo removed');
              } catch (x) {
                say(x.message, true);
              }
            },
          },
          'Remove photo',
        )
      : '',
    el('h3', {}, 'On the public site'),
    el(
      'p',
      {},
      p.hidden
        ? 'This person is hidden from the public site. Their details are kept.'
        : 'This person is shown on the public site once they are in a category.',
    ),
    el(
      'div',
      { class: 'actions' },
      el(
        'button',
        {
          type: 'button',
          onclick: async () => {
            if (
              !p.hidden &&
              !(await confirmBox(
                'Hide ' + p.display_name + ' from the public site?',
                'They disappear from the people list and their page. Nothing is deleted, and you can show them again at any time.',
                'Hide from site',
                true,
              ))
            )
              return;
            try {
              await api('PUT', '/people/' + p.id + '/hidden', { hidden: !p.hidden });
              await show('people');
              say(p.hidden ? 'Shown on the site again' : 'Hidden from the site');
            } catch (x) {
              say(x.message, true);
            }
          },
        },
        p.hidden ? 'Show on site' : 'Hide from site',
      ),
      ME.role === 'admin'
        ? el(
            'button',
            {
              type: 'button',
              class: 'danger',
              onclick: async () => {
                if (
                  !(await confirmBox(
                    'Delete ' + p.display_name + ' permanently?',
                    'This removes the person, their photo and their category links. It cannot be undone. A birthday entry linked to them stays, without the link. To only take them off the site, use Hide instead.',
                    'Delete permanently',
                    true,
                  ))
                )
                  return;
                try {
                  await api('DELETE', '/people/' + p.id, {});
                  await show('people');
                  say('Deleted ' + p.display_name);
                } catch (x) {
                  say(x.message, true);
                }
              },
            },
            'Delete permanently',
          )
        : '',
    ),
    el(
      'div',
      { class: 'actions bar' },
      saveBtn,
      el(
        'button',
        {
          type: 'button',
          onclick: async () => {
            if (
              dirty &&
              !(await confirmBox(
                'Discard your changes?',
                'You changed this person and have not saved.',
                'Discard changes',
                true,
              ))
            )
              return;
            show('people');
          },
        },
        'Cancel',
      ),
    ),
  );
  app.replaceChildren(nav('people'), f);
}`;
