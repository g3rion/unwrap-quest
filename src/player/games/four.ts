import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h } from '../../shared/dom.ts';
import { later } from '../loop.ts';
import { fx, move } from '../fx.ts';
import { H, empty, open, drop, line, best, answer } from '../four-rules.ts';
// Against the computer. The player has the discs with a star and begins.
const LEVEL = { easy: { depth: 2, slip: 45 }, normal: { depth: 4, slip: 22 }, hard: { depth: 5, slip: 6 } };
export default function four(u: Ui) {
  const how = LEVEL[u.level] || LEVEL.normal;
  let b = empty(),
    mine = true,
    discs = 0,
    cost = 0;
  const info = h('p', { className: 'mut', role: 'status' }),
    cols = b.map((_, i) =>
      h('button', { type: 'button', onclick: () => mine && play(i, 0) }, ...Array.from({ length: H }, () => h('i'))),
    ),
    pen = h('div', { className: 'four' }, ...cols);
  const hole = (x: number, y: number) => cols[x].children[H - 1 - y];
  (pen as Probe).board = () => b;
  (pen as Probe).mine = () => mine && !u.over();
  const paint = () =>
    b.forEach((c, x) => {
      cols[x].setAttribute(
        'aria-label',
        tr`Column ${x + 1}: ` + (c.length ? c.map((d) => (d ? tr('theirs') : tr('yours'))).join(', ') : tr('Empty')),
      );
      cols[x].disabled = c.length === H;
      for (let y = 0; y < H; y++) hole(x, y).className = c[y] === undefined ? '' : c[y] ? 'theirs' : 'yours';
    });
  const play = (x: number, who: number) => {
    if (u.over() || b[x].length >= H) return;
    b = drop(b, x, who);
    if (!who) discs++;
    mine = false;
    paint();
    fx('tick');
    const y = b[x].length - 1;
    move(hole(x, y), [{ translate: `0 ${-(H - y) * 100}%` }, { translate: '0 0' }], {
      duration: 130 + (H - y) * 45,
      easing: 'cubic-bezier(.5,0,.9,.6)',
    });
    const row = line(b, x);
    if (row) {
      u.stop!();
      row.forEach(([a, c]) => hole(a, c).classList.add('won'));
      return who
        ? u.end(Math.min(40, discs * 3) - Math.min(cost, 3), tr('Four in a row, but not yours. Try again!'), 1000)
        : u.end(100 - cost, tr('Four in a row. You win!'), 1000);
    }
    if (!open(b).length) return u.end(60 - cost, tr('The board is full. A draw.'), 800);
    if (!who) {
      info.textContent = tr('The computer is thinking…');
      return later(() => play(answer(b, 1, how), 1), 520);
    }
    turn();
  };
  const turn = () => {
    mine = true;
    info.textContent = tr('Your turn. Pick a column.');
    // Whoever walks away gets what the discs so far are worth.
    u.timer(60, () => u.end(Math.min(40, discs * 3), tr('Out of time.')));
  };
  paint();
  u.body.append(
    info,
    pen,
    h(
      'div',
      { className: 'row' },
      u.hint(
        10,
        () => (mine ? tr`Column ${best(b, 0, 5) + 1} looks good.` : { free: tr('Wait for your turn.') }),
        () => (cost = 10),
      ),
    ),
  );
  turn();
}
