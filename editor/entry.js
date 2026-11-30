import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Table, TableRow, TableCell, TableHeader } from '@tiptap/extension-table';
import Placeholder from '@tiptap/extension-placeholder';
import { Markdown } from '@tiptap/markdown';
import { mk, askBox, noteBox, ICON, YouTube } from './ed_util.js';
import { makeButtons } from './ed_buttons.js';
import { tableTools } from './ed_table.js';
import { imageTools } from './ed_image.js';

function create(root, opts = {}) {
  const { markdown = '', placeholder = '', onChange = () => {}, uploadImage, label = '' } = opts;
  root.classList.add('mned');
  const bar = mk('div', { class: 'mned-bar', role: 'toolbar', 'aria-label': 'Formatting ' + label });
  const area = mk('div', { class: 'mned-area' });
  const src = mk('textarea', {
    class: 'mned-src',
    hidden: true,
    'aria-label': 'Markdown source ' + label,
    spellcheck: 'false',
  });
  root.append(bar, area, src);
  let sourceMode = false;
  const editor = new Editor({
    element: area,
    // The page's CSP only runs styles that carry its nonce, and the editor adds one style tag.
    injectNonce: document.querySelector('meta[name="csp-nonce"]')?.content,
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: null },
        },
      }),
      Image.configure({ inline: false, allowBase64: false }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({ placeholder }),
      Markdown,
      YouTube,
    ],
    content: markdown,
    contentType: 'markdown',
    editorProps: {
      attributes: {
        class: 'mned-content markdown',
        'aria-label': label || 'Editor',
        role: 'textbox',
        'aria-multiline': 'true',
      },
      handlePaste: (view, ev) => {
        const f = [...(ev.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/'));
        if (f && uploadImage) {
          ev.preventDefault();
          insertImage(f);
          return true;
        }
        return false;
      },
      handleDrop: (view, ev) => {
        const f = [...(ev.dataTransfer?.files ?? [])].find((x) => x.type.startsWith('image/'));
        if (f && uploadImage) {
          ev.preventDefault();
          insertImage(f);
          return true;
        }
        return false;
      },
    },
    onUpdate: () => onChange(),
    onSelectionUpdate: () => refresh(),
    onTransaction: () => refresh(),
  });
  async function insertImage(file) {
    if (!uploadImage) return;
    const note = mk('div', { class: 'mned-note', role: 'status' }, 'Uploading image...');
    root.append(note);
    try {
      const { url, alt } = await uploadImage(file);
      const a =
        (await askBox(
          'Image description',
          'Describe the image for screen readers (alt text)',
          alt || '',
          'Insert image',
        )) ?? '';
      editor.chain().focus().setImage({ src: url, alt: a }).run();
    } catch (e) {
      noteBox(e.message || 'Image upload failed');
    } finally {
      note.remove();
    }
  }
  const { btns, B, sep, c } = makeButtons({ bar, editor, uploadImage, insertImage });
  const tbl = tableTools({ bar }, c);
  const imgt = imageTools({ bar, editor }, c);
  sep();
  B(
    ICON.undo,
    'Undo',
    () => c().undo().run(),
    () => false,
  );
  B(
    ICON.redo,
    'Redo',
    () => c().redo().run(),
    () => false,
  );
  const srcBtn = mk(
    'button',
    {
      type: 'button',
      class: 'mned-b wide mned-right',
      'aria-pressed': 'false',
      title: 'Switch between formatted view and Markdown source',
      onclick: (e) => {
        e.preventDefault();
        toggleSource();
      },
    },
    'Markdown',
  );
  bar.append(srcBtn);
  function refresh() {
    for (const [b, a] of btns) b.dataset.active = a() ? '1' : '';
    tbl.hidden = !editor.isActive('table');
    imgt.hidden = !editor.isActive('image');
    if (typeof tools === 'function' && !bar.querySelector('button[tabindex="0"]:not([hidden])')) {
      const t = tools();
      if (!t.some((b) => b.tabIndex === 0)) setTab(t[0]);
    }
  }
  function toggleSource() {
    sourceMode = !sourceMode;
    srcBtn.setAttribute('aria-pressed', String(sourceMode));
    if (sourceMode) {
      src.value = editor.getMarkdown();
      src.hidden = false;
      area.hidden = true;
      bar.classList.add('src');
      src.focus();
    } else {
      editor.commands.setContent(src.value, { contentType: 'markdown' });
      src.hidden = true;
      area.hidden = false;
      bar.classList.remove('src');
      onChange();
    }
  }
  src.addEventListener('input', () => onChange());
  const tools = () =>
    [...bar.querySelectorAll('button')].filter((b) => !b.closest('[hidden]') && b.offsetParent !== null);
  const setTab = (cur) => {
    for (const b of bar.querySelectorAll('button')) b.tabIndex = b === cur ? 0 : -1;
  };
  bar.addEventListener('keydown', (e) => {
    const t = tools(),
      i = t.indexOf(document.activeElement);
    if (i < 0) return;
    let n = null;
    if (e.key === 'ArrowRight') n = t[(i + 1) % t.length];
    else if (e.key === 'ArrowLeft') n = t[(i - 1 + t.length) % t.length];
    else if (e.key === 'Home') n = t[0];
    else if (e.key === 'End') n = t[t.length - 1];
    if (n) {
      e.preventDefault();
      setTab(n);
      n.focus();
    }
  });
  bar.addEventListener('focusin', (e) => {
    if (e.target.tagName === 'BUTTON') setTab(e.target);
  });
  refresh();
  setTab(tools()[0]);
  return {
    getMarkdown: () => (sourceMode ? src.value : editor.getMarkdown()),
    setMarkdown: (m) => {
      if (sourceMode) src.value = m;
      else editor.commands.setContent(m ?? '', { contentType: 'markdown' });
    },
    destroy: () => {
      editor.destroy();
      root.replaceChildren();
    },
    focus: () => editor.commands.focus(),
  };
}
window.MNEditor = { create };
