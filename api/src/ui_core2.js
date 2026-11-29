// Core, part 2.
export default `function pwField(label, getUser, onState) {
  const input = el('input', {
    type: 'password',
    name: 'password',
    autocomplete: 'new-password',
    'aria-describedby': 'pw-rules',
    maxlength: '128',
  });
  const tog = el(
    'button',
    {
      type: 'button',
      class: 'pwtog',
      'aria-pressed': 'false',
      onclick: () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        tog.textContent = show ? 'Hide' : 'Show';
        tog.setAttribute('aria-pressed', String(show));
      },
    },
    'Show',
  );
  const meter = el(
    'div',
    { class: 'meter', 'data-level': '0' },
    el('span'),
    el('span'),
    el('span'),
    el('span'),
    el('span'),
  );
  const mtxt = el('span', { class: 'mtxt' }, 'Strength: enter a password');
  const list = el('ul', { id: 'pw-rules', class: 'rules' });
  const brRow = el(
    'li',
    { class: 'rule', 'data-ok': '' },
    el('i', { 'aria-hidden': 'true' }),
    el('span', {}, 'Not found in known data breaches'),
    el('span', { class: 'sr' }),
  );
  let br = null,
    seq = 0;
  const self = { input, node: null, ok: () => false };
  const rowsEls = {};
  for (const r of pwRules('', '', COMMON)) {
    const li = el(
      'li',
      { class: 'rule', 'data-ok': '' },
      el('i', { 'aria-hidden': 'true' }),
      el('span', {}, r.label),
      el('span', { class: 'sr' }),
    );
    rowsEls[r.id] = li;
    list.append(li);
  }
  list.append(brRow);
  const update = async () => {
    const pw = input.value;
    const rs = pwRules(pw, getUser(), COMMON);
    const my = ++seq;
    for (const r of rs) rs_(rowsEls[r.id], pw ? (r.ok ? '1' : '0') : '');
    const all = rs.every((r) => r.ok);
    const met = rs.filter((r) => r.ok).length;
    let lvl = 0;
    if (pw) {
      lvl = Math.max(1, Math.min(4, Math.floor(met / 2)));
      if (all && pw.length >= 16) lvl = 5;
      else if (all) lvl = 4;
      if (!all && lvl > 3) lvl = 3;
    }
    meter.dataset.level = String(lvl);
    mtxt.textContent =
      'Strength: ' + (pw ? ['', 'very weak', 'weak', 'fair', 'good', 'strong'][lvl] : 'enter a password');
    br = null;
    rs_(brRow, '');
    brRow.lastChild.textContent = 'Not found in known data breaches';
    if (all) {
      brRow.lastChild.textContent = 'Checking known data breaches...';
      const b = await breached(pw);
      if (my !== seq) return;
      br = b;
      if (b === true) {
        rs_(brRow, '0');
        brRow.lastChild.textContent = 'This password appears in known data breaches. Choose another.';
      } else if (b === false) {
        rs_(brRow, '1');
        brRow.lastChild.textContent = 'Not found in known data breaches';
      } else {
        rs_(brRow, '2');
        brRow.lastChild.textContent = 'Breach check unavailable right now, the other rules still apply';
      }
    }
    self.good = all && br !== true && pw.length > 0;
    if (onState) onState(self.good);
  };
  input.addEventListener('input', update);
  self.update = update;
  self.ok = () => !!self.good;
  self.node = el(
    'div',
    { class: 'pwf' },
    el('label', {}, label, el('span', { class: 'pwrow' }, input, tog)),
    meter,
    mtxt,
    list,
  );
  return self;
}
let ME = {};
const mode = (auth, t) => {
  document.body.className = auth ? 'auth' : '';
  document.getElementById('ttl').textContent = t;
};
const nav = (active) => {
  const tabs = ['people', 'solutions'];
  if (ME.role === 'admin') tabs.push('categories', 'users', 'invitations', 'audit', 'birthdays');
  tabs.push('account');
  const n = el(
    'nav',
    { 'aria-label': 'Admin sections' },
    tabs.map((t) =>
      el(
        'button',
        { onclick: () => show(t), 'aria-current': t === active ? 'page' : null },
        t[0].toUpperCase() + t.slice(1),
      ),
    ),
    el(
      'button',
      {
        onclick: async () => {
          await api('POST', '/logout', {});
          login();
        },
      },
      'Log out',
    ),
  );
  setTimeout(() => {
    const a = n.querySelector('[aria-current=page]');
    if (a && n.scrollWidth > n.clientWidth) n.scrollTo({ left: Math.max(0, a.offsetLeft - 24) });
  }, 0);
  return n;
};
let TS = null;
function loadTurnstile(site, box) {
  return new Promise((res) => {
    const go = () => {
      TS = null;
      window.turnstile.render(box, {
        sitekey: site,
        callback: (t) => {
          TS = t;
        },
      });
      res();
    };
    if (window.turnstile) return go();
    const iv = setInterval(() => {
      if (window.turnstile) {
        clearInterval(iv);
        go();
      }
    }, 30);
    setTimeout(() => clearInterval(iv), 20000);
  });
}`;
