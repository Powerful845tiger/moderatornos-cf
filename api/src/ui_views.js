// Admin views: tabs, people, categories, users, invitations, audit, account, style guide.
export default `async function show(tab) {
  CUR = tab;
  if (location.hash !== '#' + tab) history.pushState(null, '', '#' + tab);
  mode(false, 'Admin');
  try {
    const d = await api('GET', '/' + (tab === 'account' ? 'me' : tab));
    app.replaceChildren(nav(tab));
    const nm = tab[0].toUpperCase() + tab.slice(1);
    const h1 = document.getElementById('ttl');
    if (h1) {
      h1.textContent = nm;
      h1.tabIndex = -1;
      document.title = nm + ' | Moderatornos admin';
      setTimeout(() => h1.focus({ preventScroll: true }), 0);
    }
    const wrapT = () => {
      for (const t of app.querySelectorAll('table')) {
        if (t.parentElement.classList.contains('tw')) continue;
        const w = el('div', {
          class: 'tw',
          tabindex: '0',
          role: 'region',
          'aria-label': (nm0(t) || 'Table') + ', scrolls sideways when narrow',
        });
        t.replaceWith(w);
        w.append(t);
      }
    };
    if (tab === 'people') {
      CATS = (await api('GET', '/categories')).data;
      peopleList(d.data);
    } else if (tab === 'solutions') solList(d.data);
    else if (tab === 'categories') catList(d.data);
    else if (tab === 'users') userList(d.data);
    else if (tab === 'invitations') invList(d.data);
    else if (tab === 'audit') auditList(d.data);
    else if (tab === 'birthdays') birthdayList(d.data);
    else accountView(d);
    wrapT();
  } catch (x) {
    if (x.status === 401) login();
    else say(x.message, true);
  }
}
let CATS = [];
function peopleList(rows) {
  const ptbl = el(
    'table',
    {},
    el(
      'tr',
      {},
      ['ID', 'Name', 'Country', 'Joined', 'Photo', 'On site', 'Actions'].map((h) =>
        el('th', {}, h === 'Actions' ? el('span', { class: 'sr' }, h) : h),
      ),
    ),
    rows.map((p) =>
      el(
        'tr',
        {},
        el('td', {}, p.id),
        el('td', {}, p.display_name),
        el('td', {}, p.country_code ?? ''),
        el('td', {}, p.joined_on ?? ''),
        el('td', {}, p.has_photo ? 'yes' : ''),
        el('td', {}, p.hidden ? el('span', { class: 'badge' }, 'Hidden') : 'Shown'),
        el('td', {}, el('button', { 'aria-label': 'Edit ' + p.display_name, onclick: () => personForm(p) }, 'Edit')),
      ),
    ),
  );
  const addBtn = el(
    'button',
    {
      type: 'button',
      onclick: async () => {
        const rr = await formBox(
          'Add person',
          [
            { label: 'Name (optional when you enter a Discord id)', value: '', name: 'name' },
            { label: 'Discord id (optional, 17 to 20 digits)', value: '', name: 'discord_id' },
          ],
          'Add person',
        );
        if (!rr) return;
        try {
          const r = await api('POST', '/people', { display_name: rr[0] || null, discord_id: rr[1] || null });
          const pl = (await api('GET', '/people')).data;
          await show('people');
          say(r.note || 'Person added. Choose a category so they show on the site.', !!r.note);
          const np = pl.find((x) => x.id === r.id);
          if (np) personForm(np);
        } catch (x) {
          say(x.message, true);
        }
      },
    },
    'Add person',
  );
  const nd = rows.filter((p) => p.has_discord_id).length;
  const syncBtn = el(
    'button',
    {
      type: 'button',
      onclick: async () => {
        if (!nd) {
          say('No one has a Discord id yet.', true);
          return;
        }
        syncBtn.disabled = true;
        syncBtn.textContent = 'Syncing...';
        syncBtn.setAttribute('aria-busy', 'true');
        let ok = 0,
          miss = 0,
          fail = 0;
        try {
          for (let i = 0; i < Math.ceil(nd / 10); i++) {
            const r = (await api('POST', '/people/sync', {})).result;
            const m = /(\\d+) synced, (\\d+) not found, (\\d+) failed/.exec(r);
            if (m) {
              ok += Number(m[1]);
              miss += Number(m[2]);
              fail += Number(m[3]);
            }
          }
          await show('people');
          say('Discord sync done: ' + ok + ' updated, ' + miss + ' not found, ' + fail + ' failed.', !!(miss || fail));
        } catch (x) {
          say(x.message, true);
          syncBtn.disabled = false;
          syncBtn.textContent = 'Sync Discord now';
          syncBtn.removeAttribute('aria-busy');
        }
      },
    },
    'Sync Discord now',
  );
  app.append(
    el('div', { class: 'actions' }, addBtn, ME.role === 'admin' ? syncBtn : ''),
    filterBox(ptbl, 'Search people by name or country'),
    ptbl,
  );
}`;
