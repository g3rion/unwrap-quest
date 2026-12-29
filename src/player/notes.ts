import { art } from '../shared/art.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { dialog } from '../shared/dialog.ts';
import { D, S, save, line, needs, total } from './state.ts';
import { fx, move } from './fx.ts';
// Short notes from the giver. They lie along the way, evenly between the start and the last reward, and whoever has walked
// that far can read them.
const all = () => D.notes || [],
  need = (i: number) => ((i + 1) * needs(line().at(-1)!)) / (all().length + 1);
const there = (i: number) => total() >= need(i) || !!S.notes?.[i];
export function read(i: number, then?: () => void) {
  const first = !S.notes?.[i];
  S.notes = { ...S.notes, [i]: true };
  save();
  fx(first ? 'ok' : 'tick');
  const paper = h(
    'div',
    { className: 'scrap' },
    h('p', { textContent: all()[i] }),
    D.from ? h('small', { textContent: D.from }) : null,
  );
  const shut = dialog(
    () => first && then?.(),
    paper,
    h(
      'p',
      { className: 'center' },
      btn(tr('Fold it up'), () => shut(), { className: 'main' }),
    ),
  );
  move(
    paper,
    [
      { rotate: 'x -80deg', opacity: 0 },
      { rotate: 'x 0deg', opacity: 1 },
    ],
    { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.1)' },
  );
}
// For the map: where they lie, and whether somebody has come that far
export const spots = (then?: () => void) =>
  all().map((_, i) => ({ need: need(i), got: there(i), read: !!S.notes?.[i], go: () => read(i, then) }));
// The line above the games: a note that hasn't been read yet
export function found(then?: () => void) {
  const i = all().findIndex((_, i) => there(i) && !S.notes?.[i]);
  if (i < 0) return '';
  const e = h(
    'button',
    { type: 'button', className: 'chance on', onclick: () => read(i, then) },
    art('Letter'),
    h('b', { textContent: D.from ? tr`A note from ${D.from}` : tr('You found a note') }),
  );
  e.dataset.key = 'note-' + i;
  return e;
}
export const opened = () => all().filter((_, i) => S.notes?.[i]);
