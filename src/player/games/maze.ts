import type { Ui, Probe } from '../play.ts';
import { art } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h } from '../../shared/dom.ts';
import { later, now, setKeys } from '../loop.ts';
import { fx, move } from '../fx.ts';
import { swipes } from '../swipe.ts';
import { dpad, wayOf } from '../pad.ts';
import { maze as dig, steps } from '../maze-rules.ts';
const SIZES = { easy: [9, 11], hard: [13, 17] },
  ROUNDS = 2,
  SEE = 2.3;
// A lantern shows only a few squares around. Where somebody has been stays faintly visible.
export default function maze(u: Ui) {
  let i = 0;
  const round = () => {
    const m = dig(((SIZES as Record<string, number[]>)[u.level] || [11, 15])[i]),
      { size, open, end } = m,
      cells = open.map((o) => h('i', { className: o ? '' : 'rock' })),
      pen = h('div', { className: 'maze', role: 'img', ariaLabel: tr('A dark maze') }, ...cells),
      info = h('p', { className: 'mut' }),
      t0 = now();
    let at = m.start,
      done = false,
      cost = 0,
      busy = 0;
    pen.style.setProperty('--n', size);
    (pen as Probe).way = () => {
      const d = steps(open, size, end);
      return [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].find(([x, y]) => d[at + x + y * size] === d[at] - 1);
    };
    // Enough time to look around, then it costs a little.
    const slack = 25 + m.best * 0.7,
      worth = () => Math.max(15, 50 - Math.max(0, (now() - t0) / 1000 - slack) / 2) - cost;
    const paint = () => {
      const x = at % size,
        y = (at / size) | 0;
      cells.forEach((e, k) => {
        const far = Math.hypot((k % size) - x, ((k / size) | 0) - y);
        e.classList.toggle('lit', far <= SEE);
        if (far <= SEE) e.classList.add('seen');
        e.classList.toggle('me', k === at);
        if (k === end && far <= SEE && !e.firstChild) e.append(art('Present'));
      });
    };
    const step = (x: number, y: number | undefined) => {
      const to = at + x + y! * size;
      if (done || u.over() || !open[to]) return false;
      at = to;
      paint();
      if (at !== end) return true;
      done = true;
      u.stop!();
      fx('ok');
      move(cells[at], [{ scale: 1 }, { scale: 2 }, { scale: 1 }], 500);
      cells.forEach((e) => e.classList.add('lit'));
      u.add(worth(), 50);
      later(next, 1100);
      return false;
    };
    // A swipe or an arrow on the screen runs on to the next corner or crossing.
    const run = (x: number, y: number) => {
      const me = ++busy,
        go = () => {
          if (me !== busy || !step(x, y)) return;
          const side = [at + y + x * size, at - y - x * size];
          if (open[at + x + y * size] && !side.some((k) => open[k])) later(go, 55);
        };
      if (!open[at + x + y * size])
        move(pen, [{ translate: '0 0' }, { translate: `${x * 5}px ${y * 5}px` }, { translate: '0 0' }], 160);
      go();
    };
    info.textContent = tr`Maze ${i + 1} of ${ROUNDS}. Somewhere in the dark there is a present.`;
    paint();
    u.body.replaceChildren(
      info,
      pen,
      dpad(run),
      h(
        'div',
        { className: 'row', style: 'margin-top:12px' },
        u.hint(
          5,
          () => {
            const [x, y] = [(end % size) - (at % size), ((end / size) | 0) - ((at / size) | 0)];
            return Math.abs(x) > Math.abs(y)
              ? x > 0
                ? tr('The present is far to the right.')
                : tr('The present is far to the left.')
              : y > 0
                ? tr('The present is far down.')
                : tr('The present is far up.');
          },
          () => (cost = 5),
        ),
      ),
    );
    setKeys((e) => {
      const w = wayOf(e);
      if (!w) return;
      e.preventDefault();
      busy++;
      step(...w);
    });
    turnTo = run;
    u.slide();
    u.timer(100, () => {
      done = true;
      cells.forEach((e) => e.classList.add('lit'));
      if (!cells[end].firstChild) cells[end].append(art('Present'));
      u.say(tr('Out of time. The present was here.'), 'bad');
      u.add(0, 50);
      later(next, 1600);
    });
  };
  let turnTo: (x: number, y: number) => void = () => {};
  const next = () => {
    if (++i >= ROUNDS) return u.end(u.raw || 0, tr('Out of the dark again.'));
    u.say('');
    u.turn();
    round();
  };
  const hold = swipes(
    u.body,
    (x, y) => {
      hold();
      turnTo(x, y);
    },
    { turns: true },
  );
  (document.activeElement as HTMLElement | null)?.blur();
  u.rounds(ROUNDS);
  round();
}
