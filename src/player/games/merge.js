import { tr } from '../../shared/i18n.js';
import { h, rnd } from '../../shared/dom.js';
import { D } from '../state.js';
import { setKeys } from '../loop.js';
import { move as animate, fx } from '../fx.js';
import { N, LINE, shift, origin } from '../push.js';

export default function merge(u) {
  const goal = { easy: 128, hard: 512 }[D.level] || 256;
  let g = Array(N * N).fill(0);
  const cells = g.map(() => h('div')),
    pen = h('div', { className: 'merge' }, ...cells);
  pen.setAttribute('role', 'group');
  const add = () => {
    const free = g.flatMap((v, i) => (v ? [] : [i])),
      i = free[rnd(free.length)];
    g[i] = rnd(10) ? 2 : 4;
    return i;
  };
  const score = () => {
    // The last doublings count most: the goal is 100, half of it 70, a quarter 45, then 25 and 10.
    const steps = Math.round(Math.log2(goal / Math.max(...g)));
    return [100, 70, 45, 25, 10][Math.max(0, steps)] || 0;
  };
  const paint = (fresh = [], grown = [], from = []) => {
    const w = from.length ? cells[1].offsetLeft - cells[0].offsetLeft : 0;
    cells.forEach((c, i) => {
      c.textContent = g[i] || '';
      c.className = g[i] ? 'v' + Math.min(11, Math.log2(g[i])) : '';
      if (fresh.includes(i)) animate(c, [{ transform: 'scale(.3)' }, { transform: 'none' }], 130);
      if (g[i] && w && from[i] !== i)
        animate(
          c,
          [
            {
              translate: `${((from[i] % N) - (i % N)) * w}px ${(((from[i] / N) | 0) - ((i / N) | 0)) * w}px`,
              zIndex: 1,
            },
            { translate: '0 0', zIndex: 1 },
          ],
          { duration: 110, easing: 'ease-out' },
        );
      if (grown.includes(i)) animate(c, [{ transform: 'scale(1.16)' }, { transform: 'none' }], 150);
    });
    pen.setAttribute('aria-label', [0, 1, 2, 3].map((y) => g.slice(y * N, y * N + N).join(' ')).join(', '));
  };
  const go = (way) => {
    if (u.over()) return;
    const n = shift(g, way);
    if (n.every((v, i) => v === g[i])) return;
    const grown = n.flatMap((v, i) => (v > g[i] && g.includes(v / 2) ? [i] : []));
    const from = origin(g, way);
    g = n;
    const i = add();
    fx('tick');
    paint([i], grown, from);
    if (score()) u.set(score(), 'Score ');
    if (Math.max(...g) >= goal) return u.end(100, tr`You made ${goal}.`, 700);
    if (Object.keys(LINE).every((w) => shift(g, w).every((v, k) => v === g[k])))
      u.end(score(), tr`No more moves. Your biggest tile was ${Math.max(...g)}.`, 700);
  };
  setKeys((e) => {
    const w = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
    }[e.key];
    if (!w) return;
    e.preventDefault();
    go(w);
  });
  let down = null;
  pen.onpointerdown = (e) => {
    down = [e.clientX, e.clientY];
    pen.setPointerCapture(e.pointerId);
  };
  pen.onpointerup = (e) => {
    if (!down) return;
    const x = e.clientX - down[0],
      y = e.clientY - down[1];
    down = null;
    if (Math.max(Math.abs(x), Math.abs(y)) < 20) return;
    go(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up');
  };
  pen.onpointercancel = () => (down = null);
  document.activeElement?.blur();
  add();
  add();
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr`Swipe or use the arrow keys. Equal tiles join into one. Make ${goal} for full points. No clock here.`,
    }),
    pen,
  );
  paint();
}
