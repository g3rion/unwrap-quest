import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
// Four arrows on the screen, and the arrows and WASD on the keyboard. `go` gets (1, 0) for right and (0, -1) for up.
const WAY = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  a: [-1, 0],
  d: [1, 0],
  w: [0, -1],
  s: [0, 1],
};
export const wayOf = (e) => WAY[e.key];
// A press counts at once, not when the finger lets go.
export const quickBtn = (text, name, f, more = {}) =>
  btn(text, (e) => e.detail === 0 && f(), {
    ariaLabel: name,
    onpointerdown: (e) => {
      if (e.button) return;
      e.preventDefault();
      f();
    },
    ...more,
  });
export function dpad(go) {
  const pad = (t, name, x, y, area) => {
    const b = quickBtn(t, name, () => go(x, y));
    b.style.gridArea = area;
    return b;
  };
  return h(
    'div',
    { className: 'dpad' },
    pad('▲', tr('Up'), 0, -1, 'u'),
    pad('◀', tr('Left'), -1, 0, 'l'),
    pad('▶', tr('Right'), 1, 0, 'r'),
    pad('▼', tr('Down'), 0, 1, 'd'),
  );
}
