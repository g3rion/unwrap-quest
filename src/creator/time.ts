import type { Painted } from './form.ts';
import type { Draft } from './draft.ts';
import { tr } from '../shared/i18n.ts';
import { h } from '../shared/dom.ts';
import { minutesOf } from '../shared/games.ts';
import { picked, inLine } from './draft.ts';
// How long a gift takes, in words, and a slider that sets the points to fit.
export const STOPS: [number, string][] = [
  [10, 'About 10 minutes'],
  [15, 'About a quarter of an hour'],
  [20, 'About 20 minutes'],
  [30, 'About half an hour'],
  [45, 'About 45 minutes'],
  [60, 'About an hour'],
  [90, 'About an hour and a half'],
  [120, 'About 2 hours'],
  [180, 'About 3 hours'],
];
const near = (m: number) =>
  STOPS.reduce((best, [x], i) => (Math.abs(Math.log(x / m)) < Math.abs(Math.log(STOPS[best][0] / m)) ? i : best), 0);
export const lasts = (st: Draft) => minutesOf(picked(st), Math.max(0, ...inLine(st).map((r) => +r.need || 0)));
export const inWords = (st: Draft) => {
  const m = lasts(st);
  return m > 220 ? tr('More than 3 hours') : tr(STOPS[near(m || 1)][1]);
};
export function timer(st: Draft, change: () => void) {
  const out = h('b', { role: 'status' }),
    more = h('span', { className: 'mut small' }),
    range = h('input', {
      type: 'range',
      min: 0,
      max: STOPS.length - 1,
      ariaLabel: tr('How long it should take'),
      oninput: () => {
        st.minutes = STOPS[+range.value][0];
        st.rewards.forEach((r) => (r.own = false));
        change();
      },
    }),
    box = h('div', { className: 'takes' }, h('div', { className: 'row' }, out, more), range) as Painted;
  // Runs whenever the games or the points change.
  box.paint = () => {
    const text = inWords(st),
      short = st.minutes && lasts(st) < st.minutes * 0.75;
    if (document.activeElement !== range || !short) range.value = near(lasts(st) || 1) as unknown as string;
    range.setAttribute('aria-valuetext', text);
    out.textContent = text;
    more.textContent = short ? tr('These games don’t give more. Add some for a longer play.') : tr('a rough guess');
  };
  box.paint();
  return box;
}
