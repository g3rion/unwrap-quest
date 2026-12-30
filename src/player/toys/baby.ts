// New baby: a mobile under the moon. Every star has to catch on a hook that is still empty, and the hooks swing.
import {
  type Toy,
  TAU,
  paths,
  calm,
  w,
  h,
  x,
  clock,
  hand,
  wk,
  act,
  seed,
  sp,
  sn,
  rnd,
  clamp,
  mix,
  ease,
  note,
  ball,
  oval,
  box,
  shape,
  at,
  drawBits,
  cursor,
  ev,
  wg,
  sk,
  bump,
  rise,
  come,
  to,
  eye,
  stroke,
  snore,
  lead,
  holdable,
  whee,
  win,
  starry,
} from './engine.ts';

type Stars2 = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  c: string;
  s: string;
  t: number;
  n: number;
  met?: boolean;
  slip?: number;
  far?: boolean;
};
type Hook = {
  i: number;
  c: string | null;
  x?: number;
  y?: number;
  a?: number;
  t: number;
  sw: number;
  sv: number;
  p: number;
  full: number;
};
type Puff = {
  x: number;
  y: number;
  t: number;
};
const T = { hits: 0 } as Toy;
const INK = ['#ffe08a', '#ffc2d0', '#a8dcf0', '#c9e8a8', '#d8c0f5'];
let stars2: Stars2[],
  hooks: Hook[],
  ready: number,
  look: number[],
  awe: number,
  giggle: number,
  yawn: number,
  asleep: number,
  rock: number,
  rv: number,
  puffs: Puff[],
  col: number;
