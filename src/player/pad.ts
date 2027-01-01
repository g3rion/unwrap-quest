import { tr } from '../shared/i18n.ts';
import { type Props, h, btn } from '../shared/dom.ts';
// Four arrows on the screen, and the arrows and WASD on the keyboard. `go` gets (1, 0) for right and (0, -1) for up.
const WAY: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  a: [-1, 0],
  d: [1, 0],
  w: [0, -1],
  s: [0, 1],
};
export const wayOf = (e: KeyboardEvent) => WAY[e.key];
// A press counts at once, not when the finger lets go.
export const quickBtn = (text: string, name: string, f: () => unknown, more: Props<'button'> = {}) =>
  btn(text, (e) => e.detail === 0 && f(), {
    ariaLabel: name,
    onpointerdown: (e: PointerEvent) => {
      if (e.button) return;
      e.preventDefault();
      f();
    },
    ...more,
  });
export function dpad(go: (x: number, y: number) => void) {
  const pad = (t: string, name: string, x: number, y: number, area: string) => {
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
