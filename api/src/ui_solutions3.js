// Solutions, part 3.
export default `  const f = el(
    'form',
    { class: 'wide', onsubmit: save, oninput: setDirty, onchange: setDirty },
    el('h2', {}, s ? 'Edit solution' : 'New solution'),
    draftBar,
    el(
      'div',
      { class: 'grid2' },
      field('Title (required)', txt('title', s?.title)),
      field('Slug (required, lowercase, dashes)', txt('slug', s?.slug)),
      field(
        'Edition',
        sel(
          'edition',
          [
            ['both', 'both'],
            ['java', 'java'],
            ['bedrock', 'bedrock'],
          ],
          s?.edition ?? 'both',
        ),
      ),
      field('Versions', txt('versions', s?.versions)),
      field('Last verified', txt('last_verified_on', s?.last_verified_on, 'date')),
    ),
    el('div', {}, el('label', {}, 'Tags'), tagsF),
    mkEd('symptoms', 'Symptoms'),
    mkEd('cause', 'Cause'),
    mkEd('fix', 'Fix', 'Required'),
    mkEd('article', 'Article', 'Optional free-form body with images, shown below the sections'),
    el(
      'details',
      { class: 'seo', open: !!(s?.meta_description || s?.social_image) },
      el('summary', {}, 'Search and link preview (optional)'),
      el(
        'label',
        {},
        'Meta description (up to 300 characters, used for search results and link previews)',
        el('textarea', { name: 'meta_description', maxlength: '300', rows: '3' }, s?.meta_description ?? ''),
      ),
      el('div', { class: 'mut cnt', id: 'mdcnt' }, ''),
      el('div', { class: 'edlabel' }, 'Social image (shown when the page is shared)'),
      el('div', { class: 'socrow' }, socImg, socUp, socRm, socNote),
    ),
    pubChk,
    el(
      'div',
      { class: 'actions sec' },
      el('button', { type: 'button', onclick: () => preview() }, 'Preview as published'),
      el(
        'button',
        {
          type: 'button',
          onclick: async () => {
            if (
              dirty &&
              !(await confirmBox(
                'Discard your changes?',
                'You changed this solution and have not saved. A draft copy stays in this browser.',
                'Discard changes',
                true,
              ))
            )
              return;
            dirty = false;
            window.onbeforeunload = null;
            show('solutions');
          },
        },
        'Cancel',
      ),
      s
        ? el(
            'button',
            {
              type: 'button',
              class: 'danger',
              onclick: async () => {
                if (
                  !(await confirmBox(
                    'Delete "' + (s.title || 'this solution') + '"?',
                    'Its version history is deleted too.',
                    'Delete solution',
                    true,
                  ))
                )
                  return;
                try {
                  await api('DELETE', '/solutions/' + s.id, {});
                  dirty = false;
                  window.onbeforeunload = null;
                  await show('solutions');
                  say('Deleted');
                } catch (x) {
                  say(x.message, true);
                }
              },
            },
            'Delete',
          )
        : '',
    ),
    el(
      'div',
      { class: 'actions bar' },
      el('span', { class: 'pubstate' }, el('span', { class: 'stlab' }, 'Status '), badge),
      saveBtn,
      pubBtn,
      stat,
    ),
  );
  app.replaceChildren(nav('solutions'), f, pvBox);
  const mcnt = () => {
    f.elements.meta_description.value.length;
    document.getElementById('mdcnt').textContent = f.elements.meta_description.value.length + ' / 300';
  };
  f.elements.meta_description.addEventListener('input', mcnt);
  mcnt();
  showSoc();
  if (!s) {
    let touched = false;
    f.elements.slug.addEventListener('input', () => {
      touched = true;
    });
    f.elements.title.addEventListener('input', () => {
      if (!touched) f.elements.slug.value = slugify(f.elements.title.value);
    });
  }
  const preview = async () => {
    const b = state();
    pvBox.hidden = false;
    pvBox.replaceChildren(el('p', { class: 'mut' }, 'Rendering...'));
    try {
      const r = await api('POST', '/preview', { symptoms: b.symptoms, cause: b.cause, fix: b.fix, article: b.article });
      const sec = (t, h) => (h ? el('section', {}, el('h2', { class: 'pvh' }, t), htmlEl(h)) : '');
      pvBox.replaceChildren(
        el(
          'div',
          { class: 'pvbar' },
          el('strong', {}, 'Preview as published'),
          el('span', { class: 'mut' }, ' Same renderer as the public page. Not saved.'),
          el(
            'button',
            {
              type: 'button',
              onclick: () => {
                pvBox.hidden = true;
              },
            },
            'Close preview',
          ),
        ),
        el(
          'article',
          { class: 'pvcard' },
          el('h1', { class: 'pvt' }, b.title || 'Untitled'),
          el(
            'div',
            { class: 'pvmeta' },
            [b.edition, b.versions, ...(b.tags || []).map((t) => '#' + t)].filter(Boolean).join('  |  '),
          ),
          sec('Symptoms', r.html.symptoms),
          sec('Cause', r.html.cause),
          sec('Fix', r.html.fix),
          sec('Details', r.html.article),
          b.meta_description ? el('p', { class: 'mut pvseo' }, 'Search/link description: ' + b.meta_description) : '',
        ),
      );
      pvBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (x) {
      pvBox.replaceChildren(el('p', { class: 'err' }, x.message));
    }
  };
  const draft = (() => {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  })();
  const init = {};
  for (const n of ['symptoms', 'cause', 'fix', 'article']) init[n] = s?.[n] ?? '';
  for (const [n, lab] of [
    ['symptoms', 'Symptoms'],
    ['cause', 'Cause'],
    ['fix', 'Fix'],
    ['article', 'Article'],
  ])
    eds[n] = MNEditor.create(hosts[n], {
      markdown: init[n],
      label: lab,
      placeholder: n === 'article' ? 'Write the article. Paste or drop images here.' : '',
      uploadImage: upImage,
      onChange: setDirty,
    });
  window.onbeforeunload = (e) => {
    if (dirty) {
      e.preventDefault();
      e.returnValue = '';
    }
  };
  f.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return;
    const cb = [...f.querySelectorAll('.actions.sec button')].find((x) => x.textContent === 'Cancel');
    if (cb) {
      e.preventDefault();
      cb.click();
    }
  });
  const fill = (v) => {
    for (const n of ['title', 'slug', 'edition', 'versions', 'last_verified_on'])
      if (f.elements[n]) f.elements[n].value = v[n] ?? '';
    f.elements.is_published.checked = !!v.is_published;
    f.elements.meta_description.value = v.meta_description ?? '';
    social = v.social_image || null;
    showSoc();
    mcnt();
    for (const n of ['symptoms', 'cause', 'fix', 'article']) eds[n].setMarkdown(v[n] ?? '');
    tagsF.replaceWith((tagsF2 = tagField(v.tags, known)));
    setDirty();
  };
  let tagsF2;
  if (draft && draft.data && JSON.stringify(draft.data) !== JSON.stringify(state())) {
    draftBar.append(
      el('span', {}, 'An unsaved draft from ' + new Date(draft.at).toLocaleString() + ' was found. '),
      el(
        'button',
        {
          type: 'button',
          onclick: () => {
            fill(draft.data);
            draftBar.replaceChildren();
          },
        },
        'Restore draft',
      ),
      el(
        'button',
        {
          type: 'button',
          onclick: () => {
            localStorage.removeItem(key);
            draftBar.replaceChildren();
          },
        },
        'Discard draft',
      ),
    );
  }
  setInterval(() => {
    if (!document.body.contains(f)) return;
    if (dirty) {
      try {
        localStorage.setItem(key, JSON.stringify({ at: Date.now(), data: state() }));
        stat.textContent = 'Unsaved changes, draft kept in this browser at ' + new Date().toLocaleTimeString();
      } catch {}
    }
  }, 4000);
  if (s) {
    const det = el('details', { class: 'revwrap' }, el('summary', {}, 'Version history'));
    det.addEventListener('toggle', async () => {
      if (det.open)
        det.replaceChildren(
          det.firstChild,
          await revPanel(
            s,
            (v, when) => {
              fill(v);
              say('Loaded the version from ' + when + ' into the editor. Save to make it current.');
            },
            state,
          ),
        );
    });
    f.append(det);
  }
}

const hm = location.hash.match(/^#invite=([0-9a-f]+)$/i);
const hr = location.hash.match(/^#reset=([0-9a-f]+)$/i);
if (hr) resetPage(hr[1]);
else if (hm) accept(hm[1]);`;
