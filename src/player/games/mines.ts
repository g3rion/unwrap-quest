import type { Ui } from '../play.ts';
import { art, sign } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { fx, move } from '../fx.ts';
import { every, now } from '../loop.ts';

export default function mines(u: Ui) {
  const W = 8,
    N = u.by(6, 9, 12),
    SAFE = W * W - N,
    open = new Set<number>(),
    flags = new Set(),
    t0 = now();
  let mine: Set<number> | null = null,
    marking = false;
  const near = (i: number | number | undefined) => {
    const x = i! % W,
      y = (i! / W) | 0,
      r = [];
    for (let b = y - 1; b <= y + 1; b++)
      for (let a = x - 1; a <= x + 1; a++)
        if (a >= 0 && a < W && b >= 0 && b < W && (a !== x || b !== y)) r.push(b * W + a);
    return r;
  };
  const count = (i: number) => near(i).filter((k) => mine!.has(k)).length;
  const worth = () => Math.max(60, 100 - Math.max(0, (now() - t0) / 1000 - 90) / 4);
  const mark = (i: number) => {
    if (u.over() || open.has(i)) return;
    flags.has(i) ? flags.delete(i) : flags.add(i);
    fx('tick');
    paint();
    if (flags.has(i))
      move(
        cells[i].firstChild as Element,
        [
          { transform: 'translateY(-130%) rotate(-25deg)', opacity: 0 },
          { transform: 'translateY(8%) scaleY(.8)', opacity: 1, offset: 0.65 },
          { transform: 'none' },
        ],
        { duration: 320, easing: 'ease-out' },
      );
    else move(cells[i], [{ scale: 0.88 }, { scale: 1 }], 160);
  };
  const far = (a: number, b: number) => Math.hypot((a % W) - (b % W), ((a / W) | 0) - ((b / W) | 0));
  // The ground gives way in a ring that spreads from the square that was pressed.
  const dig = (from: number, fresh: number[]) => {
    for (const c of fresh) {
      const o = { duration: 280, delay: far(from, c) * 45, easing: 'ease-out', fill: 'backwards' } as const;
      move(
        cells[c],
        [
          { background: 'var(--cover)', scale: 1 },
          { background: 'color-mix(in srgb, var(--hot) 45%, var(--cover))', scale: 0.8, offset: 0.45 },
          { background: 'var(--deep)', scale: 1 },
        ],
        o,
      );
      const n = cells[c].firstChild as Element | null;
      if (n)
        move(
          n,
          [
            { opacity: 0, scale: 0.2 },
            { opacity: 0, scale: 0.2, offset: 0.4 },
            { opacity: 1, scale: 1 },
          ],
          o,
        );
    }
  };
  // The mine that was hit goes off first, the others follow the nearer they are, and the field shakes.
  const blast = (from: number) => {
    move(
      field,
      [0, -9, 8, -6, 5, -3, 0].map((x, k) => ({ transform: `translate(${x}px, ${k % 2 ? 4 : -3}px)` })),
      { duration: 420, easing: 'ease-out' },
    );
    for (const c of mine!) {
      const delay = far(from, c) * 85,
        ring = h('i', { className: 'ring' });
      cells[c].classList.add('boom');
      cells[c].append(ring);
      move(
        cells[c].firstChild as Element,
        [{ scale: 0, opacity: 0 }, { scale: 1.9, opacity: 1, offset: 0.4 }, { scale: 1 }],
        {
          duration: 380,
          delay,
          easing: 'ease-out',
          fill: 'backwards',
        },
      );
      const run = move(
        ring,
        [
          { scale: 0.2, opacity: 1 },
          { scale: c === from ? 5 : 2.6, opacity: 0 },
        ],
        {
          duration: 520,
          delay,
          easing: 'ease-out',
          fill: 'both',
        },
      );
      if (run) run.onfinish = () => ring.remove();
      else ring.remove();
    }
  };
  const step = (i: number) => {
    if (u.over() || open.has(i)) return;
    if (marking) return mark(i);
    if (flags.has(i)) return;
    // The mines are laid after the first step, which is always safe.
    mine ??= new Set(shuffle([...Array(W * W).keys()].filter((k) => k !== i && !near(i).includes(k))).slice(0, N));
    if (mine.has(i)) {
      paint(true);
      blast(i);
      u.say(tr('Boom.'), 'bad');
      return u.end((open.size / SAFE) * 50, tr`You cleared ${open.size} of ${SAFE} squares.`, 1300);
    }
    const q = [i],
      was = new Set(open);
    while (q.length) {
      const c = q.pop()!;
      if (open.has(c) || flags.has(c)) continue;
      open.add(c);
      if (!count(c)) q.push(...near(c));
    }
    fx('tick');
    paint();
    dig(
      i,
      [...open].filter((c) => !was.has(c)),
    );
    if (open.size === SAFE) {
      // The mines that are left turn into flowers.
      for (const c of mine) {
        cells[c].replaceChildren(h('span', {}, art('Flower')));
        move(
          cells[c].firstChild as Element,
          [{ scale: 0, rotate: '-90deg' }, { scale: 1.3, offset: 0.7 }, { scale: 1 }],
          {
            duration: 420,
            delay: 250 + far(i, c) * 60,
            fill: 'backwards',
          },
        );
      }
      u.end(worth(), tr('The field is clear.'), 1200);
    }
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
  const field = h('div', { className: 'mines' }, ...cells);
  const paint = (all?: boolean) => {
    cells.forEach((c, i) => {
      const o = open.has(i),
        k = o ? count(i) : 0,
        f = flags.has(i);
      c.className = o ? 'open n' + k : '';
      const mark = String(all && mine!.has(i) ? 'Bomb' : o ? k || '' : f ? 'Flag' : '');
      if ((c.dataset.sign || '') !== mark) c.replaceChildren(...(mark ? [h('span', {}, sign(mark))] : []));
      c.dataset.sign = mark;
      c.setAttribute(
        'aria-label',
        tr`Row ${((i / W) | 0) + 1}, column ${(i % W) + 1}, ${o ? k + ' nearby' : f ? 'flagged' : 'closed'}`,
      );
    });
    left.textContent = tr`${N - flags.size} mines left to flag`;
  };
  const named = () => mode.replaceChildren(art('Flag'), ' ' + tr`Flag mode: ${marking ? 'on' : 'off'}`);
  const left = h('span', { className: 'mut' }),
    mode = btn('', () => {
      marking = !marking;
      named();
      mode.setAttribute('aria-pressed', marking);
    });
  named();
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr(
        'A number tells how many of the squares around it hide a mine. Right-click, or use flag mode, to mark one.',
      ),
    }),
    field,
    h('div', { className: 'row' }, mode, left),
  );
  paint();
  u.set(100);
  every(() => !u.over() && u.set(worth()), 5000);
  u.timer(300, () => u.end((open.size / SAFE) * 50, tr('Out of time.')));
}
