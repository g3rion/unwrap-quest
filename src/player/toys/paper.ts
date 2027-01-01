// Paper: a plane, a boat and whatever wind there is
import {
  type Toy,
  TAU,
  STEP,
  w,
  x,
  clock,
  hand,
  wk,
  act,
  seed,
  sp,
  nudge,
  clamp,
  mix,
  ease,
  note,
  noise,
  ball,
  oval,
  box,
  shape,
  line,
  at,
  burst,
  drawBits,
  cursor,
  who,
  ev,
  wg,
  k01,
  sk,
  over,
  rise,
  come,
  to,
  eye,
  stroke,
  lead,
  holdable,
  whee,
  win,
} from './engine.ts';

type Plane = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  c: string;
  s: string;
  t: number;
  passed?: boolean;
};
type Boat = {
  off: number;
  v: number;
  tip: number;
  tv: number;
};
type Up = {
  i: number;
  t: number;
  x: number;
  y: number;
  a: number;
  c: string;
};
type Far = {
  p: Plane;
  t: number;
};
type Duck = {
  x: number;
  dip: number;
  in: number;
};
const T = { hits: 0 } as Toy;
const INK = ['#c9675f', '#e0a43c', '#5c9a78', '#4d8ea3', '#8d74ad'];
let planes: Plane[],
  wind: number,
  spin: number,
  boat: Boat,
  up: Up[],
  look: number[],
  awe: number,
  hop: number,
  far: Far | null,
  duck: Duck,
  ready: number,
  col: number;
const bank = (a: number) =>
  -84 - 26 * clamp((-w * 0.1 - a) / (w * 0.5), 0, 1) + 90 * ease(clamp((a + w * 0.42) / (w * 0.42), 0, 1));
const sea = (a: number, i: number) =>
  -78 +
  i * 23 +
  Math.sin(a / 34 + clock * (0.9 - i * 0.2) + i * 2) * 4 -
  (act === 4 ? 13 * nudge * Math.exp(-(((a - mix(w * 1.1, -w * 0.3, sp)) / 60) ** 2)) : 0);
