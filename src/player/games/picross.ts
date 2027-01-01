import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, rnd } from '../../shared/dom.ts';
import { fx, move } from '../fx.ts';
import { every, now } from '../loop.ts';
import { puzzle, runs, same } from '../picross-puzzle.ts';

export default function picross(u: Ui) {
  const { g, rows, cols } = puzzle(u.by(5, 5, 6)),
    // On the easy level every other row begins with one square done.
    on = g.map((r, y) => r.map((v, x) => (u.by(true, false, false) && x === (y * 2 + 1) % r.length ? (v ? 1 : 2) : 0))),
    t0 = now();
  let cost = 0;
  // 0 empty, 1 filled, 2 crossed out as a note
  const worth = () => Math.max(50, 100 - Math.max(0, (now() - t0) / 1000 - 90) / 4) - cost;
  const cells = g.map((r, y) =>
    r.map((_, x) =>
      h('button', {
        type: 'button',
        onclick: () => {
          if (!u.over()) {
            on[y][x] = ((on[y][x] + 1) % 3) as 0 | 1 | 2;
            fx('tick');
            paint();
            move(cells[y][x], [{ scale: 0.6 }, { scale: 1.08 }, { scale: 1 }], 170);
          }
        },
        oncontextmenu: (e) => {
          e.preventDefault();
          if (!u.over()) {
            on[y][x] = on[y][x] === 2 ? 0 : 2;
            paint();
          }
        },
      }),
    ),
  );
  const top = cols.map((c) => h('span', { textContent: c.join('\n') })),
    side = rows.map((r) => {
      const e = h('span', { textContent: r.join(' ') });
      e.dataset.side = '';
      return e;
    });
  const paint = () => {
    const f = on.map((r) => r.map((v) => +(v === 1)));
    cells.forEach((r, y) =>
      r.forEach((c, x) => {
        const v = on[y][x];
        c.className = v === 1 ? 'fill' : '';
        c.textContent = v === 2 ? '×' : '';
        c.setAttribute('aria-label', tr`Row ${y + 1}, column ${x + 1}, ${['empty', 'filled', 'crossed out'][v]}`);
      }),
    );
    const okR = rows.map((r, y) => same(runs(f[y]), r)),
      okC = cols.map((c, x) => same(runs(f.map((r) => r[x])), c));
    side.forEach((s, y) => (s.className = okR[y] ? 'okay' : ''));
    top.forEach((s, x) => (s.className = okC[x] ? 'okay' : ''));
    if (okR.every(Boolean) && okC.every(Boolean)) u.end(worth(), tr('Every number is right.'), 400);
  };
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr(
        'The numbers say how many squares in a row are filled, with a gap between groups. Click once to fill, twice to cross out.',
      ),
    }),
    h(
      'div',
      { className: 'picross', style: `--n:${g.length}` },
      h('i'),
      ...top,
      ...cells.flatMap((r, y) => [side[y], ...r]),
    ),
    u.hint(
      10,
      () => {
        const w: number[][] = [];
        g.forEach((r, y) =>
          r.forEach((v, x) => {
            if (v !== +(on[y][x] === 1)) w.push([y, x]);
          }),
        );
        const [y, x] = w[rnd(w.length)];
        on[y][x] = g[y][x] ? 1 : 2;
        paint();
        return tr`Row ${y + 1}, square ${x + 1} is ${g[y][x] ? 'filled' : 'empty'}. It’s on the grid now.`;
      },
      () => (cost = 10),
    ),
  );
  u.set(100);
  paint();
  every(() => !u.over() && u.set(worth()), 5000);
  u.timer(300, () => u.end(0, tr('Out of time.')));
}
