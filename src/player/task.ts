import type { GameId, Reward } from '../shared/types.ts';
import { tr } from '../shared/i18n.ts';
import { h } from '../shared/dom.ts';
import { gameIcon } from '../shared/icons.ts';
import { D, S, goal, doneFor } from './state.ts';
import { move } from './fx.ts';
// A reward for a task stands beside the ones for points. Its card is like the one from a café: every game that counts puts a
// stamp on it.
// `game` is the one just played, and its stamp comes down on the card.
export function stamps(r: Reward, game?: GameId) {
  const done = doneFor(r),
    n = goal(r),
    row = h('div', {
      className: 'stamps',
      role: 'img',
      ariaLabel: tr`${Math.min(done.length, n)} of ${n}`,
    });
  if (n > 15) {
    const bar = h('div', { className: 'bar' }, h('div'));
    (bar.firstChild as HTMLElement).style.transform = `scaleX(${Math.min(1, done.length / n)})`;
    row.append(bar);
    return row;
  }
  for (let i = 0; i < n; i++) {
    const id = done[i],
      e = h('span', { className: id ? 'on' : '' }, id ? gameIcon(id, D) : '');
    e.style.setProperty('--turn', ((i * 37) % 24) - 12 + 'deg');
    row.append(e);
    if (id && id === game && !S.found[r.id])
      move(
        e.firstChild as Element,
        [
          { scale: 3, opacity: 0, rotate: '-30deg' },
          { scale: 0.85, opacity: 1, offset: 0.7 },
          { scale: 1, opacity: 1 },
        ],
        { duration: 460, delay: 420, easing: 'ease-in', fill: 'backwards' },
      );
  }
  return row;
}
