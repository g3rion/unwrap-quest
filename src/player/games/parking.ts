import type { Ui } from '../play.ts';
import { art } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import levels from '../../../data/parking.txt';
import { draw } from '../state.ts';
import { fx, move } from '../fx.ts';
const N = 6,
  ALL = levels
    .trim()
    .split('\n')
    .map((l) => l.split(' ')),
  COLOURS = [
    '#5b8def',
    '#4fae7c',
    '#c084e8',
    '#e0a03c',
    '#4bb7c4',
    '#d9739b',
    '#8c98ad',
    '#a3b34d',
    '#b98763',
    '#7d7fe0',
    '#5fa8a0',
    '#c9a0a0',
  ];

export default function parking(u: Ui) {
  const [lo, hi] = ({ easy: [0, 6], hard: [11, 99] } as Record<string, number[]>)[u.level] || [7, 10],
    [map, least] = draw(
      'park' + lo,
      1,
      ALL.filter(([, n]) => (n as unknown as number) >= lo && (n as unknown as number) <= hi),
      0,
    )[0],
    cars = [...new Set(map.replaceAll('.', ''))].sort().map((c) => {
      const at = [...map].flatMap((x, i) => (x === c ? [i] : []));
      return { x: at[0] % N, y: (at[0] / N) | 0, len: at.length, dir: at[1] - at[0] === 1 ? 0 : 1 };
    }),
    first = cars.map((c) => ({ ...c }));
  let count = 0,
    was = -1;
  const past: [number, number][] = [];
  const pos = (c: { x: number; y: number; len: number; dir: number }) => (c.dir ? c.y : c.x);
  // How far a car can go each way: [back, forward]
  const room = (c: { x: number; y: number; len: number; dir: number }) => {
    const full = new Set(
      cars
        .filter((o) => o !== c)
        .flatMap((o) => Array.from({ length: o.len }, (_, k) => (o.dir ? (o.y + k) * N + o.x : o.y * N + o.x + k))),
    );
    const free = (p: number) => p >= 0 && p < N && !full.has(c.dir ? p * N + c.x : c.y * N + p);
    let a = 0,
      b = 0;
    while (free(pos(c) - a - 1)) a++;
    while (free(pos(c) + c.len + b)) b++;
    return [a, b];
  };
  // Every spare move costs a little. A few are free, nobody has to find the shortest way.
  const free = Math.max(+least + 4, Math.ceil((least as unknown as number) * 1.7)),
    worth = () => Math.max(50, 100 - Math.max(0, count - free) * 3);
  // `shift` is how far the finger has already dragged the car, in pixels.
  const slide = (i: number, by: number, shift = 0) => {
    const c = cars[i],
      [a, b] = room(c);
    const want = Math.sign(by);
    by = Math.max(-a, Math.min(b, by));
    if (!by || u.over()) {
      // Something is in the way: a small knock.
      const at = c.dir ? `0 ${want * 5}px` : `${want * 5}px 0`;
      if (shift) place(i, shift);
      else if (want && !u.over()) move(els[i], [{ translate: '0 0' }, { translate: at }, { translate: '0 0' }], 150);
      return;
    }
    // Pushing the same car on is still the same move, and pushing it back to where it was takes the move back.
    if (was !== i) {
      past.push([i, pos(c)]);
      count++;
    }
    was = i;
    c[c.dir ? 'y' : 'x'] += by;
    if (pos(c) === past.at(-1)![1]) {
      past.pop();
      count--;
      was = past.length ? past.at(-1)![0] : -1;
    }
    fx('tick');
    place(i, shift - by * size());
    info();
    u.set(worth());
    if (!i && cars[0].x === N - cars[0].len) {
      els[0].classList.add('out');
      u.end(worth(), tr`Out in ${count} moves. The shortest way takes ${least}.`, 900);
    }
  };
  const lot = h('div', { className: 'lot' }),
    size = () => lot.clientWidth / N;
  const els = cars.map((c, i) => {
    const e = h('button', {
      type: 'button',
      className: 'car' + (i ? '' : ' mine'),
    });
    if (!i) e.append(art('Present'));
    if (i) e.style.background = COLOURS[(i - 1) % COLOURS.length];
    let start: number | null = null,
      reach: number[],
      one: number;
    const dragged = (ev: PointerEvent) =>
      Math.max(-reach[0] * one, Math.min(reach[1] * one, (c.dir ? ev.clientY : ev.clientX) - start!));
    e.onpointerdown = (ev) => {
      if (u.over()) return;
      start = c.dir ? ev.clientY : ev.clientX;
      // Measured once. Asking the page on every move makes the car stutter.
      reach = room(c);
      one = size();
      e.getAnimations().forEach((a) => a.cancel());
      e.setPointerCapture(ev.pointerId);
    };
    e.onpointermove = (ev) => {
      if (start === null) return;
      const d = dragged(ev);
      e.style.translate = c.dir ? `0 ${d}px` : `${d}px 0`;
    };
    e.onpointerup = (ev) => {
      if (start === null) return;
      const d = dragged(ev),
        pull = (c.dir ? ev.clientY : ev.clientX) - start;
      start = null;
      slide(i, Math.round(d / one) || (Math.abs(d) < 1 && Math.abs(pull) > one / 3 ? Math.sign(pull) : 0), d);
    };
    e.onpointercancel = () => {
      start = null;
      place(i);
    };
    e.onkeydown = (ev) => {
      const by = (c.dir ? { ArrowUp: -1, ArrowDown: 1 } : { ArrowLeft: -1, ArrowRight: 1 })[
        ev.key as 'ArrowUp' & 'ArrowLeft'
      ];
      if (!by) return;
      ev.preventDefault();
      slide(i, by);
    };
    return e;
  });
  // Puts a car on its square. `from` is how many pixels away it is seen now, and it glides in from there.
  const place = (i: number, from = 0) => {
    const c = cars[i],
      s = els[i].style;
    s.translate = '';
    s.left = (c.x * 100) / N + '%';
    s.top = (c.y * 100) / N + '%';
    s.width = ((c.dir ? 1 : c.len) * 100) / N + '%';
    s.height = ((c.dir ? c.len : 1) * 100) / N + '%';
    if (from)
      move(els[i], [{ translate: c.dir ? `0 ${from}px` : `${from}px 0` }, { translate: '0 0' }], {
        duration: Math.min(220, 90 + Math.abs(from)),
        easing: 'cubic-bezier(.2,.8,.3,1)',
      });
    els[i].setAttribute(
      'aria-label',
      (i ? tr`Car ${i}` : tr('Your car')) + tr`, row ${c.y + 1}, column ${c.x + 1}. Move it with the arrow keys.`,
    );
  };
  const text = h('span', { className: 'mut' }),
    info = () => {
      text.textContent =
        count <= free ? tr`Moves: ${count} of ${free} free` : tr`Moves: ${count}, ${count - free} too many`;
      undo.disabled = !past.length;
    },
    undo = btn(tr('Undo'), () => {
      if (u.over() || !past.length) return;
      const [i, at] = past.pop()!,
        c = cars[i],
        by = pos(c) - at;
      c[c.dir ? 'y' : 'x'] = at;
      count--;
      was = past.length ? past.at(-1)![0] : -1;
      place(i, by * size());
      info();
      u.set(worth());
    });
  lot.append(h('i', { className: 'gate', textContent: '➜' }), ...els);
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr('Get the car with the present out on the right. Drag the other cars out of its way.'),
    }),
    lot,
    h(
      'div',
      { className: 'row' },
      undo,
      btn(tr('Start again'), () => {
        if (u.over()) return;
        first.forEach((c, i) => {
          const by = pos(cars[i]) - pos(c);
          Object.assign(cars[i], c);
          place(i, by * size());
        });
        count = past.length = 0;
        was = -1;
        info();
        u.set(100);
      }),
      text,
    ),
  );
  cars.forEach((_, i) => place(i));
  info();
  u.set(100);
  u.timer(360, () => u.end(0, tr('Out of time.')));
}
