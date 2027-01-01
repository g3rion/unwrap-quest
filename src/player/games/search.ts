import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { P, draw, inPolish } from '../state.ts';
import { fx, move } from '../fx.ts';
const N = 10;

export default function search(u: Ui) {
  const words = draw(
    'search',
    6,
    P.wordle.filter((x) => x.w.length <= 8),
  ).map((x) => x.w.toUpperCase());
  const dirs =
    u.level === 'easy'
      ? [
          [1, 0],
          [0, 1],
        ]
      : u.level === 'hard'
        ? [
            [1, 0],
            [0, 1],
            [1, 1],
            [1, -1],
            [-1, 0],
            [0, -1],
          ]
        : [
            [1, 0],
            [0, 1],
            [1, 1],
          ];
  const LETTERS = inPolish() ? 'AAABCDEEFGHIIJKLŁMNOOPRSTUWYZĄĘÓŚŻ' : 'ABCDEFGHIKLMNOPRSTUWY';
  let grid: string[];
  // Longest words first. In the rare case one doesn't fit, start again.
  const lay = () => {
    grid = Array(N * N).fill('');
    return [...words]
      .sort((a, b) => b.length - a.length)
      .every((w) => {
        for (let k = 0; k < 300; k++) {
          const [dx, dy] = dirs[rnd(dirs.length)],
            x = rnd(N),
            y = rnd(N),
            ex = x + dx * (w.length - 1),
            ey = y + dy * (w.length - 1);
          if (ex < 0 || ey < 0 || ex >= N || ey >= N) continue;
          const at = [...w].map((_, i) => (y + dy * i) * N + x + dx * i);
          if (at.some((c, i) => grid[c] && grid[c] !== w[i])) continue;
          at.forEach((c, i) => (grid[c] = w[i]));
          return true;
        }
        return false;
      });
  };
  while (!lay());
  grid = grid!.map((c) => c || LETTERS[rnd(LETTERS.length)]);
  const found = new Set();
  let from: number | null = null,
    down: number | null = null;
  const line = (a: number, b: number) => {
    const ax = a % N,
      ay = (a / N) | 0,
      dx = (b % N) - ax,
      dy = ((b / N) | 0) - ay,
      n = Math.max(Math.abs(dx), Math.abs(dy));
    if (!n || (dx && dy && Math.abs(dx) !== Math.abs(dy))) return [];
    return Array.from({ length: n + 1 }, (_, i) => (ay + Math.sign(dy) * i) * N + ax + Math.sign(dx) * i);
  };
  const mark = (at: number[]) => cells.forEach((c, i) => c.classList.toggle('sel', at.includes(i)));
  const pick = (a: number, b: number) => {
    const at = line(a, b),
      s = at.map((i) => grid[i]).join(''),
      w = words.find((x) => !found.has(x) && (x === s || x === [...s].reverse().join('')));
    from = null;
    mark([]);
    if (!w) return at.length && u.say(tr('That isn’t one of the words.'), 'bad');
    found.add(w);
    at.forEach((i, k) => {
      cells[i].classList.add('hit');
      move(cells[i], [{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 300, delay: k * 45 });
    });
    names[words.indexOf(w)].className = 'okay';
    u.say('');
    fx('ok');
    u.set((found.size / words.length) * 100, 'Score ');
    if (found.size === words.length) u.end(100, tr('You found every word.'), 400);
  };
  // Drag from the first letter to the last, or click the two ends.
  const tap = (i: number) => {
    if (u.over()) return;
    if (from === null) {
      from = i;
      mark([i]);
    } else if (from === i) {
      from = null;
      mark([]);
    } else pick(from, i);
  };
  // Goes by the place in the grid: a letter that has just been found grows for a moment and lies over the ones beside it.
  const over = (e: PointerEvent) => {
    const r = box.getBoundingClientRect(),
      x = Math.floor(((e.clientX - r.left) / r.width) * N),
      y = Math.floor(((e.clientY - r.top) / r.height) * N);
    return x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x;
  };
  const cells = grid.map((c, i) =>
    h('button', {
      type: 'button',
      textContent: c,
      ariaLabel: tr`${c}, row ${((i / N) | 0) + 1}, column ${(i % N) + 1}`,
      onclick: (e) => e.detail === 0 && tap(i),
    }),
  );
  const names = words.map((w) => h('span', { textContent: w }));
  const box = h('div', { className: 'search' }, ...cells);
  box.onpointerdown = (e) => {
    down = over(e);
    if ((e.target as Element).hasPointerCapture?.(e.pointerId))
      (e.target as Element).releasePointerCapture(e.pointerId);
  };
  box.onpointermove = (e) => {
    if (down === null || down < 0 || u.over()) return;
    const i = over(e);
    if (i >= 0 && i !== down) mark(line(down, i));
  };
  box.onpointerup = (e) => {
    const i = over(e),
      a = down;
    down = null;
    if (a === null || a < 0 || i < 0 || u.over()) return mark([]);
    if (i === a) tap(i);
    else pick(a, i);
  };
  box.onpointercancel = () => {
    down = null;
    mark([]);
  };
  u.body.append(
    h('p', { className: 'mut', textContent: tr('Drag across a word, or click its first and last letter.') }),
    box,
    h('p', { className: 'names' }, ...names),
  );
  u.timer(180, () =>
    u.end(
      (found.size / words.length) * 100,
      tr`Out of time. Missing: ${words.filter((w) => !found.has(w)).join(', ')}.`,
    ),
  );
}