const rest = () => {
  const a = -Math.min(w * 0.68, 300);
  return { x: a, y: bank(a) - 30 };
};
const boatAt = () => ({
  x: Math.min(w * 0.45, 230) + Math.sin(clock * 0.31) * Math.min(w * 0.1, 44) + boat.off,
  y: -82 + Math.sin(clock * 1.3) * 3,
  a: Math.sin(clock * 0.9) * 0.05 + boat.tip + wg(1) * 0.13,
});
// Where the planes hang once they have landed: along the line from the mast to the stern
const peg = (i: number) => {
  const b = boatAt(),
    t = 0.12 + i * 0.19,
    lx = mix(4, 62, t),
    ly = mix(-132, -26, t) + Math.sin(Math.PI * t) * 9,
    c = Math.cos(b.a),
    s = Math.sin(b.a);
  return [b.x + lx * c - ly * s, b.y + lx * s + ly * c];
};
T.reset = () => {
  T.hits = 0;
  planes = [];
  wind = 0;
  spin = 0;
  boat = { off: 0, v: 0, tip: 0, tv: 0 };
  up = [];
  look = [-1, 0];
  awe = 0;
  hop = 0;
  far = null;
  duck = { x: 0, dip: 0, in: 0 };
  ready = 1;
  col = 0;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  for (let i = 0; i < n; i++) up.push({ i, t: 9, x: 0, y: 0, a: 0, c: INK[i] });
  col = n;
  if (n === 5) {
    boat.off = 2 * w + 400;
    duck.in = 1;
  }
};
T.resized = () => {
  planes = [];
};
holdable(T, rest, () => ready > 0.6);
T.thrown = (vx, vy) => {
  cursor('default');
  ready = 0;
  if (T.hits < 5) {
    const b = boatAt();
    vy = lead(vx, vy, b.x, b.y - 40, 330, 150, 0.6);
  }
  planes.push({
    x: hand.x,
    y: hand.y,
    vx,
    vy,
    a: Math.atan2(vy, Math.max(40, vx)) * 0.6,
    c: INK[col++ % 5],
    s: 'fly',
    t: 0,
  });
  if (planes.length > 6) planes.shift();
  if (Math.hypot(vx, vy) > 300) noise(2200, 0.25, 0.035);
};
T.step = (dt) => {
  wind = 70 * Math.sin(clock * 0.21) + 45 * Math.sin(clock * 0.53 + 1.4);
  spin += wind * 0.055 * dt;
  ready = Math.min(1, ready + dt * 3);
  boat.tv += (-60 * boat.tip - 4 * boat.tv) * dt;
  boat.tip += boat.tv * dt;
  hop = Math.max(0, hop - dt * 1.7);
  const b = boatAt();
  if (T.hits === 5 && up.every((q) => q.t > 1)) {
    boat.v = Math.min(130, boat.v + 34 * dt);
    boat.off += boat.v * dt;
    if (boat.off > 2 * w + 400) boat.off = 2 * w + 400;
  }
  const gone = b.x > w + 90;
  duck.in = to(duck.in, gone ? 1 : 0, 1.1, dt);
  let see = null,
    near = 999;
  for (const p of planes) {
    p.t += dt;
    if (p.s === 'fly') {
      // Fast paper carries itself, slow paper falls. The wind does the rest.
      const s = Math.hypot(p.vx, p.vy);
      p.vy += (430 - Math.min(210, Math.abs(p.vx) * 0.3)) * dt;
      p.vx += wind * 0.9 * dt;
      p.vx *= 1 - 0.22 * dt;
      p.vy *= 1 - 0.35 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const d = Math.atan2(p.vy, p.vx) - p.a;
      p.a += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * (s > 60 ? 9 : 2));
      see = p;
      near = Math.min(near, Math.hypot(p.x - duck.x, p.y + 100));
      const lx = p.x - b.x,
        ly = p.y - b.y;
      if (T.hits < 5 && !p.passed && lx > 0 && p.vx > 0) {
        p.passed = true;
        if (ly < -190) {
          far = { p, t: 0 };
          whee();
        }
      }
      if (T.hits < 5 && Math.abs(lx) < 50 && ly > -46 && ly < -6 && p.vy > -60) {
        up.push({ i: T.hits, t: 0, x: p.x, y: p.y, a: p.a, c: p.c });
        p.s = 'gone';
        boat.tv += clamp(p.vx / 500, -1, 1) * 0.9;
        hop = 1;
        far = null;
        noise(1600, 0.08, 0.06);
        note(300, 0, 0.1, 0.05, 380);
        win(T, p.x, p.y - 20);
      } else if (p.x > -w * 0.12 ? p.y > sea(p.x, 0) + 6 : p.y > bank(p.x) - 4) {
        const water = p.x > -w * 0.2;
        p.s = water ? 'wet' : 'lie';
        p.t = 0;
        if (water) {
          burst(p.x, p.y, 6, '#bcd9e0', 0, -30, 0.5);
          noise(900, 0.12, 0.06);
        } else noise(1400, 0.05, 0.03);
      }
      if (Math.abs(p.x) > w + 120) p.s = 'gone';
    } else if (p.s === 'wet') {
      p.y = sea(p.x, 0) + 4 + p.t * 7;
      p.a = to(p.a, 0.25, 3, dt);
      if (p.t > 2.6) p.s = 'gone';
    } else if (p.s === 'lie') {
      p.a = to(p.a, 0.12, 8, dt);
      if (p.t > 3) p.s = 'gone';
    }
  }
  if (far) {
    far.t += dt;
    if (far.t > 2.2 || (far.p.s !== 'fly' && far.t > 1.1)) far = null;
  }
  planes = planes.filter((p) => p.s !== 'gone');
  for (const q of up) q.t += dt * 1.1;
  awe = to(awe, far ? 1 : 0, far ? 10 : 6, dt);
  const g = far ? far.p : see || { x: b.x - 200, y: b.y - 60 },
    d = Math.hypot(g.x - b.x, g.y - b.y + 60) || 1;
  look[0] = to(look[0], (g.x - b.x) / d, 9, dt);
  look[1] = to(look[1], (g.y - b.y + 60) / d, 9, dt);
  duck.x = mix(w + 60, Math.min(w * 0.42, 220) + Math.sin(clock * 0.3) * 40, ease(clamp(duck.in, 0, 1)));
  duck.dip = to(duck.dip, duck.in > 0.5 && near < 120 ? 1 : 0, near < 120 ? 12 : 3, dt);
};
const plane = (c: string, k = 1) => {
  x.scale(k, k);
  shape('M30 0L-26-17-14 0z', c);
  shape('M30 0L-14 0-20 13z', '#fffdf6');
  shape('M30 0L-14 0-17-6z', 'rgba(40,34,24,.28)');
  shape('M30 0L-26-17-20 13-14 0z', 'rgba(255,255,255,.12)');
};
const mouse = () => {
  // The captain
  const j = Math.sin(Math.PI * hop) * 16;
  at(-34, -30 - j, 0, 1, () => {
    line('M8-2C20-2 20-14 28-14', '#a99f8c', 2.6);
    oval(0, -4, 12, 14, '#b9ad98');
    box(-11, -8, 22, 12, 5, '#4d8ea3');
    oval(0, -4, 3, 3, '#fffdf6');
    const f = look[0];
    for (const q of [-9, 9]) {
      ball(q - f * 2, -34, 7.5, '#b9ad98');
      ball(q - f * 2, -34, 4.4, '#e6b8b0');
    }
    ball(0, -24, 12, '#cbbfa9');
    shape('M-13-32L13-32 0-47z', '#c9675f');
    shape('M-15-31H15L12-36H-12z', '#e6dfcf');
    eye(-4 + f * 4, -25, 2.4, look[0], look[1], hop > 0.2 ? -1 : 1);
    eye(5 + f * 4, -25, 2.4, look[0], look[1], hop > 0.2 ? -1 : 1);
    ball(f * 9, -20, 2.4, '#c9675f');
    if (awe > 0.05)
      at(f * 6, -24, Math.atan2(look[1], look[0]), 1, () => {
        box(0, -4, 14 * awe, 8, 2, '#8a6a3c');
        box(12 * awe, -3, 12 * awe, 6, 2, '#b58d52');
        box(23 * awe, -4, 3 * awe, 8, 1, '#e0a526');
      });
    if (awe > 0.3) oval(f * 5, -16.5, 2.4 * awe, 3 * awe, '#3a3128');
  });
};
T.host = (a, b) => {
  const q = boatAt(),
    r = rest();
  return (
    (Math.abs(a - q.x) < 74 && b > q.y - 140 && b < q.y + 22) ||
    (Math.abs(a - r.x) < 90 && b > r.y - 100 && b < r.y + 40)
  );
};
// 0 a pinwheel turns, 1 the boat rocks, 2 somebody looks over the side, 3 a paper plane sails by, 4 a bigger wave
T.takes = { 2: 2.4, 3: 4.5, 4: 2.6 };
T.doing = (k) => {
  if (act === 3) {
    const way = seed < 0.5 ? -1 : 1,
      a = way * mix(-w - 60, w + 60, sp),
      y0 = (t: number) => -230 - 40 * seed + Math.sin(t * 8) * 22 + 40 * t,
      sl = (y0(sp + 0.01) - y0(sp - 0.01)) / (0.02 * 2 * w);
    at(a, y0(sp), 0, 0.75, () => {
      x.scale(way, 1);
      x.rotate(Math.atan(sl));
      x.globalAlpha = k;
      plane(INK[who(5)]);
      x.globalAlpha = 1;
    });
  }
};
T.busy = () => planes.some((p) => p.s === 'fly') || boat.off > 60;
T.draw = (al) => {
  // A gust turns the pinwheels, and brings the paper
  const gust = sk(0, 1.5) * TAU * 1.5,
    turn = (i: number) => (act === 0 && (seed < 0.4 ? i === 0 : seed < 0.8 ? i === 1 : true) ? ease(sp) * Math.PI : 0);
  // Sea, three sheets of paper one behind another
  const wave = (i: number, c: string) => {
    x.beginPath();
    x.moveTo(-w - 4, 8);
    for (let a = -w - 4; a <= w + 10; a += 8) x.lineTo(a, sea(a, i));
    x.lineTo(w + 10, 8);
    x.closePath();
    x.fillStyle = c;
    x.fill();
  };
  wave(0, '#a7cbd3');
  for (const p of planes)
    if (p.s === 'wet') {
      x.globalAlpha = clamp(2.6 - p.t, 0, 1);
      at(p.x, p.y, p.a, 1, () => plane(p.c));
      x.globalAlpha = 1;
    }
  if (duck.in > 0.02)
    at(duck.x, -84 + duck.dip * 46 + Math.sin(clock * 1.6) * 2, duck.dip * -0.7, 1, () => {
      shape('M-34-8L30-14 18 12H-20z', '#fffdf6');
      shape('M30-14L18 12H2L10-10z', '#e6dfcf');
      shape('M-34-8L-16-10-20-46-30-40z', '#fffdf6');
      shape('M-20-46L-40-42-30-38z', '#e0a43c');
      ball(-25, -40, 1.8, '#26231d');
    });
  const b = boatAt();
  if (b.x < w + 120)
    at(b.x, b.y, b.a, 1, () => {
      stroke('#8a7a5c', 4, () => {
        x.moveTo(4, -4);
        x.lineTo(4, -134);
      });
      stroke('#a5977a', 1.6, () => {
        x.moveTo(4, -132);
        x.quadraticCurveTo(34, -68, 62, -26);
      });
      const puff = 6 + clamp(wind / 12, -6, 9) + boat.v * 0.08;
      x.fillStyle = '#fffdf6';
      x.beginPath();
      x.moveTo(0, -126);
      x.quadraticCurveTo(-26 - puff, -74, -50, -40);
      x.lineTo(0, -34);
      x.closePath();
      x.fill();
      shape('M0-126L0-34-14-36z', '#e6dfcf');
      {
        const p = ev(2) * (1 - k01(0, 0.5));
        if (p > 0.01 && wk < 0.55)
          at(0, 46 * (1 - p), 0, 1, () => {
            x.save();
            x.beginPath();
            x.rect(-80, -200, 160, 168 - 46 * (1 - p));
            x.clip();
            mouse();
            x.restore();
          });
      }
      rise(-34, -20, 0.55, 1.1, mouse);
      shape('M-66-32H66L42 14H-42z', '#c9675f');
      shape('M-66-32L-20-32-28 14H-42z', '#dd8378');
      shape('M66-32H20L30 14H42z', '#ad534c');
      box(-66, -35, 132, 6, 2, '#f0e6d2');
    });
  for (const q of up) {
    const [a, c] = peg(q.i),
      t = clamp(q.t, 0, 1),
      k = ease(t);
    if (b.x < w + 120)
      at(
        mix(q.x, a, k),
        mix(q.y, c, k) - Math.sin(Math.PI * k) * 26,
        mix(q.a, 1.25 + Math.sin(clock * 3 + q.i) * 0.12, k),
        1,
        () => plane(q.c, mix(1, 0.55, k)),
      );
  }
  wave(1, '#8bb9c4');
  wave(2, '#73a6b4');
  // The bank with pinwheels
  x.beginPath();
  x.moveTo(-w - 4, 8);
  for (let a = -w - 4; a < 12; a += 6) x.lineTo(a, bank(a));
  x.lineTo(12, 8);
  x.closePath();
  x.fillStyle = '#cdbf9f';
  x.fill();
  x.save();
  x.clip();
  x.translate(-3, 12);
  x.beginPath();
  x.moveTo(-w - 4, 20);
  for (let a = -w - 4; a < 12; a += 6) x.lineTo(a, bank(a));
  x.lineTo(12, 20);
  x.closePath();
  x.fillStyle = '#bbab88';
  x.fill();
  x.restore();
  const r = rest();
  for (const [a, hh, k, c, d] of [
    [r.x + 58, 92, 1, '#4d8ea3', '#e0a43c'],
    [Math.max(-w + 20, r.x - 46), 66, 0.72, '#5c9a78', '#c9675f'],
  ] as const) {
    const g = bank(a);
    stroke('#9a8a68', 4, () => {
      x.moveTo(a, g + 6);
      x.lineTo(a, g - hh);
    });
    at(a, g - hh, spin * (1.3 - k * 0.3) + gust + turn(k < 1 ? 1 : 0), k, () => {
      for (let i = 0; i < 4; i++)
        at(0, 0, (i * TAU) / 4, 1, () => {
          shape('M0 0V-40L26-26z', i % 2 ? c : d);
          shape('M0 0L26-26 13-13z', 'rgba(40,34,24,.18)');
        });
      ball(0, 0, 4, '#fffdf6');
    });
  }
  for (let i = 0; i < 4; i++)
    come(
      -w - r.x - 90,
      -230 + i * 50,
      0.2 + i * 0.16,
      1.15 + i * 0.13,
      () => box(r.x - 32 + (i % 2) * 3, bank(r.x) - 6 - i * 5, 62, 5, 1.5, ['#fffdf6', '#efe8d8'][i % 2]),
      -0.35,
    );
  for (const p of planes)
    if (p.s === 'lie' || p.s === 'fly') {
      x.globalAlpha = p.s === 'lie' ? clamp(3 - p.t, 0, 1) : 1;
      at(p.x + p.vx * (al - 1) * STEP * ((p.s === 'fly') as unknown as number), p.y, p.a, 1, () => plane(p.c));
      x.globalAlpha = 1;
    }
  if (hand.on) at(hand.x, hand.y, -0.15, 1, () => plane(INK[col % 5]));
  else come(-w - r.x - 60, -190, 0.85, 1.78, () => at(r.x, r.y + 4, -0.08, ease(ready), () => plane(INK[col % 5])));
  drawBits();
};
T.sways = () => true;
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  rest: rest(),
  aim: [boatAt().x, boatAt().y - 34],
  g: 330,
  off: boat.off,
  planes: planes.length,
});
export default T;
