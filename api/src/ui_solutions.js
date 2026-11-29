// Solutions: list, diff, image upload, tags, revisions, editor form.
export default `function lineDiff(a, b) {
  const NL = String.fromCharCode(10);
  const norm = (t) =>
    (t || '')
      .split(NL)
      .map((l) => l.trim().replace(/[ 	]+/g, ' '))
      .map((l) => (/^[|: -]+$/.test(l) && l.includes('-') ? '|---|' : l.replace(/ ?[|] ?/g, '|')))
      .filter((l) => l !== '');
  const A = norm(a),
    B = norm(b);
  const n = A.length,
    m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const left = [],
    right = [];
  let i = 0,
    j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && A[i] === B[j]) {
      left.push({ t: A[i], k: '' });
      right.push({ t: B[j], k: '' });
      i++;
      j++;
    } else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) {
      left.push({ t: '', k: 'pad' });
      right.push({ t: B[j], k: 'add' });
      j++;
    } else {
      left.push({ t: A[i], k: 'del' });
      right.push({ t: '', k: 'pad' });
      i++;
    }
  }
  return { left, right, changed: left.some((x) => x.k) || right.some((x) => x.k) };
}
function diffView(title, oldV, curV) {
  const FIELDS = [
    ['title', 'Title'],
    ['slug', 'Slug'],
    ['edition', 'Edition'],
    ['versions', 'Versions'],
    ['last_verified_on', 'Last verified'],
    ['symptoms', 'Symptoms'],
    ['cause', 'Cause'],
    ['fix', 'Fix'],
    ['article', 'Article'],
    ['meta_description', 'Meta description'],
    ['social_image', 'Social image'],
    ['is_published', 'Published'],
    ['tags', 'Tags'],
  ];
  const wrap = el('div', { class: 'diff' }, el('div', { class: 'diffhead' }, el('strong', {}, title)));
  let any = false;
  for (const [k, lab] of FIELDS) {
    const norm = (v) =>
      k === 'tags' ? (v || []).join(', ') : k === 'is_published' ? (v ? 'yes' : 'no') : v == null ? '' : String(v);
    const d = lineDiff(norm(oldV[k]), norm(curV[k]));
    if (!d.changed) continue;
    any = true;
    const col = (rows) =>
      el(
        'div',
        { class: 'dcol' },
        rows.map((r) => el('div', { class: 'dl ' + r.k }, r.t || String.fromCharCode(160))),
      );
    wrap.append(
      el(
        'div',
        { class: 'dfield' },
        el('div', { class: 'dname' }, lab),
        el(
          'div',
          { class: 'dcols' },
          el('div', {}, el('div', { class: 'dh' }, 'This version'), col(d.left)),
          el('div', {}, el('div', { class: 'dh' }, 'Current editor'), col(d.right)),
        ),
      ),
    );
  }
  if (!any) wrap.append(el('p', { class: 'mut' }, 'No differences from the current editor content.'));
  return wrap;
}
function filterBox(tbl, ph) {
  const i = el('input', { type: 'search', placeholder: ph, 'aria-label': ph, class: 'fbox' });
  const note = el('span', { class: 'fnote', role: 'status' });
  i.oninput = () => {
    const q = i.value.trim().toLowerCase();
    let n = 0,
      tot = 0;
    for (const r of tbl.querySelectorAll('tr')) {
      if (r.querySelector('th')) continue;
      tot++;
      const hit = !q || r.textContent.toLowerCase().includes(q);
      r.hidden = !hit;
      if (hit) n++;
    }
    note.textContent = q ? (n ? n + ' of ' + tot + ' shown' : 'No results') : '';
  };
  return el('div', { class: 'fwrap' }, i, note);
}
function solList(rows) {
  const tbl = el(
    'table',
    {},
    el(
      'tr',
      {},
      ['ID', 'Title', 'Edition', 'Published', 'Actions'].map((h) =>
        el('th', {}, h === 'Actions' ? el('span', { class: 'sr' }, h) : h),
      ),
    ),
    rows.map((s) =>
      el(
        'tr',
        {},
        el('td', {}, s.id),
        el('td', { class: 'cut' }, s.title + ' ' + s.slug),
        el('td', {}, s.edition),
        el(
          'td',
          {},
          el('span', { class: 'badge', 'data-on': s.is_published ? '1' : '0' }, s.is_published ? 'Published' : 'Draft'),
        ),
        el(
          'td',
          {},
          el(
            'button',
            {
              'aria-label': 'Edit ' + s.title,
              onclick: async () => {
                try {
                  const d = await api('GET', '/solutions/' + s.id);
                  solForm(d.data);
                } catch (x) {
                  say(x.message, true);
                }
              },
            },
            'Edit',
          ),
        ),
      ),
    ),
  );
  for (const r of tbl.querySelectorAll('tr')) {
    const td = r.children[1];
    if (td && td.tagName === 'TD') {
      const sl = td.textContent;
      td.textContent = sl.slice(0, sl.lastIndexOf(' '));
      td.dataset.s = sl;
    }
  }
  const box = filterBox(tbl, 'Search solutions by title or slug');
  const old = tbl.querySelectorAll('tr');
  box.firstChild.addEventListener('input', () => {
    const q = box.firstChild.value.trim().toLowerCase();
    let n = 0,
      tot = 0;
    for (const r of old) {
      if (r.querySelector('th')) continue;
      tot++;
      const hit = !q || (r.children[1].dataset.s + ' ' + r.children[2].textContent).toLowerCase().includes(q);
      r.hidden = !hit;
      if (hit) n++;
    }
    box.lastChild.textContent = q ? n + ' of ' + tot + ' shown' : '';
  });
  app.append(el('button', { class: 'primary', onclick: () => solForm(null) }, 'Add solution'), box, tbl);
}
const upImage = async (file) => {
  let blob = file;
  if (file.type !== 'image/gif') {
    const bmp = await createImageBitmap(file);
    const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * sc);
    cv.height = Math.round(bmp.height * sc);
    const g = cv.getContext('2d');
    if (file.type !== 'image/png') {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, cv.width, cv.height);
    }
    g.drawImage(bmp, 0, 0, cv.width, cv.height);
    const png = file.type === 'image/png';
    blob = await new Promise((r) => cv.toBlob(r, png ? 'image/png' : 'image/jpeg', 0.85));
    for (let q = 0.75; blob.size > 650000 && q > 0.3; q -= 0.15)
      blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', q));
  }
  if (blob.size > 700000) throw new Error('That image is still over 700 KB after resizing. Use a smaller one.');
  const r = await fetch('/admin-api/images', {
    method: 'POST',
    headers: { 'content-type': blob.type },
    body: blob,
    credentials: 'same-origin',
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || 'Upload failed');
  return { url: j.url, alt: '' };
};
function tagField(initial, known) {
  let tags = [...(initial || [])];
  const wrap = el('div', { class: 'tags' });
  const list = el('span', { class: 'chips' });
  const inp = el('input', {
    type: 'text',
    list: 'tag-list',
    placeholder: 'Add a tag, press Enter',
    'aria-label': 'Add tag',
    maxlength: '40',
  });
  const dl = el(
    'datalist',
    { id: 'tag-list' },
    known.map((k) => el('option', { value: k })),
  );
  const draw = () =>
    list.replaceChildren(
      ...tags.map((t, i) =>
        el(
          'span',
          { class: 'chip' },
          t,
          el(
            'button',
            {
              type: 'button',
              'aria-label': 'Remove tag ' + t,
              onclick: () => {
                tags.splice(i, 1);
                draw();
                wrap.dispatchEvent(new Event('change', { bubbles: true }));
              },
            },
            '×',
          ),
        ),
      ),
    );
  const add = () => {
    const v = inp.value.trim().replace(/[,]+$/, '');
    if (v && !tags.some((t) => t.toLowerCase() === v.toLowerCase())) {
      tags.push(v);
      draw();
      wrap.dispatchEvent(new Event('change', { bubbles: true }));
    }
    inp.value = '';
  };
  inp.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add();
    }
  };
  inp.onblur = add;
  draw();
  wrap.append(list, inp, dl);
  wrap.get = () => {
    add();
    return tags;
  };
  return wrap;
}`;
