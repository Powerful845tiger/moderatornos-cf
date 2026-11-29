// Table tools shown while the cursor is in a table.
import { mk, nm } from './ed_util.js';

export function tableTools({ bar }, c) {
  const tbl = mk('span', { class: 'mned-tbl', hidden: true });
  const T = (text, title, run) =>
    tbl.append(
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
  T('+Row', 'Add row below', () => c().addRowAfter().run());
  T('-Row', 'Delete row', () => c().deleteRow().run());
  T('+Col', 'Add column right', () => c().addColumnAfter().run());
  T('-Col', 'Delete column', () => c().deleteColumn().run());
  T('-Table', 'Delete table', () => c().deleteTable().run());
  bar.append(tbl);
  return tbl;
}