const S = 88; // how big the moon is
const moon = () => ({ x: Math.min(w * 0.4, 210), y: mix(-178, -Math.min(h - 260, 370), sk(0.15, 1.35)) }); // asleep it sits in the clouds
const land = (a: number) => -70 - 10 * Math.abs(Math.sin(a / 46)) - 5 * Math.cos(a / 130);
const rest = () => ({ x: -Math.min(w * 0.64, 270), y: -158 });
const lap = () => {
  const m = moon();
  return [m.x - 34, m.y - 6];
};
// Along the lower edge of the moon, and how long each thread is
const peg = (i: number) => {
  const m = moon(),
    a = [2.12, 1.32, 0.9, 1.72, 0.5][i] + rock * 0.4,
    l = [44, 66, 40, 30, 62][i];
  const px = m.x + Math.cos(a) * S * 0.97,
    py = m.y + Math.sin(a) * S * 0.97;
  return [px, py, l];
};
// Where a hook is, or the middle of the star that hangs on it
const hookAt = (q: Hook) => {
  const [px, py, l] = peg(q.i);
  return [px + Math.sin(q.sw) * l, py + Math.cos(q.sw) * l, px, py];
};
const free = () => hooks.filter((q) => !q.c);
T.reset = () => {
  T.hits = 0;
  stars2 = [];
  hooks = [0, 1, 2, 3, 4].map((i) => ({ i, c: null, t: 0, sw: 0, sv: 0, p: i * 1.9 + rnd(0, 1), full: 0 }));
  ready = 1;
  look = [-1, 0.4];
  awe = 0;
  giggle = 0;
  yawn = 0;
  asleep = 0;
  rock = 0;
  rv = 0;
  puffs = [];
  col = 0;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  hooks.slice(0, n).forEach((q, i) => Object.assign(q, { c: INK[i], t: 1, x: 0, y: 0, a: 0 }));
  col = n;
  if (n === 5) {
    yawn = 9;
    asleep = 1;
  }
};
T.resized = () => {
  stars2 = [];
};
holdable(T, rest, () => ready > 0.6);
T.thrown = (vx, vy) => {
  cursor('default');
  ready = 0;
  // The nearest empty hook on its way helps a little.
  if (T.hits < 5 && vx > 60) {
    const l = free()
      .map((q) => {
        const [a, b] = hookAt(q),
          t = (a - hand.x) / vx;
        return { a, b, off: t > 0 ? Math.abs(hand.y + vy * t + 320 * t * t - b) : 999 };
      })
      .sort((m, n) => m.off - n.off)[0];
    vy = lead(vx, vy, l.a, l.b, 640, 100, 0.6);
  }
  stars2.push({
    x: hand.x,
    y: hand.y,
    px: hand.x,
    py: hand.y,
    vx,
    vy,
    a: 0,
    va: clamp(vx / 130, -7, 7),
    c: INK[col++ % 5],
    s: 'fly',
    t: 0,
    n: 0,
  });
  if (stars2.length > 8) stars2.shift();
  if (Math.hypot(vx, vy) > 300) {
    note(1200, 0, 0.3, 0.02, 1700);
  }
};
T.step = (dt) => {
  ready = Math.min(1, ready + dt * 3.2);
  rv += (-9 * rock - 0.9 * rv) * dt;
  rock += rv * dt;
  if (!calm) rv += Math.sin(clock * 0.7) * 0.03 * dt;
  giggle = Math.max(0, giggle - dt);
  awe = Math.max(0, awe - dt);
  if (T.hits === 5 && hooks.every((q) => q.t >= 1)) {
    yawn += dt;
    if (yawn > 0.7 && yawn - dt <= 0.7) {
      note(420, 0, 1, 0.05, 190);
    }
    asleep = clamp((yawn - 1.9) / 0.8, 0, 1);
  }
  const m = moon(),
    [lx, ly] = lap();
  let see = null;
  for (const s of stars2) {
    s.t += dt;
    s.px = s.x;
    s.py = s.y;
    if (s.s === 'fade') {
      if (s.t > 1.2) s.s = 'gone';
      continue;
    }
    s.vy += 640 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.a += s.va * dt;
    see = s;
    const d = Math.hypot(s.x - m.x, s.y - m.y);
    const on =
      T.hits < 5 &&
      s.t > 0.1 &&
      free().find((q) => {
        const [a, b] = hookAt(q);
        return Math.hypot(s.x - a, s.y - b) < 19;
      });
    if (on) {
      Object.assign(on, { c: s.c, t: 0, x: s.x, y: s.y, a: Math.atan2(Math.sin(s.a), Math.cos(s.a)) });
      on.sv += clamp(s.vx / 130, -4, 4);
      s.s = 'gone';
      giggle = 1.3;
      rv += 0.4;
      [880, 1109, 1319].forEach((f, i) => note(f, i * 0.06, 0.2, 0.03));
      win(T, on.x!, on.y! - 40);
      continue;
    }
    // A star that flies past close by sets the threads swinging.
    for (const q of hooks) {
      const [a, b] = hookAt(q);
      if (Math.hypot(s.x - a, s.y - b) < 34) q.sv += s.vx * 0.012 * dt;
    }
    if (!s.met && d < S - 4 && Math.hypot(s.x - m.x + 40, s.y - m.y + 8) > 66) {
      s.met = true;
      const nx = (s.x - m.x) / d;
      s.vx = nx * 60 - 50;
      s.vy = Math.min(60, s.vy * 0.2) - 40;
      rv += 0.4;
      giggle = asleep ? 0 : 1;
      note(760, 0, 0.08, 0.04, 900);
    }
    if (asleep && !s.met && Math.hypot(s.x - lx, s.y - ly) < 42) {
      s.met = true;
      s.slip = 1;
      s.vx = 34;
      s.vy = 24;
      s.va = 2;
      note(700, 0, 0.6, 0.025, 330);
    }
    if (s.slip! > 0) {
      s.slip! -= dt;
      s.vy = Math.min(s.vy, 95);
    }
    if (!s.met && !s.far && s.x > m.x + 10 && s.y < m.y - S - 24 && !asleep) {
      s.far = true;
      awe = 1.7;
      whee();
    }
    const g = land(s.x) - 11;
    if (s.y > g && s.vy > 0) {
      s.y = g;
      s.n++;
      puffs.push({ x: s.x, y: g + 12, t: 0 });
      if (s.n < 4 && s.vy > 80) {
        s.vy *= -0.62;
        s.vx *= 0.72;
        note(180 + s.n * 40, 0, 0.14, 0.05, 300 + s.n * 40);
      } else {
        s.s = 'fade';
        s.t = 0;
      }
    }
    if (Math.abs(s.x) > w + 60) s.s = 'gone';
  }
  stars2 = stars2.filter((s) => s.s !== 'gone');
  for (const q of puffs) q.t += dt * 1.8;
  puffs = puffs.filter((q) => q.t < 1);
  // The mobile swings more with every star on it, until the moon falls asleep.
  const sway = (calm ? 0.5 : 1) * (0.2 + 0.075 * T.hits) * (T.hits === 5 ? 0.4 : 1);
  for (const q of hooks) {
    if (q.c) q.t = Math.min(1, q.t + dt * 3.6);
    const g = (640 / peg(q.i)[2]) * 0.62,
      goal = Math.sin(clock * 1.7 + q.p) * sway;
    q.sv += (g * (goal - q.sw) - 1.5 * q.sv - rv * 1.4) * dt;
    q.sw += q.sv * dt;
  }
  const g = see || (hand.on ? hand : rest()),
    dx = g.x - m.x,
    dy = g.y - m.y,
    d = Math.hypot(dx, dy) || 1;
  look[0] = to(look[0], dx / d, 8, dt);
  look[1] = to(look[1], dy / d, 8, dt);
};
const star = (c: string, k = 1) => {
  starry(0, 0, 15 * k, c);
  oval(-3 * k, -4 * k, 3 * k, 2 * k, 'rgba(255,255,255,.6)', -0.5);
  eye(-3.4 * k, 1 * k, 1.5 * k, 0, 0, 1, '#4a3a52');
  eye(3.4 * k, 1 * k, 1.5 * k, 0, 0, 1, '#4a3a52');
};
const MOON = 'M-22-85A88 88 0 1 1-62 62 66 66 0 0 0-22-85z';
T.host = (a, b) => {
  const m = moon();
  return Math.hypot(a - m.x - 20, b - m.y) < 105;
};
T.tune = [523, 659, 784, 659];
// 0 the moon yawns, 1 rocks, 2 blinks at you, 3 a falling star, 4 snores
T.takes = { 0: 2.2, 2: 2.6, 4: 3.2 };
T.doing = (k) => {
  if (act !== 4) return;
  const m = moon();
  for (let i = 0; i < 3; i++) {
    const t = clamp((sn - i * 0.5) / 1.9, 0, 1);
    x.globalAlpha = Math.sin(Math.PI * t) * k;
    at(m.x + 84 + 22 * t + Math.sin(t * 6) * 4, m.y - 44 - 46 * t, 0, 0.7 + 0.7 * t, () =>
      stroke('#fff0c8', 2.6, () => {
        x.moveTo(-5, -5);
        x.lineTo(5, -5);
        x.lineTo(-5, 5);
        x.lineTo(5, 5);
      }),
    );
  }
  x.globalAlpha = 1;
};
T.ember = (k) => {
  if (act !== 3 || sp === 1) return;
  const way = seed < 0.5 ? -1 : 1,
    t = clamp(sp * 1.5, 0, 1),
    a = -way * w * 0.55 + way * w * 0.7 * t,
    b = -h * 0.62 + 130 * t,
    v = Math.sin(Math.PI * t) * k;
  for (let i = 0; i < 12; i++)
    ball(a - way * i * 6, b - i * 3, 2.6 * (1 - i / 12), `rgba(255,244,200,${v * (1 - i / 12)})`);
};
T.busy = () => stars2.some((s) => s.s === 'fly') || (T.hits === 5 && asleep < 1);
T.draw = (al) => {
  const up1 = sk(0.35, 0.75);
  const m = moon();
  {
    const q = x.createRadialGradient(m.x, m.y, 50, m.x, m.y, 200);
    q.addColorStop(0, 'rgba(255,232,170,.2)');
    q.addColorStop(1, 'rgba(255,232,170,0)');
    ball(m.x, m.y, 200, q);
  }
  for (const q of hooks) {
    const one = () => {
      const [sx, sy, px, py] = hookAt(q),
        k = q.c ? ease(q.t) : 1,
        cx = q.c ? mix(q.x!, sx, k) : sx,
        cy = q.c ? mix(q.y!, sy, k) : sy,
        dx = sx - px,
        dy = sy - py,
        n = Math.hypot(dx, dy),
        ex = sx - (dx / n) * 11,
        ey = sy - (dy / n) * 11;
      stroke('#cbbf9f', 1.6, () => {
        x.moveTo(px, py);
        x.lineTo(ex, ey);
      });
      at(ex, ey, -q.sw, 1, () => {
        ball(0, 0, 3, '#f7e6b0');
        if (!q.c) {
          stroke('#f7e6b0', 3, () => {
            x.moveTo(0, 0);
            x.lineTo(0, 8);
            x.arc(-5, 9, 5, 0, Math.PI * 0.95);
          });
        }
      });
      if (q.c) at(cx, cy, mix(q.a!, -q.sw, k), 1, () => star(q.c!));
    };
    if (q.c) one();
    else {
      const [, , px, py] = hookAt(q);
      rise(px, py, 0.6 + q.i * 0.12, 1.1 + q.i * 0.12, one);
    }
  }
  at(m.x, m.y, rock * 0.4 + wg(1) * 0.09 + Math.sin(wk * 7) * 0.05 * bump(0, 1.4), 1, () => {
    shape(MOON, '#f6dd95');
    x.save();
    x.clip(paths[MOON]);
    x.globalAlpha = 0.5;
    shape('M60-90C130-20 90 90-40 96L-20 130 140 120 140-90z', '#dcb96a');
    x.globalAlpha = 1;
    for (const [a, b, q] of [
      [62, -30, 7],
      [12, 74, 8],
      [70, 22, 5],
    ])
      ball(a, b, q, 'rgba(200,160,80,.35)');
    x.restore();
    const nap = asleep,
      y0 = yawn > 0.6 && yawn < 1.95 ? Math.sin((Math.PI * (yawn - 0.6)) / 1.35) : Math.max(ev(0), bump(0, 0.75)),
      o =
        nap > 0.6 || up1 < 0.5
          ? nap > 0.6
            ? 0
            : ev(2) * 0.95
          : giggle > 0
            ? -1
            : y0 > 0.3
              ? 0
              : awe > 0
                ? 1.15
                : 0.95,
      lx = look[0],
      ly = look[1];
    at(57, 6, 0, 0.9, () => {
      if (o > 0.2) {
        for (const q of [-9, 15]) {
          ball(q, -14, 7.5, '#fffaf0');
          eye(q + lx * 2.6, -14 + ly * 2.6, 4.2, lx, ly, o, '#5a4030');
        }
      } else for (const q of [-9, 15]) eye(q, -13, 6, 0, 0, o, '#5a4030');
      oval(-16, 0, 6, 4, 'rgba(240,130,120,.42)');
      oval(22, 0, 6, 4, 'rgba(240,130,120,.42)');
      if (y0 > 0.05) oval(3, 10, 5 + 4 * y0, 3 + 11 * y0, '#8a4a44');
      else if (awe > 0.2) oval(3, 8, 4.4, 6, '#8a4a44');
      else if (giggle > 0) {
        x.beginPath();
        x.arc(3, 3, 8, 0.1, Math.PI - 0.1);
        x.closePath();
        x.fillStyle = '#8a4a44';
        x.fill();
      } else
        stroke('#5a4030', 2.2, () => {
          x.moveTo(-3, 5);
          x.quadraticCurveTo(3, nap > 0.5 ? 8 : 11, 9, 5);
        });
    });
    // A nightcap for the end
    if (nap > 0) {
      x.globalAlpha = Math.min(1, nap * 2);
      at(36, -80 - (1 - ease(nap)) * 34, 0.32, 1, () => {
        shape('M-32 6C-24-22 8-44 44-30 60-24 64-6 60 10 48-10 38-12 30 6z', '#8fb8e0');
        shape('M-32 6C-24-22 8-44 44-30 20-30 0-14-8 6z', '#b4d4f0');
        box(-36, 1, 70, 13, 6, '#fff6e4');
        ball(60, 13, 8, '#fff6e4');
      });
      x.globalAlpha = 1;
    }
  });
  if (asleep === 1) snore(m.x + 90, m.y - 62, '#e8dcc0');
  // Clouds below, and one with a basket of stars
  x.fillStyle = '#6f8fae';
  for (let a = -w - 20; a < w + 40; a += 46) {
    x.beginPath();
    x.arc(a, -58 - 5 * Math.cos(a / 130), 27, 0, TAU);
    x.fill();
  }
  box(-w - 4, -62, 2 * w + 8, 80, 0, '#6f8fae');
  x.fillStyle = '#54718f';
  for (let a = -w; a < w + 40; a += 54) {
    x.beginPath();
    x.arc(a, -24, 30, 0, TAU);
    x.fill();
  }
  box(-w - 4, -26, 2 * w + 8, 40, 0, '#54718f');
  for (const q of puffs) {
    x.globalAlpha = 1 - q.t;
    for (const s of [-1, 1]) ball(q.x + s * (8 + 18 * q.t), q.y - 6 * q.t, 6 * (1 - q.t * 0.5), '#b8cfe2');
    x.globalAlpha = 1;
  }
  const r = rest(),
    f = Math.sin(clock * 0.8) * 2,
    sail = (g: () => void) => come(-w - r.x - 90, 0, 0.45, 1.7, g);
  sail(() => {
    at(r.x, -92 + f, 0, 1, () => {
      for (const [a, b, q] of [
        [-34, 0, 22],
        [34, 0, 22],
        [-12, -10, 27],
        [17, -8, 25],
      ])
        ball(a, b, q, '#c6d9e8');
      box(-54, 0, 108, 22, 11, '#a9c3d8');
    });
    at(r.x, -112 + f, 0, 1, () => {
      [
        [-22, -20, 1],
        [20, -21, 2],
        [-1, -24, 3],
      ].forEach(([a, b, i]) => at(a, b, i, 0.95, () => star(INK[(col + i) % 5])));
      shape('M-37-20H37L27 14H-27z', '#c99762');
      shape('M-37-20H-16L-12 14H-27z', '#dfb47e');
      for (const q of [-9, 1]) box(-33 + (q + 9) * 0.3, q, 66 - (q + 9) * 0.6, 3, 1, '#a87a4a');
      box(-41, -24, 82, 8, 4, '#e6c08c');
    });
  });
  for (const s of stars2) {
    x.globalAlpha = s.s === 'fade' ? clamp(1.2 - s.t, 0, 1) : 1;
    if (s.s === 'fly')
      for (let i = 1; i < 4; i++) ball(s.x - s.vx * 0.022 * i, s.y - s.vy * 0.022 * i, 3.6 - i, s.c + '88');
    at(mix(s.px, s.x, al), mix(s.py, s.y, al), s.a, s.s === 'fade' ? 1 - s.t * 0.3 : 1, () => star(s.c));
    x.globalAlpha = 1;
  }
  if (hand.on) at(hand.x, hand.y, 0, 1.05, () => star(INK[col % 5]));
  else sail(() => at(r.x, r.y + f, 0, ease(ready), () => star(INK[col % 5])));
  drawBits();
};
T.sways = () => asleep === 1;
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  rest: rest(),
  aim: free()[0] ? hookAt(free()[0]).slice(0, 2) : lap(),
  g: 640,
  asleep,
  stars: stars2.length,
});
export default T;
