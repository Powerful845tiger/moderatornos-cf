// Admin views, part 4.
export default `function invList(rows) {
  const f = el(
    'form',
    {
      onsubmit: async (e) => {
        e.preventDefault();
        try {
          const r = await api('POST', '/invitations', {
            label: f.label.value,
            role: f.role.value,
            expires_in_days: Number(f.days.value || 7),
          });
          await show('invitations');
          showLink(r.link, f.label.value);
        } catch (x) {
          say(x.message, true);
        }
      },
    },
    el('h2', { class: 'h3' }, 'New invitation'),
    field('Label', txt('label', '')),
    field(
      'Role',
      sel(
        'role',
        [
          ['editor', 'editor'],
          ['admin', 'admin'],
        ],
        'editor',
      ),
    ),
    field(
      'Valid for',
      sel(
        'days',
        [
          ['1', '1 day'],
          ['7', '7 days'],
          ['30', '30 days'],
        ],
        '7',
      ),
    ),
    el('button', {}, 'Create link'),
  );
  const showLink = (l, who) =>
    linkBox('Invitation link' + (who ? ' for ' + who : '') + '. Send it only to the invited person.', l);
  app.append(
    el(
      'table',
      {},
      el(
        'tr',
        {},
        ['ID', 'Label', 'Role', 'Status', 'Actions'].map((h) =>
          el('th', {}, h === 'Actions' ? el('span', { class: 'sr' }, h) : h),
        ),
      ),
      rows.map((i) => {
        const open = !i.used_at && i.expires_at > Date.now() / 1000;
        return el(
          'tr',
          {},
          el('td', {}, i.id),
          el('td', { class: 'cut' }, i.label ?? ''),
          el('td', {}, i.role),
          el('td', {}, i.used_at ? 'used by ' + (i.used_by ?? 'a deleted user') : open ? 'open' : 'expired'),
          el(
            'td',
            {},
            open
              ? el(
                  'button',
                  {
                    'aria-label': 'Show link for invitation ' + (i.label || i.id),
                    onclick: async () => {
                      try {
                        showLink((await api('GET', '/invitations/' + i.id + '/link')).link, i.label);
                      } catch (x) {
                        say(x.message, true);
                      }
                    },
                  },
                  'Show link',
                )
              : '',
            el(
              'button',
              {
                class: 'danger',
                'aria-label': 'Delete invitation ' + (i.label || i.id),
                onclick: async () => {
                  if (
                    !(await confirmBox(
                      'Delete invitation ' + (i.label || '#' + i.id) + '?',
                      'The link stops working.',
                      'Delete invitation',
                      true,
                    ))
                  )
                    return;
                  try {
                    await api('DELETE', '/invitations/' + i.id, {});
                    await show('invitations');
                    say('Invitation deleted');
                  } catch (x) {
                    say(x.message, true);
                  }
                },
              },
              'Delete',
            ),
          ),
        );
      }),
    ),
    f,
  );
}
function auditText(r) {
  const m = r.method,
    p = String(r.path).replace('/admin-api', '');
  let x;
  const T = [
    [/^\\/people\\/sync$/, { POST: 'Ran the Discord sync' }],
    [/^\\/categories\\/order$/, { PUT: 'Changed the order of the categories' }],
    [/^\\/people$/, { POST: 'Added a person' }],
    [/^\\/people\\/(\\d+)\\/hidden$/, { PUT: 'Hid or showed person #' }],
    [/^\\/people\\/(\\d+)\\/discord$/, { PUT: 'Changed the Discord id of person #' }],
    [/^\\/people\\/(\\d+)\\/photo$/, { PUT: 'Changed the photo of person #', DELETE: 'Removed the photo of person #' }],
    [/^\\/people\\/(\\d+)\\/categories$/, { PUT: 'Changed the categories of person #' }],
    [/^\\/people\\/(\\d+)$/, { PUT: 'Edited person #', DELETE: 'Deleted person #' }],
    [/^\\/solutions\\/(\\d+)\\/revisions\\/(\\d+)\\/restore$/, { POST: 'Restored an older version of solution #' }],
    [/^\\/solutions\\/(\\d+)$/, { PUT: 'Edited solution #', DELETE: 'Deleted solution #' }],
    [/^\\/categories\\/(\\d+)$/, { PUT: 'Edited category #', DELETE: 'Deleted category #' }],
    [/^\\/users\\/(\\d+)\\/reset-link$/, { POST: 'Created a password reset link for user #' }],
    [/^\\/users\\/(\\d+)$/, { PUT: 'Changed the role of user #', DELETE: 'Deleted user #' }],
    [/^\\/invitations\\/(\\d+)$/, { DELETE: 'Deleted invitation #' }],
    [/^\\/birthdays\\/(\\d+)$/, { PUT: 'Edited birthday #', DELETE: 'Deleted birthday #' }],
  ];
  for (const [re, mm] of T) {
    const g = re.exec(p);
    if (g && mm[m]) return mm[m] + (g[1] ?? '');
  }
  const S = {
    'POST /solutions': 'Created a solution',
    'POST /categories': 'Added a category',
    'POST /invitations': 'Created an invitation',
    'POST /birthdays': 'Added a birthday',
    'POST /images': 'Uploaded an image',
    'POST /me/password': 'Changed own password',
    'POST /2fa/setup': 'Started two-factor setup',
    'POST /2fa/enable': 'Turned on two-factor sign-in',
    'POST /2fa/disable': 'Turned off two-factor sign-in',
    'POST /accept': 'Accepted an invitation',
    'POST /reset': 'Reset a password',
  };
  return S[m + ' ' + p] || m + ' ' + p;
}
const pad2 = (n) => String(n).padStart(2, '0');
const fmtWhen = (ts) => {
  const d = new Date(ts * 1000);
  return (
    pad2(d.getDate()) +
    '/' +
    pad2(d.getMonth() + 1) +
    '/' +
    d.getFullYear() +
    ' ' +
    pad2(d.getHours()) +
    ':' +
    pad2(d.getMinutes())
  );
};
function auditList(rows) {
  const PAGE = 50;
  const row = (r) =>
    el(
      'tr',
      {},
      el('td', {}, fmtWhen(r.ts)),
      el('td', { class: 'wrap' }, r.username),
      el('td', { class: 'wrap' }, auditText(r)),
      el('td', { class: 'wrap' }, (r.fields ?? '').split(',').filter(Boolean).join(', ')),
      el('td', {}, r.status < 300 ? 'Done' : 'Failed'),
    );
  const t = el(
    'table',
    { class: 'audit' },
    el(
      'tr',
      {},
      ['When', 'User', 'What happened', 'Fields changed', 'Result'].map((h) => el('th', {}, h)),
    ),
  );
  let shown = 0;
  const info = el('p', { class: 'mut', 'aria-live': 'polite' });
  const more = el('button', { type: 'button' }, '');
  const draw = () => {
    const next = Math.min(rows.length, shown + PAGE);
    rows.slice(shown, next).forEach((r) => t.append(row(r)));
    shown = next;
    const left = rows.length - shown;
    info.textContent = rows.length
      ? 'Showing ' + shown + ' of ' + rows.length + ' actions.'
      : 'No actions recorded yet.';
    more.hidden = left <= 0;
    more.textContent = 'Show ' + Math.min(PAGE, left) + ' more';
  };
  more.onclick = () => {
    const first = shown;
    draw();
    const r = t.rows[first + 1];
    if (r) {
      r.tabIndex = -1;
      r.focus({ preventScroll: true });
    }
  };
  draw();
  app.append(
    el('p', { class: 'mut' }, 'The last 200 actions. Times are in your local time, day/month/year.'),
    t,
    info,
    more,
  );
}
function qrSvg(rows) {
  if (!rows || !rows.length) return '';
  const n = rows.length,
    NS = 'http://www.w3.org/2000/svg',
    s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 ' + (n + 2) + ' ' + (n + 2));
  s.setAttribute('class', 'qr');
  s.setAttribute('role', 'img');
  s.setAttribute('aria-label', 'QR code with the authenticator secret. The same secret is written below.');
  s.setAttribute('shape-rendering', 'crispEdges');
  const p = document.createElementNS(NS, 'path');
  let d = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < n; x++) if (row[x] === '1') d += 'M' + (x + 1) + ' ' + (y + 1) + 'h1v1h-1z';
  });
  p.setAttribute('d', d);
  p.setAttribute('fill', '#000');
  s.append(p);
  return s;
}`;
