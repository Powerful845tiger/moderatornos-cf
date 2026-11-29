// Solutions, part 2.
export default `async function revPanel(s, apply, cur) {
  const box = el('div', { class: 'revs' });
  const dv = el('div', {});
  try {
    const d = await api('GET', '/solutions/' + s.id + '/revisions');
    if (!d.data.length)
      box.append(el('p', { class: 'mut' }, 'No earlier versions yet. One is kept every time you save.'));
    for (const r of d.data) {
      const when = new Date(r.ts * 1000).toLocaleString();
      box.append(
        el(
          'div',
          { class: 'rev' },
          el('span', {}, when + ' by ' + (r.username || 'unknown')),
          el(
            'span',
            {},
            el(
              'button',
              {
                type: 'button',
                onclick: async () => {
                  try {
                    const v = (await api('GET', '/solutions/' + s.id + '/revisions/' + r.id)).data;
                    apply(v, when, r.id);
                  } catch (x) {
                    say(x.message, true);
                  }
                },
              },
              'Load into editor',
            ),
            el(
              'button',
              {
                type: 'button',
                onclick: async () => {
                  try {
                    const v = (await api('GET', '/solutions/' + s.id + '/revisions/' + r.id)).data;
                    dv.replaceChildren(diffView('Changes: version of ' + when + ' vs current editor', v, cur()));
                    dv.scrollIntoView({ block: 'nearest' });
                  } catch (x) {
                    say(x.message, true);
                  }
                },
              },
              'Compare',
            ),
          ),
        ),
      );
    }
  } catch (x) {
    box.append(el('p', { class: 'err' }, x.message));
  }
  box.append(dv);
  return box;
}
async function solForm(s) {
  const known = (await api('GET', '/tags').catch(() => ({ data: [] }))).data;
  const key = 'mn-draft:' + (s ? s.id : 'new');
  let dirty = false,
    base = s?.updated_at;
  const eds = {};
  const hosts = {};
  const mkEd = (n, label, hint) => {
    const h = el('div', {});
    hosts[n] = h;
    return el('div', { class: 'edwrap' }, el('div', { class: 'edlabel' }, label, hint ? el('small', {}, hint) : ''), h);
  };
  const tagsF = tagField(s?.tags, known);
  let social = s?.social_image || null;
  const socImg = el('img', { alt: '', class: 'socimg' });
  const socNote = el('span', { class: 'mut' });
  const showSoc = () => {
    socImg.hidden = !social;
    if (social) socImg.src = social;
    socNote.textContent = social ? '' : 'No social image: link previews use the site default.';
  };
  const socUp = el(
    'button',
    {
      type: 'button',
      onclick: () => {
        const i = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp' });
        i.onchange = async () => {
          try {
            const r = await upImage(i.files[0]);
            social = r.url;
            showSoc();
            setDirty();
          } catch (x) {
            say(x.message, true);
          }
        };
        i.click();
      },
    },
    'Upload social image',
  );
  const socRm = el(
    'button',
    {
      type: 'button',
      onclick: () => {
        social = null;
        showSoc();
        setDirty();
      },
    },
    'Remove',
  );
  const pvBox = el('div', { class: 'pv', hidden: true });
  const state = () => {
    const b = {};
    for (const n of ['title', 'slug', 'edition', 'versions', 'last_verified_on']) b[n] = val(f, n);
    b.is_published = val(f, 'is_published');
    for (const n of ['symptoms', 'cause', 'fix', 'article']) b[n] = eds[n] ? eds[n].getMarkdown().trim() || null : null;
    b.tags = tagsF.get();
    b.meta_description = val(f, 'meta_description');
    b.social_image = social || null;
    return b;
  };
  const draftBar = el('div', { class: 'draftbar', role: 'status' });
  const stat = el('span', { class: 'savestat', role: 'status' });
  const setDirty = () => {
    dirty = true;
    stat.textContent = 'Unsaved changes';
  };
  const save = async (e) => {
    e.preventDefault();
    busy(true);
    try {
      await saveInner(e);
    } finally {
      busy(false);
    }
  };
  const busy = (on) => {
    saveBtn.disabled = on;
    pubBtn.disabled = on;
    saveBtn.textContent = on ? 'Saving...' : live ? 'Save changes' : 'Save draft';
  };
  const saveInner = async (e) => {
    const b = state();
    let bad = null;
    for (const [n, m] of [
      ['title', 'Enter a title.'],
      ['slug', 'Enter a slug (lowercase letters, numbers and dashes).'],
    ]) {
      fieldErr(f.elements[n], b[n] ? '' : m);
      if (!b[n] && !bad) bad = f.elements[n];
    }
    if (b.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(b.slug)) {
      fieldErr(f.elements.slug, 'Use lowercase letters, numbers and single dashes.');
      bad = bad || f.elements.slug;
    }
    if (bad) {
      bad.focus();
      return say('Fix the marked fields before saving.', true);
    }
    if (!b.fix) return say('The Fix section is required.', true);
    try {
      if (s) {
        b.base_updated_at = base;
        const r = await api('PUT', '/solutions/' + s.id, b);
        base = r.updated_at;
      } else await api('POST', '/solutions', b);
      dirty = false;
      localStorage.removeItem(key);
      window.onbeforeunload = null;
      await show('solutions');
      say(b.is_published ? 'Saved and published' : 'Saved as draft');
    } catch (x) {
      if (
        x.status === 409 &&
        (await confirmBox(
          'Someone else saved this solution',
          x.message + ' Overwrite their changes?',
          'Overwrite',
          true,
        ))
      ) {
        b.force = true;
        try {
          const r = await api('PUT', '/solutions/' + s.id, b);
          base = r.updated_at;
          dirty = false;
          localStorage.removeItem(key);
          window.onbeforeunload = null;
          await show('solutions');
          say('Saved');
        } catch (y) {
          say(y.message, true);
        }
      } else say(x.message, true);
    }
  };
  // Publishing is an explicit action: the status badge shows what is saved, and only the Publish / Unpublish button changes it.
  const pubChk = chk('is_published', s?.is_published);
  pubChk.hidden = true;
  const badge = el(
    'span',
    { class: 'badge', 'data-on': s?.is_published ? '1' : '0' },
    s?.is_published ? 'Published' : 'Draft',
  );
  const go = (v) => () => {
    pubChk.checked = v;
    f.requestSubmit();
  };
  const live = !!s?.is_published;
  const saveBtn = el(
    'button',
    { type: 'button', class: live ? 'primary' : '', onclick: go(live) },
    live ? 'Save changes' : 'Save draft',
  );
  const pubBtn = el(
    'button',
    { type: 'button', class: live ? '' : 'primary', onclick: go(!live) },
    live ? 'Unpublish' : 'Publish',
  );`;
