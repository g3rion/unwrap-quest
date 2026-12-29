import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h } from '../../shared/dom.ts';
import { every, later, now, setKeys } from '../loop.ts';
import { fx, glide } from '../fx.ts';
import { swipes } from '../swipe.ts';
import { wayOf } from '../pad.ts';
import { mixed, move, near, track } from '../slide-rules.ts';
// The old puzzle with a gap. 3 × 3 for a relaxed pace, otherwise 15 tiles.
export default function slide(u: Ui) {
  const [n, steps] = ({ easy: [3, 14], hard: [4, 60] } as Record<string, number[]>)[u.level] || [4, 26],
    t0 = now(),
    start = mixed(n, steps);
  let { g, trail } = start,
    moves = 0,
    cost = 0;
  const worth = () =>
    Math.max(40, 100 - Math.max(0, moves - steps * 3) / 4 - Math.max(0, (now() - t0) / 1000 - (n > 3 ? 180 : 90)) / 4) -
    cost;
  const tiles = start.home.slice(0, -1).map((t) => {
      const e = h('button', { type: 'button', textContent: t, onclick: () => go(g.indexOf(t)) });
      e.dataset.t = t as unknown as string;
      return e;
    }),
    gap = h('span'),
    pen = h('div', { className: 'fifteen' }),
    info = h('p', { className: 'mut' });
  pen.style.setProperty('--n', n);
  (pen as Probe).next = () => trail.at(-1);
  const paint = () => {
    pen.replaceChildren(...g.map((t) => (t ? tiles[t - 1] : gap)));
    tiles.forEach((e, i) => e.classList.toggle('home', g[i] === i + 1));
    info.textContent = tr`${moves} ${moves === 1 ? 'move' : 'moves'}`;
  };
  const one = (i: number) => {
    trail = track(trail, g[i]);
    g = move(g, i);
    moves++;
  };
  // A press moves the tile, and all between it and the gap along with it.
  const go = (i: number) => {
    if (u.over()) return;
    const o = g.indexOf(0),
      row = ((i / n) | 0) === ((o / n) | 0),
      col = i % n === o % n;
    if (i === o || (!row && !col)) return;
    const by = Math.sign(i - o) * (row ? 1 : n);
    glide(
      pen,
      'button',
      (e) => e.dataset.t,
      () => {
        for (let k = o + by; ; k += by) {
          one(k);
          if (k === i) break;
        }
        paint();
      },
    );
    fx('tick');
    u.set(worth(), 'Worth ', true);
    if (g.every((t, k) => t === start.home[k]))
      u.end(worth(), tr`In order after ${moves} ${moves === 1 ? 'move' : 'moves'}.`, 700);
  };
  // An arrow or a swipe pushes a tile into the gap.
  const push = (x: number, y: number) => {
    const o = g.indexOf(0),
      i = o - x - y * n;
    if (near(g, n).includes(i)) go(i);
  };
  setKeys((e) => {
    const w = e.key.startsWith('Arrow') && wayOf(e);
    if (!w) return;
    e.preventDefault();
    push(...w);
  });
  // A swipe may end on the tile it started on. That isn't a press.
  let swiped = false;
  const hold = swipes(
    u.body,
    (x, y) => {
      swiped = true;
      hold();
      push(x, y);
    },
    { buttons: true },
  );
  pen.addEventListener('pointerdown', () => (swiped = false), true);
  pen.addEventListener('click', (e) => e.detail && swiped && e.stopPropagation(), true);
  paint();
  u.body.append(
    info,
    pen,
    h(
      'div',
      { className: 'row' },
      u.hint(
        10,
        () => {
          const e = tiles[trail.at(-1)! - 1];
          e.classList.add('glow');
          later(() => e.classList.remove('glow'), 4000);
          return tr`Move the tile ${trail.at(-1)}.`;
        },
        () => (cost = 10),
      ),
    ),
  );
  u.set(100);
  every(() => !u.over() && u.set(worth(), 'Worth ', true), 4000);
  u.timer(400, () => u.end(0, tr('Out of time.')));
}
