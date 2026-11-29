// Image tools shown while an image is selected.
import { mk, nm, imgFrag, askBox } from './ed_util.js';

export function imageTools({ bar, editor }, c) {
  const imgt = mk('span', { class: 'mned-tbl', hidden: true });
  const setImg = (patch) => {
    const a = editor.getAttributes('image');
    const f = imgFrag(a.src || '');
    const n = { ...f, ...patch };
    const frag =
      (n.s !== 'f' ? 's=' + n.s : '') + (n.s !== 'f' && n.a !== 'c' ? '&' : '') + (n.a !== 'c' ? 'a=' + n.a : '');
    editor
      .chain()
      .focus()
      .updateAttributes('image', { src: n.base + (frag ? '#' + frag : '') })
      .run();
  };
  const I = (text, title, run) =>
    imgt.append(
      mk(
        'button',
        {
          type: 'button',
          class: 'mned-b wide',
          title,
          'aria-label': nm(text, title),
          onclick: (e) => {
            e.preventDefault();
            run();
          },
        },
        text,
      ),
    );
  I('Small', 'Image size: small', () => setImg({ s: 's' }));
  I('Medium', 'Image size: medium', () => setImg({ s: 'm' }));
  I('Full', 'Image size: full width', () => setImg({ s: 'f' }));
  I('Left', 'Align image left (text wraps)', () => setImg({ a: 'l' }));
  I('Center', 'Center image', () => setImg({ a: 'c' }));
  I('Right', 'Align image right (text wraps)', () => setImg({ a: 'r' }));
  I('Caption', 'Image caption', async () => {
    const a = editor.getAttributes('image');
    const c = await askBox('Image caption', 'Caption (leave empty to remove)', a.title || '', 'Save caption');
    if (c !== null)
      editor
        .chain()
        .focus()
        .updateAttributes('image', { title: c.trim() || null })
        .run();
  });
  I('Alt text', 'Image alt text', async () => {
    const a = editor.getAttributes('image');
    const c = await askBox(
      'Image description',
      'Describe the image for screen readers',
      a.alt || '',
      'Save description',
    );
    if (c !== null) editor.chain().focus().updateAttributes('image', { alt: c.trim() }).run();
  });
  bar.append(imgt);
  return imgt;
}
