import { tr } from '../../shared/i18n.js';
import { h, btn } from '../../shared/dom.js';
import levels from '../../../data/parking.txt';
import { D, draw } from '../state.js';
import { fx, move } from '../fx.js';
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

export default function parking(u) {
  const [lo, hi] = { easy: [0, 6], hard: [11, 99] }[D.level] || [7, 10],
    [map, least] = draw(
      'park' + lo,
      1,
      ALL.filter(([, n]) => n >= lo && n <= hi),
      0,
    )[0],
    cars = [...new Set(map.replaceAll('.', ''))].sort().map((c) => {
      const at = [...map].flatMap((x, i) => (x === c ? [i] : []));
      return { x: at[0] % N, y: (at[0] / N) | 0, len: at.length, dir: at[1] - at[0] === 1 ? 0 : 1 };
    }),
    first = cars.map((c) => ({ ...c }));
  let count = 0,
    was = -1;
  const pos = (c) => (c.dir ? c.y : c.x);
  // How far a car can go each way: [back, forward]
  const room = (c) => {
    const full = new Set(
      cars
        .filter((o) => o !== c)
        .flatMap((o) => Array.from({ length: o.len }, (_, k) => (o.dir ? (o.y + k) * N + o.x : o.y * N + o.x + k))),
    );
    const free = (p) => p >= 0 && p < N && !full.has(c.dir ? p * N + c.x : c.y * N + p);
    let a = 0,
      b = 0;
    while (free(pos(c) - a - 1)) a++;
    while (free(pos(c) + c.len + b)) b++;
    return [a, b];
  };
  // Every spare move costs a little. A few are free, nobody has to find the shortest way.
  const worth = () => Math.max(50, 100 - Math.max(0, count - Math.ceil(least * 1.7)) * 3);
  const slide = (i, by) => {
    const c = cars[i],
      [a, b] = room(c);
    const want = Math.sign(by);
    by = Math.max(-a, Math.min(b, by));
    if (!by || u.over()) {
      // Something is in the way: a small knock.
      const at = c.dir ? `0 ${want * 5}px` : `${want * 5}px 0`;
      if (want && !u.over()) move(els[i], [{ translate: '0 0' }, { translate: at }, { translate: '0 0' }], 150);
      return place(i);
    }
    c[c.dir ? 'y' : 'x'] += by;
    if (was !== i) count++;
    was = i;
    fx('tick');
    place(i);
    info();
    u.set(worth());
    if (!i && cars[0].x === N - cars[0].len) {
      els[0].classList.add('out');
      u.end(worth(), tr`Out in ${count} moves. The shortest way takes ${least}.`, 900);
    }
  };
  const lot = h('div', { className: 'lot' });
  const els = cars.map((c, i) => {
    const e = h('button', {
      type: 'button',
      className: 'car' + (i ? '' : ' mine'),
      textContent: i ? '' : '🎁',
    });
    if (i) e.style.background = COLOURS[(i - 1) % COLOURS.length];
    let start = null;
    const size = () => lot.clientWidth / N;
    e.onpointerdown = (ev) => {
      if (u.over()) return;
      start = c.dir ? ev.clientY : ev.clientX;
      e.setPointerCapture(ev.pointerId);
    };
    e.onpointermove = (ev) => {
      if (start === null) return;
      const [a, b] = room(c),
        d = Math.max(-a, Math.min(b, ((c.dir ? ev.clientY : ev.clientX) - start) / size()));
      e.style.transition = 'none';
      e.style.transform = c.dir ? `translateY(${d * size()}px)` : `translateX(${d * size()}px)`;
    };
    e.onpointerup = (ev) => {
      if (start === null) return;
      const d = ((c.dir ? ev.clientY : ev.clientX) - start) / size();
      start = null;
      slide(i, Math.round(d));
    };
    e.onpointercancel = () => {
      start = null;
      place(i);
    };
    e.onkeydown = (ev) => {
      const by = (c.dir ? { ArrowUp: -1, ArrowDown: 1 } : { ArrowLeft: -1, ArrowRight: 1 })[ev.key];
      if (!by) return;
      ev.preventDefault();
      slide(i, by);
    };
    return e;
  });
  const place = (i) => {
    const c = cars[i],
      s = els[i].style;
    s.transition = s.transform = '';
    s.left = (c.x * 100) / N + '%';
    s.top = (c.y * 100) / N + '%';
    s.width = ((c.dir ? 1 : c.len) * 100) / N + '%';
    s.height = ((c.dir ? c.len : 1) * 100) / N + '%';
    els[i].setAttribute(
      'aria-label',
      (i ? tr`Car ${i}` : tr('Your car')) + tr`, row ${c.y + 1}, column ${c.x + 1}. Move it with the arrow keys.`,
    );
  };
  const text = h('span', { className: 'mut' }),
    info = () => (text.textContent = tr`Moves: ${count}`);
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
      btn(tr('Start again'), () => {
        if (u.over()) return;
        first.forEach((c, i) => {
          Object.assign(cars[i], c);
          place(i);
        });
        count = 0;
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
