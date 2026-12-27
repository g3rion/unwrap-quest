import { tr } from '../shared/i18n.js';
import { h, btn } from '../shared/dom.js';
// Takes something off a list and offers to put it back for a while.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let bar, timer;
export const forget = () => {
  clearTimeout(timer);
  const old = bar;
  bar = null;
  if (!old) return;
  if (still) return old.remove();
  old.inert = true;
  old.animate([{ opacity: 1 }, { opacity: 0, translate: '0 30px' }], {
    duration: 200,
    easing: 'ease-in',
    fill: 'forwards',
  }).onfinish = () => old.remove();
};
// A line at the bottom that offers a way back for a while
export function offer(text, back) {
  forget();
  bar = h(
    'div',
    { className: 'undo' },
    h('span', { textContent: text }),
    btn(tr('Undo'), () => {
      forget();
      back();
    }),
  );
  bar.setAttribute('role', 'status');
  document.body.append(bar);
  timer = setTimeout(forget, 10000);
}
export function drop(list, i, what, redraw) {
  const [x] = list.splice(i, 1);
  offer(tr`Removed: ${what}`, () => {
    list.splice(Math.min(i, list.length), 0, x);
    redraw();
  });
  redraw();
}
