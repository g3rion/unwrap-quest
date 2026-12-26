import { tr } from '../shared/i18n.js';
import { h, btn } from '../shared/dom.js';
// Takes something off a list and offers to put it back for a while.
let bar, timer;
export const forget = () => {
  clearTimeout(timer);
  bar?.remove();
};
export function drop(list, i, what, redraw) {
  const [x] = list.splice(i, 1);
  forget();
  bar = h(
    'div',
    { className: 'undo' },
    h('span', { textContent: tr`Removed: ${what}` }),
    btn(tr('Undo'), () => {
      forget();
      list.splice(Math.min(i, list.length), 0, x);
      redraw();
    }),
  );
  bar.setAttribute('role', 'status');
  document.body.append(bar);
  timer = setTimeout(forget, 10000);
  redraw();
}
