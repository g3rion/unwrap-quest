import { art } from '../../shared/art.js';
import { tr } from '../../shared/i18n.js';
import { h, rnd } from '../../shared/dom.js';
import { D } from '../state.js';
import { lookOf } from '../../shared/games.js';
import { fx } from '../fx.js';
import { every, now } from '../loop.js';

export default function cable(u) {
  const look = lookOf('cable', D),
    [hub, end, task, done, all, count] = {
      '': [
        'Dish',
        'Computer',
        tr('Click tiles to turn the cables until every computer reaches the router. Full points in the first minute.'),
        tr('The network is back up.'),
        tr('Everything is online.'),
        (a, b) => tr`${a} of ${b} tiles online`,
      ],
      garden: [
        'Tap',
        'Tulip',
        tr('Click tiles to turn the pipes until water reaches every flower. Full points in the first minute.'),
        tr('The garden is in bloom.'),
        tr('Every flower has water.'),
        (a, b) => tr`Water runs through ${a} of ${b} tiles`,
      ],
      lights: [
        'Plug',
        'Light bulb',
        tr('Click tiles to turn the wires until every bulb is lit. Full points in the first minute.'),
        tr('The tree is glowing.'),
        tr('Every bulb is on.'),
        (a, b) => tr`Power reaches ${a} of ${b} tiles`,
      ],
    }[look];
  // A random tree on a grid, with every tile turned. Bits: 1 up, 2 right, 4 down, 8 left.
  const W = 6,
    H = 5,
    n = W * H,
    m = Array(n).fill(0),
    D4 = [
      [0, -1, 1, 4],
      [1, 0, 2, 8],
      [0, 1, 4, 1],
      [-1, 0, 8, 2],
    ],
    mid = 2 * W + 2 + rnd(2),
    seen = new Set([mid]),
    st = [mid];
  while (st.length) {
    const c = st[rnd(3) ? st.length - 1 : rnd(st.length)],
      x = c % W,
      y = (c / W) | 0,
      o = D4.filter(([a, b]) => x + a >= 0 && x + a < W && y + b >= 0 && y + b < H && !seen.has(c + a + b * W));
    if (!o.length) {
      st.splice(st.indexOf(c), 1);
      continue;
    }
    const [a, b, p, q] = o[rnd(o.length)],
      t = c + a + b * W;
    m[c] |= p;
    m[t] |= q;
    seen.add(t);
    st.push(t);
  }
  const rot = (v) => ((v << 1) | (v >> 3)) & 15,
    turn = Array(n).fill(0),
    leaf = (v) => [1, 2, 4, 8].includes(v);
  const goal = [...m];
  for (let i = 0; i < n; i++) {
    const k = rnd(4);
    for (let j = 0; j < k; j++) m[i] = rot(m[i]);
  }
  if (m.every((v, i) => v === goal[i])) m[0] = rot(m[0]);
  const t0 = now();
  let hot = new Set();
  const worth = () => {
    const t = (now() - t0) / 1000;
    return t <= 60 ? 100 : Math.max(40, 100 - (t - 60) / 2);
  };
  const flow = () => {
    hot = new Set([mid]);
    const q = [mid];
    while (q.length) {
      const c = q.pop(),
        x = c % W,
        y = (c / W) | 0;
      for (const [a, b, p, o] of D4) {
        const t = c + a + b * W;
        if (m[c] & p && x + a >= 0 && x + a < W && y + b >= 0 && y + b < H && m[t] & o && !hot.has(t)) {
          hot.add(t);
          q.push(t);
        }
      }
    }
    bs.forEach((b, i) => b.classList.toggle('hot', hot.has(i)));
    cnt.textContent = count(hot.size, n);
  };
  const bs = m.map((v, i) => {
      const lines = [
          [1, 'M20 20V0'],
          [2, 'M20 20H40'],
          [4, 'M20 20V40'],
          [8, 'M20 20H0'],
        ]
          .filter((l) => v & l[0])
          .map((l) => l[1])
          .join(''),
        b = h('button', {
          type: 'button',
          onclick() {
            if (u.over()) return;
            m[i] = rot(m[i]);
            turn[i]++;
            b.firstChild.style.transform = `rotate(${turn[i] * 90}deg)`;
            fx('tick');
            flow();
            if (hot.size === n) {
              u.say(all, 'ok');
              u.end(worth(), done, 300);
            }
          },
        });
      b.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${lines}"/></svg>`;
      if (i === mid || leaf(v)) b.append(h('span', {}, art(i === mid ? hub : end)));
      b.setAttribute(
        'aria-label',
        tr`Tile ${(i % W) + 1}, ${((i / W) | 0) + 1}${i === mid ? ', source' : leaf(v) ? ', end' : ''}`,
      );
      return b;
    }),
    cnt = h('p', { className: 'mut' });
  u.body.append(
    h('p', {
      textContent: task,
    }),
    h('div', { className: 'cable ' + look }, ...bs),
    cnt,
  );
  flow();
  // What happened to be connected at the start earns nothing.
  const lucky = hot.size;
  u.set(100);
  every(() => !u.over() && u.set(worth()), 5000);
  u.slide();
  u.timer(200, () => u.end((Math.max(0, hot.size - lucky) / (n - lucky)) * 40, tr('Out of time.')));
}
