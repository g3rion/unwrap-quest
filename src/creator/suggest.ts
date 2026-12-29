import type { Typed } from './form.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { toggle } from '../shared/unfold.ts';
import { offer } from './undo.ts';
import { texts } from './wishes.ts';
// A field with a button that opens a few texts to pick from. `o[k]` is where the text goes.
export function withWishes<T extends object>(
  label: HTMLElement,
  o: T,
  k: Typed<T> & string,
  theme: () => string,
  touch: () => void,
) {
  const input = label.querySelector<HTMLInputElement>('input, textarea')!,
    list = h('div', { className: 'wishlist', hidden: true }),
    open = btn(tr('Suggest a text'), () => {
      list.replaceChildren(
        ...texts(theme(), k).map((t) =>
          btn(tr(t), () => {
            const old = o[k] as string,
              put = (v: string) => {
                o[k] = (input.value = v) as T[typeof k];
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
      toggle(list, list.hidden as boolean);
    });
  open.className = 'quiet wish';
  return h('div', { className: 'wished' }, label, open, list);
}
