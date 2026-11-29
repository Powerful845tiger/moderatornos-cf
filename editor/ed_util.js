// Shared editor helpers: YouTube node, image size fragments, DOM builder, dialogs.
import { Node } from '@tiptap/core';

export const YouTube = Node.create({
  name: 'youtube',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,
  addAttributes() {
    return { id: { default: '' } };
  },
  parseHTML() {
    return [{ tag: 'div[data-youtube]', getAttrs: (el) => ({ id: el.getAttribute('data-youtube') }) }];
  },
  renderHTML({ node }) {
    return [
      'div',
      { 'data-youtube': node.attrs.id, class: 'mned-video', contenteditable: 'false' },
      'YouTube video ' + node.attrs.id + ' (shown on the page, not here)',
    ];
  },
  markdownTokenizer: {
    name: 'youtube',
    level: 'block',
    start: (src) => src.indexOf('{{youtube:'),
    tokenize: (src) => {
      const m = /^\{\{youtube:([A-Za-z0-9_-]{11})\}\}[ \t]*(?:\n|$)/.exec(src);
      return m ? { type: 'youtube', raw: m[0], id: m[1] } : undefined;
    },
  },
  parseMarkdown: (token) => ({ type: 'youtube', attrs: { id: token.id } }),
  renderMarkdown: (node) => '{{youtube:' + node.attrs.id + '}}\n\n',
});
export const ytId = (u) => {
  u = String(u).trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(u)) return u;
  try {
    const x = new URL(u);
    const h = x.hostname.replace(/^www\.|^m\./, '');
    let id = null;
    if (h === 'youtu.be') id = x.pathname.slice(1).split('/')[0];
    else if (h === 'youtube.com' || h === 'youtube-nocookie.com') {
      id = x.searchParams.get('v');
      if (!id) {
        const m = /^\/(?:embed|shorts|live)\/([^/]+)/.exec(x.pathname);
        id = m && m[1];
      }
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
};
export const imgFrag = (src) => {
  const i = src.indexOf('#');
  const o = { s: 'f', a: 'c' };
  if (i >= 0)
    for (const p of src.slice(i + 1).split('&')) {
      const [k, v] = p.split('=');
      if (k in o) o[k] = v;
    }
  return { base: i >= 0 ? src.slice(0, i) : src, ...o };
};

export const nm = (text, title) =>
  String(title).toLowerCase().startsWith(String(text).trim().toLowerCase())
    ? title
    : String(text).trim() + ': ' + title;
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith('on')) e[k] = v;
    else if (v != null && v !== false) e.setAttribute(k, v);
  }
  for (const c of kids.flat()) e.append(c instanceof globalThis.Node ? c : document.createTextNode(String(c)));
  return e;
};
export const askBox = (title, label, value, okLabel) =>
  new Promise((res) => {
    const inp = h('input', { type: 'text', autocomplete: 'off' });
    inp.value = value || '';
    const d = h(
      'dialog',
      { class: 'dlg', 'aria-label': title },
      h('h3', {}, title),
      h(
        'form',
        {
          onsubmit: (e) => {
            e.preventDefault();
            d.close('ok');
          },
        },
        h('div', {}, h('label', {}, label, inp)),
        h(
          'div',
          { class: 'actions' },
          h('button', {}, okLabel || 'OK'),
          h('button', { type: 'button', onclick: () => d.close('no') }, 'Cancel'),
        ),
      ),
    );
    d.addEventListener('close', () => {
      d.remove();
      res(d.returnValue === 'ok' ? inp.value : null);
    });
    document.body.append(d);
    d.showModal();
    inp.focus();
    inp.select();
  });
export const noteBox = (text) => {
  const d = h(
    'dialog',
    { class: 'dlg', role: 'alertdialog', 'aria-label': 'Notice' },
    h('p', {}, text),
    h('div', { class: 'actions' }, h('button', { onclick: () => d.close() }, 'OK')),
  );
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
};
export const ICON = { undo: '↶', redo: '↷' };
export function mk(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'onclick') e.onclick = v;
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return e;
}
