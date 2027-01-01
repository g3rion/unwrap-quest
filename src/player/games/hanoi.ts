import type { Pegs } from '../hanoi-rules.ts';
import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import { fx, glide, move as animate } from '../fx.ts';
import { start, can, move, next, left } from '../hanoi-rules.ts';
const NAMES = ['1', '2', '3'];
export default function hanoi(u: Ui) {
  const n = ({ easy: 3, hard: 5 } as Record<string, number>)[u.level] || 4,
    best = left(start(n));
  let pegs = start(n),
    from = -1,
    past: Pegs[] = [],
    moves = 0,
    cost = 0;
  const worth = () => Math.max(30, 100 - Math.max(0, moves - best - 3) * (n > 4 ? 1.5 : 3)) - cost;
  const info = h('p', { className: 'mut' }),
    discs = Array.from({ length: n }, (_, i) => {
      const e = h('i', { textContent: i + 1 });
      e.dataset.d = (i + 1) as unknown as string;
      e.style.cssText = `--w:${34 + (62 * (i + 1)) / n}%;--c:${['#f7c948', '#7fd0dc', '#ef6a6a', '#6bcb77', '#b9c2cf'][i]}`;
      return e;
    }),
    all = NAMES.map((_, i) => h('button', { type: 'button', className: 'peg', onclick: () => tap(i) }));
  all[2].classList.add('last');
  const paint = () => {
    pegs.forEach((p, i) => {
      all[i].replaceChildren(...p.map((d) => discs[d - 1]));
      all[i].classList.toggle('up', i === from);
      all[i].setAttribute('aria-label', tr`Peg ${i + 1}: ` + (p.length ? [...p].reverse().join(', ') : tr('Empty')));
    });
    info.textContent = tr`${moves} ${moves === 1 ? 'move' : 'moves'}, ${best} are enough.`;
  };
  const tap = (i: number) => {
    if (u.over()) return;
    u.say('');
    if (from < 0) {
      if (pegs[i].length) from = i;
      return paint();
    }
    if (from === i) {
      from = -1;
      return paint();
    }
    if (!can(pegs, from, i)) {
      from = -1;
      paint();
      return u.say(tr('A larger disc can’t lie on a smaller one.'), 'bad');
    }
    glide(
      box,
      'i',
      (e) => e.dataset.d,
      () => {
        past.push(pegs);
        pegs = move(pegs, from, i);
        from = -1;
        moves++;
        paint();
      },
    );
    fx('tick');
    u.set(worth());
    if (pegs[2].length === n) {
      animate(all[2], [{ translate: '0 0' }, { translate: '0 -8px' }, { translate: '0 0' }], 400);
      u.end(worth(), tr`The tower stands on the last peg after ${moves} moves.`, 700);
    }
  };
  const box = h('div', { className: 'hanoi' }, ...all);
  paint();
  u.body.append(
    h('p', { className: 'mut', textContent: tr('Move the whole tower to the last peg.') }),
    box,
    info,
    h(
      'div',
      { className: 'row' },
      btn(tr('Undo'), () => {
        if (u.over() || !past.length) return;
        pegs = past.pop()!;
        from = -1;
        moves--;
        paint();
        u.set(worth());
      }),
      u.hint(
        10,
        () => {
          const [a, b] = next(pegs)!;
          return tr`Move the top disc from peg ${a + 1} to peg ${b + 1}.`;
        },
        () => (cost = 10),
      ),
    ),
  );
  u.set(100);
  u.timer(300, () => u.end(0, tr('Out of time.')));
}
