import { tr } from './i18n.ts';
import { h, btn } from './dom.ts';
// A window over the page that comes and goes softly. `closed` runs once it is gone, whichever way.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export function dialog(closed, ...nodes) {
  const box = h(
      'dialog',
      {
        className: 'card',
        oncancel: (e) => (e.preventDefault(), shut()),
        onclose: () => {
          removeEventListener('popstate', shut);
          box.remove();
          closed();
        },
      },
      ...nodes,
    ),
    shut = () => {
      if (still) return box.close();
      if (box.classList.contains('leaving')) return;
      box.classList.add('leaving');
      box.inert = true;
      setTimeout(() => box.close(), 180);
    };
  addEventListener('popstate', shut);
  document.body.append(box);
  box.showModal();
  return shut;
}
// Asks before something that can't be taken back. `yes` names what will happen.
export const sure = (text, yes) =>
  new Promise((ok) => {
    let sure = false;
    const no = btn(tr('Cancel'), () => shut()),
      shut = dialog(
        () => ok(sure),
        h('p', { className: 'question', textContent: text }),
        h(
          'div',
          { className: 'row', style: 'justify-content:flex-end' },
          no,
          btn(yes, () => ((sure = true), shut()), { className: 'main' }),
        ),
      );
    no.focus();
  });
