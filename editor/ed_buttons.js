// Formatting toolbar buttons.
import { nm, askBox, noteBox, ytId } from './ed_util.js';
import { mk } from './ed_util.js';

export function makeButtons({ bar, editor, uploadImage, insertImage }) {
  const btns = [];
  const B = (text, title, run, active, extra = {}) => {
    const b = mk(
      'button',
      {
        type: 'button',
        title,
        'aria-label': nm(text, title),
        class: 'mned-b' + (extra.wide ? ' wide' : ''),
        onclick: (e) => {
          e.preventDefault();
          run();
        },
      },
      text,
    );
    b.dataset.active = '';
    btns.push([b, active]);
    bar.append(b);
    return b;
  };
  const sep = () => bar.append(mk('span', { class: 'mned-sep', 'aria-hidden': 'true' }));
  const c = () => editor.chain().focus();
  B(
    'H2',
    'Heading 2',
    () => c().toggleHeading({ level: 2 }).run(),
    () => editor.isActive('heading', { level: 2 }),
  );
  B(
    'H3',
    'Heading 3',
    () => c().toggleHeading({ level: 3 }).run(),
    () => editor.isActive('heading', { level: 3 }),
  );
  B(
    'B',
    'Bold',
    () => c().toggleBold().run(),
    () => editor.isActive('bold'),
  ).style.fontWeight = '700';
  B(
    'I',
    'Italic',
    () => c().toggleItalic().run(),
    () => editor.isActive('italic'),
  ).style.fontStyle = 'italic';
  B(
    'S',
    'Strikethrough',
    () => c().toggleStrike().run(),
    () => editor.isActive('strike'),
  ).style.textDecoration = 'line-through';
  B(
    '</>',
    'Inline code',
    () => c().toggleCode().run(),
    () => editor.isActive('code'),
  );
  sep();
  B(
    '• List',
    'Bulleted list',
    () => c().toggleBulletList().run(),
    () => editor.isActive('bulletList'),
    { wide: true },
  );
  B(
    '1. List',
    'Numbered list',
    () => c().toggleOrderedList().run(),
    () => editor.isActive('orderedList'),
    { wide: true },
  );
  B(
    'Quote',
    'Quote',
    () => c().toggleBlockquote().run(),
    () => editor.isActive('blockquote'),
    { wide: true },
  );
  B(
    'Code block',
    'Code block',
    () => c().toggleCodeBlock().run(),
    () => editor.isActive('codeBlock'),
    { wide: true },
  );
  B(
    'Rule',
    'Horizontal rule',
    () => c().setHorizontalRule().run(),
    () => false,
    { wide: true },
  );
  sep();
  B(
    'Link',
    'Add or edit link',
    async () => {
      const prev = editor.getAttributes('link').href || 'https://';
      const u = await askBox('Link', 'Link address (https://...). Leave empty to remove the link.', prev, 'Apply link');
      if (u === null) return;
      if (u === '') return c().unsetLink().run();
      if (!/^(https?:\/\/|mailto:|\/)/i.test(u))
        return noteBox('Links must start with https://, http://, mailto: or /');
      c().extendMarkRange('link').setLink({ href: u }).run();
    },
    () => editor.isActive('link'),
    { wide: true },
  );
  B(
    'Image',
    'Insert image',
    () => {
      if (!uploadImage) return;
      const f = mk('input', { type: 'file', accept: 'image/png,image/jpeg,image/gif,image/webp' });
      f.onchange = () => f.files[0] && insertImage(f.files[0]);
      f.click();
    },
    () => false,
    { wide: true },
  );
  B(
    'Video',
    'Insert YouTube video',
    async () => {
      const u = await askBox('YouTube video', 'Paste a YouTube link', '', 'Insert video');
      if (!u) return;
      const id = ytId(u);
      if (!id) return noteBox('That does not look like a YouTube link.');
      c().insertContent({ type: 'youtube', attrs: { id } }).run();
    },
    () => editor.isActive('youtube'),
    { wide: true },
  );
  B(
    'Table',
    'Insert table',
    () => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    () => editor.isActive('table'),
    { wide: true },
  );
  return { btns, B, sep, c };
}
