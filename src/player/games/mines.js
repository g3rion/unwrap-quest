import { tr } from '../../shared/i18n.js';
import { h, btn, shuffle } from '../../shared/dom.js';
import { fx } from '../fx.js';
import { every, now } from '../loop.js';

export default function mines(u) {
  const W = 8,
    N = 9,
    SAFE = W * W - N,
    open = new Set(),
    flags = new Set(),
    t0 = now();
  let mine = null,
    marking = false;
  const near = (i) => {
    const x = i % W,
      y = (i / W) | 0,
      r = [];
    for (let b = y - 1; b <= y + 1; b++)
      for (let a = x - 1; a <= x + 1; a++)
        if (a >= 0 && a < W && b >= 0 && b < W && (a !== x || b !== y)) r.push(b * W + a);
    return r;
  };
  const count = (i) => near(i).filter((k) => mine.has(k)).length;
  const worth = () => Math.max(60, 100 - Math.max(0, (now() - t0) / 1000 - 90) / 4);
  const mark = (i) => {
    if (u.over() || open.has(i)) return;
    flags.has(i) ? flags.delete(i) : flags.add(i);
    fx('tick');
    paint();
  };
  const step = (i) => {
    if (u.over() || open.has(i)) return;
    if (marking) return mark(i);
    if (flags.has(i)) return;
    // The mines are laid after the first step, which is always safe.
    mine ??= new Set(shuffle([...Array(W * W).keys()].filter((k) => k !== i && !near(i).includes(k))).slice(0, N));
    if (mine.has(i)) {
      paint(true);
      u.say(tr('Boom.'), 'bad');
      return u.end((open.size / SAFE) * 50, tr`You cleared ${open.size} of ${SAFE} squares.`, 700);
    }
    const q = [i];
    while (q.length) {
      const c = q.pop();
      if (open.has(c) || flags.has(c)) continue;
      open.add(c);
      if (!count(c)) q.push(...near(c));
    }
    fx('tick');
    paint();
    if (open.size === SAFE) u.end(worth(), tr('The field is clear.'), 400);
  };
  const cells = Array.from({ length: W * W }, (_, i) =>
    h('button', {
      type: 'button',
      onclick: () => step(i),
      oncontextmenu: (e) => {
        e.preventDefault();
        mark(i);
      },
    }),
  );
  const paint = (all) => {
    cells.forEach((c, i) => {
      const o = open.has(i),
        k = o ? count(i) : 0,
        f = flags.has(i);
      c.className = o ? 'open n' + k : '';
      c.textContent = all && mine.has(i) ? '💣' : o ? k || '' : f ? '🚩' : '';
      c.setAttribute(
        'aria-label',
        tr`Row ${((i / W) | 0) + 1}, column ${(i % W) + 1}, ${o ? k + ' nearby' : f ? 'flagged' : 'closed'}`,
      );
    });
    left.textContent = tr`${N - flags.size} mines left to flag`;
  };
  const left = h('span', { className: 'mut' }),
    mode = btn(tr('🚩 Flag mode: off'), () => {
      marking = !marking;
      mode.textContent = tr`🚩 Flag mode: ${marking ? 'on' : 'off'}`;
      mode.setAttribute('aria-pressed', marking);
    });
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr(
        'A number tells how many of the squares around it hide a mine. Right-click, or use flag mode, to mark one.',
      ),
    }),
    h('div', { className: 'mines' }, ...cells),
    h('div', { className: 'row' }, mode, left),
  );
  paint();
  u.set(100);
  every(() => !u.over() && u.set(worth()), 5000);
  u.timer(300, () => u.end((open.size / SAFE) * 50, tr('Out of time.')));
}
