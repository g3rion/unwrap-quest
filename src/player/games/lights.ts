import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { every, later, now } from '../loop.ts';
import { fx, move } from '../fx.ts';
import { around, press, solve } from '../lights-rules.ts';
// A house in the evening: every window turns its neighbours on or off as well.
export default function lights(u: Ui) {
  const [n, steps] = ({ easy: [4, 3], hard: [5, 8] } as Record<string, number[]>)[u.level] || [5, 5],
    t0 = now();
  let first;
  do {
    first = shuffle(Array.from({ length: n * n }, (_, i) => i))
      .slice(0, steps)
      .reduce((b, i) => press(b, i, n), Array(n * n).fill(false));
  } while (solve(first, n)!.length < Math.min(3, steps));
  const best = solve(first, n)!.length;
  let on = first,
    turns = 0,
    cost = 0;
  const worth = () =>
    Math.max(30, 100 - Math.max(0, turns - best - 8) * 2 - Math.max(0, (now() - t0) / 1000 - 120) / 4) - cost;
  const info = h('p', { className: 'mut' }),
    all = on.map((_, i) =>
      h('button', {
        type: 'button',
        onclick: () => {
          if (u.over()) return;
          on = press(on, i, n);
          turns++;
          fx('tick');
          around(i, n).forEach((k, j) =>
            move(all[k], [{ scale: 1 }, { scale: 0.86 }, { scale: 1 }], { duration: 200, delay: j ? 40 : 0 }),
          );
          paint();
          u.set(worth());
          if (!on.some(Boolean)) {
            house.classList.add('asleep');
            u.end(worth(), tr`All dark after ${turns} ${turns === 1 ? 'press' : 'presses'}. Good night!`, 700);
          }
        },
      }),
    ),
    house = h('div', { className: 'lights' }, ...all);
  house.style.setProperty('--n', n);
  const paint = () => {
    all.forEach((e, i) => {
      e.classList.toggle('on', on[i]);
      e.setAttribute('aria-label', on[i] ? tr`Window ${i + 1}, light` : tr`Window ${i + 1}, dark`);
    });
    info.textContent = tr`Lights still on: ${on.filter(Boolean).length}`;
  };
  paint();
  u.body.append(
    info,
    house,
    h(
      'div',
      { className: 'row' },
      btn(tr('Start again'), () => {
        if (u.over()) return;
        on = first;
        paint();
      }),
      u.hint(
        10,
        () => {
          const i = solve(on, n)![0];
          all[i].classList.add('glow');
          later(() => all[i].classList.remove('glow'), 4000);
          return tr`Press the window in row ${((i / n) | 0) + 1}, place ${(i % n) + 1}.`;
        },
        () => (cost = 10),
      ),
    ),
  );
  u.set(100);
  every(() => !u.over() && u.set(worth(), 'Worth ', true), 4000);
  u.timer(300, () => u.end(0, tr('Out of time.')));
}
