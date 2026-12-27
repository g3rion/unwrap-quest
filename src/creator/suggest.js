import { tr } from '../shared/i18n.js';
import { h, btn } from '../shared/dom.js';
import { toggle } from '../shared/unfold.js';
import { offer } from './undo.js';
import { texts } from './wishes.js';
// A field with a button that opens a few texts to pick from. `o[k]` is where the text goes.
export function withWishes(label, o, k, theme, touch) {
  const input = label.querySelector('input, textarea'),
    list = h('div', { className: 'wishlist', hidden: true }),
    open = btn(tr('Suggest a text'), () => {
      list.replaceChildren(
        ...texts(theme(), k).map((t) =>
          btn(tr(t), () => {
            const old = o[k],
              put = (v) => {
                o[k] = input.value = v;
                touch();
              };
            put(tr(t));
            toggle(list, false);
            input.animate([{ opacity: 0.2 }, { opacity: 1 }], 300);
            // A text of their own can come back.
            if (old?.trim() && !texts(theme(), k).some((x) => tr(x) === old))
              offer(tr('Your text was replaced.'), () => put(old));
          }),
        ),
      );
      toggle(list, list.hidden);
    });
  open.className = 'quiet wish';
  return h('div', { className: 'wished' }, label, open, list);
}
