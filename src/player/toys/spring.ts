// Easter and spring: three hens on a swinging perch, and a bunny who runs under them with a basket
import {
  type Toy,
  TAU,
  LEN,
  calm,
  u,
  w,
  h,
  x,
  clock,
  hand,
  awake,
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
  noise,
  ball,
  oval,
  box,
  shape,
  at,
  burst,
  drawBits,
  speed,
  grab,
  cursor,
  ev,
  wg,
  sk,
  over,
  bump,
  rise,
  come,
  to,
  pick,
  shadow,
  terrain,
  eye,
  stroke,
  snore,
  win,
} from './engine.ts';

type Hen = {
  i: number;
  tell: number;
  sq: number;
  sv: number;
  face: number;
  look: number[];
  wow: number;
  nap: number;
  way?: number;
};
type Bunny = {
  x: number;
  v: number;
  face: number;
  run: number;
  ear: number;
  ev: number;
  sad: number;
  joy: number;
  look: number[];
  hop: number;
};
type Egg = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  c: number;
  t: number;
  gone?: boolean;
  rim?: boolean;
};
type Basket = {
  i: number;
  x: number;
  y: number;
  a: number;
  c: number;
  t: number;
};
type Chick = {
  x: number;
  y: number;
  vy: number;
  v: number;
  p: number;
  face: number;
  t: number;
  away?: number;
};
type Shell = {
  x: number;
  y: number;
  s: number;
  c: number;
  t: number;
  a: number;
};
type Feather = {
  x: number;
  y: number;
  p: number;
  t: number;
};
type Plan = {
  i: number;
  at: number;
  wait: number;
  real: boolean;
  gone?: boolean;
};
type Gras = {
  u: number;
  k: number;
  z: number;
  c: string;
  f: boolean;
  p: number;
};
const T = { hits: 0, free: true } as Toy & { last?: number };
const PAINT = [
  ['#ff9ec4', '#fff3f8'],
  ['#8fd6de', '#fffbe0'],
  ['#f7d774', '#e8607f'],
  ['#b99cf0', '#fff'],
  ['#8edb98', '#fff6c8'],
];
const SLOTS = [
  [-12, -3],
  [12, -3],
  [0, -5],
  [-7, -13],
  [8, -13],
];
const BEAM = -428,
  ROPE = 78,
  RIM = 98;
let hens: Hen[],
  bunny: Bunny,
  eggs: Egg[],
  basket: Basket[],
  chicks: Chick[],
  shells: Shell[],
  feathers: Feather[],
  rock: number,
  wide: number,
  next: number,
  plan: Plan[],
  done: number,
  grass: Gras[],
  color: number,
  way = 0,
  busy: number;
const land = (a: number) => -76 - 7 * Math.cos(a / 120 + 0.4) - 4 * Math.sin(a / 57);
const span = () => Math.min(w - 34, 290);
const side = () => (bunny.x > 0 ? -1 : 1);
// The perch hangs on two ropes and rocks from side to side. An egg leaves with its speed.
const perch = () => {
  const q = Math.sin(rock) * wide;
  return [q, BEAM + Math.sqrt(ROPE * ROPE - q * q)];
};
const drift = () => Math.cos(rock) * wide * 2.1;
const henAt = (i: number) => {
  const [q, b] = perch();
  return [(i - 1) * span() * 0.66 + q, b];
};
const top = () => 70 + span() * 1.05;
T.reset = () => {
  T.hits = 0;
  hens = [0, 1, 2].map((i) => ({ i, tell: 0, sq: 0, sv: 0, face: i - 1 || -1, look: [0, 1], wow: 0, nap: 0 }));
  bunny = { x: 0, v: 0, face: 1, run: 0, ear: 0, ev: 0, sad: 0, joy: 0, look: [0, -1], hop: 0 };
  eggs = [];
  basket = [];
  chicks = [];
  shells = [];
  feathers = [];
  rock = 0;
  wide = 20;
  next = clock + 1.2;
  plan = [];
  done = 0;
  color = 0;
  busy = 0;
  grass = Array.from({ length: 24 }, () => ({
    u: rnd(-1, 1),
    k: rnd(0.7, 1.25),
    z: rnd(8, 52),
    c: pick(['#ff9ec4', '#f7d774', '#fff', '#8fd6de']),
    f: Math.random() < 0.55,
    p: rnd(0, 9),
  }));
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  basket = SLOTS.slice(0, n).map((q, i) => ({ i, x: q[0], y: q[1], a: 0, c: i, t: 1 }));
  color = n;
  if (n === 5) {
    done = 9;
    for (const q of hens) q.nap = 1;
  }
};
T.resized = () => {
  bunny.x = clamp(bunny.x, -w + 30, w - 30);
  eggs = [];
  plan = [];
  for (const c of chicks) c.x = clamp(c.x, -w + 12, w - 12);
};
T.steer = (d) => {
  way = d;
};
T.drop = () => {};
T.near = (a, b) =>
  T.hits < 5 && b > -300 ? 'grab' : Math.hypot(a - bunny.x, b - land(bunny.x) + 40) < 50 ? 'pointer' : 'default';
T.down = (e, a, b) => {
  if (T.hits < 5) {
    if (b > -300) {
      grab(e, { x: a, y: b });
      cursor('grabbing');
    }
    return;
  }
  if (Math.hypot(a - bunny.x, b - land(bunny.x) + 40) < 60 && bunny.hop <= 0) {
    bunny.hop = 1;
    bunny.joy = 1;
    note(520, 0, 0.12, 0.04, 780);
  }
  for (const q of hens) {
    const [m, n] = henAt(q.i);
    if (Math.hypot(a - m, b - n + 34) < 44) {
      q.wow = 0.9;
      q.sv = 5;
      cluck(0.04);
    }
  }
};
T.thrown = () => {
  cursor('default');
};
const cluck = (v: number) => {
  note(620, 0, 0.05, v, 480);
  note(560, 0.09, 0.05, v, 440);
  note(700, 0.18, 0.15, v, 980);
};
const lay = (i: number, real: boolean) => {
  const [a, b] = henAt(i),
    q = hens[i];
  q.sv = -7;
  q.tell = 0;
  if (real) {
    eggs.push({ x: a, y: b + 4, px: a, py: b + 4, vx: drift(), vy: 0, a: 0, va: drift() / 40, c: color++ % 5, t: 0 });
    cluck(0.03);
    q.wow = 0.5;
  } else {
    for (let k = 0; k < 2; k++) feathers.push({ x: a + rnd(-8, 8), y: b - 6, p: rnd(0, 9), t: -k * 0.12 });
    note(300, 0, 0.12, 0.03, 200);
  }
};
T.step = (dt) => {
  const on = hand.on || way !== 0;
  busy = on ? 5 : Math.max(0, busy - dt);
  if (T.hits === 5) done += dt;
  wide = to(wide, done ? 7 : busy ? 24 + 8 * T.hits : 14, 0.9, dt);
  if (calm) wide = Math.min(wide, 16);
  rock += 2.1 * dt;
  // Hens lay one after the other. Later two at once, and sometimes it was only a feather. With nobody around they take their time.
  if (T.hits < 5 && clock > next && awake && wk === LEN) {
    const i = pick([0, 1, 2].filter((k) => k !== T.last && !plan.some((p) => p.i === k))) ?? 1,
      wait = 0.56 - 0.06 * T.hits;
    T.last = i;
    plan.push({ i, at: clock + wait, wait, real: T.hits < 3 || Math.random() > 0.22 });
    if (T.hits > 1 && busy && Math.random() < 0.35) {
      const j = pick([0, 1, 2].filter((k) => k !== i && !plan.some((p) => p.i === k)));
      if (j !== undefined) plan.push({ i: j, at: clock + wait + 0.22, wait: wait + 0.22, real: true });
    }
    next = clock + (busy ? rnd(1.05, 1.4) - 0.06 * T.hits : rnd(5, 7));
    note(420, 0, 0.06, 0.018, 520);
    note(450, 0.1, 0.06, 0.018, 560);
  }
  for (const p of plan) {
    hens[p.i].tell = clamp(1 - (p.at - clock) / p.wait, 0.01, 1);
    if (clock >= p.at) {
      p.gone = true;
      if (T.hits < 5) lay(p.i, p.real);
      else hens[p.i].tell = 0;
    }
  }
  plan = plan.filter((p) => !p.gone);
  // The bunny runs to the hand. It has to brake, too.
  const b = bunny,
    goal =
      T.hits === 5
        ? b.x
        : hand.on
          ? clamp(hand.x, -w + 28, w - 28)
          : way
            ? clamp(b.x + way * 300, -w + 28, w - 28)
            : b.x,
    was = b.v;
  b.v = to(b.v, clamp((goal - b.x) * 8, -top(), top()), 9, dt);
  b.x += b.v * dt;
  b.run += Math.abs(b.v) * dt * 0.036;
  if (Math.abs(b.v) > 25) b.face = to(b.face, Math.sign(b.v), 12, dt);
  b.ev += (-150 * b.ear - 9 * b.ev - ((b.v - was) / dt) * 0.018) * dt;
  b.ear = clamp(b.ear + b.ev * dt, -0.9, 0.9);
  b.sad = Math.max(0, b.sad - dt);
  b.joy = Math.max(0, b.joy - dt);
  b.hop = Math.max(0, b.hop - dt * 2);
  const low = eggs.reduce((m, q) => (!m || q.y > m.y ? q : m), null as Egg | null);
  for (const q of eggs) {
    q.t += dt;
    q.px = q.x;
    q.py = q.y;
    q.vy += (560 + 45 * T.hits) * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.a += q.va * dt;
    if (Math.abs(q.x) > w - 14) {
      q.x = clamp(q.x, -w + 14, w - 14);
      q.vx *= -0.5;
    }
    const rim = land(b.x) - RIM,
      d = q.x - b.x;
    if (T.hits < 5 && q.py < rim && q.y >= rim) {
      if (Math.abs(d) < 21) {
        q.gone = true;
        basket.push({ i: T.hits, x: d, y: q.y - rim, a: Math.atan2(Math.sin(q.a), Math.cos(q.a)), c: q.c, t: 0 });
        b.joy = 1;
        b.sad = 0;
        b.hop = 0.6;
        noise(1500, 0.07, 0.05);
        note(440, 0, 0.09, 0.05, 600);
        win(T, b.x, rim - 26);
        continue;
      }
      // On the rim it jumps up once more.
      if (Math.abs(d) < 35 && !q.rim) {
        q.rim = true;
        q.y = rim;
        q.vy = -235;
        q.vx = Math.sign(d) * 46 + b.v * 0.35;
        q.va = Math.sign(d) * 5;
        b.ev += Math.sign(d) * 5;
        noise(700, 0.05, 0.08);
        note(300, 0, 0.08, 0.05, 380);
      }
    }
    const g = land(q.x) - 9;
    if (q.y > g) {
      q.gone = true;
      if (T.hits < 5) b.sad = 0.9;
      noise(2600, 0.06, 0.09);
      note(1500, 0.16, 0.07, 0.03, 2100);
      note(1700, 0.27, 0.08, 0.03, 2300);
      burst(q.x, g, 6, PAINT[q.c][0], 0, -20, 0.5);
      for (const s of [-1, 1]) shells.push({ x: q.x, y: g, s, c: q.c, t: 0, a: q.a });
      chicks.push({ x: q.x, y: 0, vy: -190, v: 0, p: rnd(0, 9), face: 1, t: 0 });
    }
  }
  eggs = eggs.filter((q) => !q.gone);
  for (const q of basket) q.t = Math.min(1, q.t + dt * 4.5);
  // Whoever hatches follows the bunny. When there are too many, the oldest go their own way.
  chicks
    .filter((c) => !c.away)
    .slice(0, -4)
    .forEach((c) => {
      c.away = c.x < 0 ? -1 : 1;
    });
  let n = 0;
  for (const c of chicks) {
    c.t += dt;
    if (c.y < 0 || c.vy < 0) {
      c.vy += 900 * dt;
      c.y = Math.min(0, c.y + c.vy * dt);
      if (c.y === 0) c.vy = 0;
    }
    const k = c.away ? 0 : n++,
      aim = c.away
        ? c.away * (w + 60)
        : done > 0.6
          ? b.x + side() * (92 + 25 * k)
          : b.x - Math.sign(b.face) * (54 + 26 * k),
      e = clamp(aim, c.away ? -w - 80 : -w + 14, c.away ? w + 80 : w - 14) - c.x;
    c.v = to(c.v, c.t < 0.7 ? 0 : Math.abs(e) < 5 ? 0 : clamp(e * 3, -210, 210), 8, dt);
    c.x += c.v * dt;
    c.p += Math.abs(c.v) * dt * 0.11;
    if (Math.abs(c.v) > 12) c.face = to(c.face, Math.sign(c.v), 12, dt);
  }
  chicks = chicks.filter((c) => Math.abs(c.x) < w + 40);
  for (const q of shells) q.t += dt;
  shells = shells.filter((q) => q.t < 2.6);
  for (const q of feathers) {
    q.t += dt;
    if (q.t > 0) {
      q.y += 46 * dt;
      q.x += Math.cos(q.t * 3.2 + q.p) * 48 * dt;
    }
  }
  feathers = feathers.filter((q) => q.t < 3.4);
  for (const q of hens) {
    const [m, o] = henAt(q.i),
      g = low || { x: b.x, y: land(b.x) - 60 },
      dx = g.x - m,
      dy = g.y - o + 60,
      d = Math.hypot(dx, dy) || 1;
    q.sv += (-230 * q.sq - 11 * q.sv) * dt;
    q.sq += q.sv * dt;
    q.wow = Math.max(0, q.wow - dt);
    q.look[0] = to(q.look[0], dx / d, 8, dt);
    q.look[1] = to(q.look[1], dy / d, 8, dt);
    if (Math.abs(dx) > 26 && !done) q.way = Math.sign(dx);
    q.face = to(q.face, q.way || (q.face < 0 ? -1 : 1), 7, dt);
    q.nap = to(q.nap, done > 1.2 + q.i * 0.5 && q.wow <= 0 ? 1 : 0, 3, dt);
  }
  const g = low || (plan[0] ? { x: henAt(plan[0].i)[0], y: -350 } : { x: b.x + b.face * 40, y: -300 }),
    dx = g.x - b.x,
    dy = g.y - land(b.x) + 52,
    d = Math.hypot(dx, dy) || 1;
  b.look[0] = to(b.look[0], dx / d, 10, dt);
  b.look[1] = to(b.look[1], dy / d, 10, dt);
};
const paint = (c: number) => {
  const [m, k] = PAINT[c];
  x.save();
  x.beginPath();
  x.ellipse(0, 0, 10.5, 13.5, 0, 0, TAU);
  x.fillStyle = m;
  x.fill();
  x.clip();
  if (c % 2)
    stroke(k, 3, () => {
      for (const q of [-5, 4])
        for (let i = 0; i < 7; i++) x[i ? 'lineTo' : 'moveTo'](-13 + i * 4.4, q + (i % 2 ? 2.4 : -2.4));
    });
  else {
    box(-12, -2.5, 24, 5, 0, k);
    for (const [a, b] of [
      [-5, -8],
      [2, -9],
      [6, -6],
      [-5, 7],
      [3, 8],
    ])
      ball(a, b, 1.7, k);
  }
  oval(6.5, 2, 7, 16, 'rgba(20,40,40,.13)');
  ball(-3.8, -5.6, 2.3, 'rgba(255,255,255,.7)');
  x.restore();
};
const hen = (q: Hen) => {
  const [a, b] = henAt(q.i),
    t = q.tell,
    shake = t > 0 ? Math.sin(clock * 46) * 2.2 * t : 0,
    puff = 1 + 0.13 * t + q.sq * 0.35,
    f = Math.abs(q.face) < 0.3 ? 0.3 * (Math.sign(q.face) || 1) : q.face,
    nap = q.nap,
    low = t * 6 + nap * 7;
  at(a + shake, b - 3, Math.sin(rock) * -0.05, 1, () => {
    for (const k of [-6, 6])
      stroke('#e8a040', 3, () => {
        x.moveTo(k, -8);
        x.lineTo(k, 1);
        x.moveTo(k - 4, 1);
        x.lineTo(k + 4, 1);
      });
    x.scale(-f * puff, 2 - puff);
    x.translate(0, low * 0.5);
    shape('M14-34C30-58 44-54 42-46 50-42 46-34 38-32 34-20 26-14 18-16z', ['#c9bda9', '#a5683e', '#7f8794'][q.i]);
    oval(2, -26, 27, 20, ['#f3ead9', '#c98a58', '#a9b2bf'][q.i]);
    shape('M-4-34C10-42 24-34 24-24 14-16 0-18-4-34z', ['#ddd0ba', '#b27445', '#929ba9'][q.i]);
    x.translate(nap * 5, low * 0.9);
    shape('M-22-30C-26-50-24-64-14-68-4-68 0-56 4-38z', ['#f3ead9', '#c98a58', '#a9b2bf'][q.i]);
    ball(-15, -64, 11, ['#f3ead9', '#c98a58', '#a9b2bf'][q.i]);
    shape('M-22-72C-24-82-17-84-15-77-13-86-5-83-7-74z', '#e0594f');
    shape('M-24-66L-37-61-24-58z', '#e8a040');
    if (q.wow > 0.2 || t > 0.5) shape('M-24-60L-34-53-23-55z', '#c9862e');
    shape('M-25-57C-29-48-21-46-21-55z', '#e0594f');
    eye(-17, -66, t > 0.3 || q.wow > 0 ? 3.7 : 2.8, -Math.abs(q.look[0]), q.look[1], nap > 0.5 ? 0 : t > 0.8 ? -1 : 1);
  });
  if (nap > 0.8) snore(a + 22 * f, b - 82, '#d9ead0');
};
const chick = (c: Chick) => {
  const g = land(c.x) + c.y - Math.abs(Math.sin(c.p)) * 5,
    nap = done > 2.6 && Math.abs(c.v) < 5,
    f = Math.abs(c.face) < 0.3 ? 0.3 : c.face;
  if (c.y === 0) shadow(c.x, land(c.x) + 2, 10, 0.2);
  at(c.x, g + 2, 0, 1, () => {
    x.scale(f, 1);
    if (!nap)
      for (const k of [-3, 3])
        stroke('#e8a040', 2, () => {
          x.moveTo(k, -5);
          x.lineTo(k + 1, 0);
        });
    const l = nap ? 4 : 0;
    oval(-1, -10 + l, 10.5, 9, '#ffe07a');
    shape('M-10-12L-17-16-11-7z', '#f2c94e');
    ball(4, -19 + l * 1.4, 7.5, '#ffe07a');
    shape('M10-20L17-17.5 10-15.5z', '#f09a3e');
    x.translate(0, l * 1.4);
    eye(6, -20.5, 1.7, 0.4, -0.4, nap ? 0 : 1);
    x.translate(0, -l * 0.6);
    oval(-3, -10, 5, 4, '#f2c94e');
  });
};
const hold = (front: boolean) => {
  // the basket, with (0, 0) in the middle of its rim
  if (!front) {
    stroke('#8f6a36', 4.5, () => {
      x.ellipse(0, 0, 25, 24, 0, Math.PI, TAU);
    });
    oval(0, 1, 27, 6, '#6b4a26');
    return;
  }
  shape('M-27 0C-20 5 20 5 27 0L20 26C12 30-12 30-20 26z', '#c79a55');
  shape('M-27 0C-24 3-16 4-12 4L-9 28C-14 28-18 27-20 26z', '#ddb574');
  for (const q of [10, 18])
    stroke('#a87a3c', 2, () => {
      x.moveTo(-24 + q * 0.27, q);
      x.quadraticCurveTo(0, q + 5, 24 - q * 0.27, q);
    });
  stroke('#e6c284', 4, () => {
    x.moveTo(-26, 1);
    x.quadraticCurveTo(0, 9, 26, 1);
  });
  const k = clamp((done - 1.5) * 3, 0, 1);
  if (k > 0)
    at(0, 10, 0, ease(k), () => {
      shape('M0 0C-14-11-20-3-17 5-13 10-5 6 0 0 5 6 13 10 17 5 20-3 14-11 0 0z', '#ff7fae');
      ball(0, 0, 4, '#ffd0e2');
    });
};
const rabbit = () => {
  const b = bunny,
    k = Math.min(1, Math.abs(b.v) / 140),
    up = Math.abs(Math.sin(b.run)) * 9 * k + Math.sin(Math.PI * Math.min(1, b.hop)) * 10,
    g = land(b.x) + 2,
    down = ease(clamp((done - 0.7) / 0.7, 0, 1)),
    f = b.face,
    st = Math.sin(b.run) * k,
    happy = b.joy > 0.15 || done > 1.4 || (wk > 0.3 && wk < 1),
    lean = clamp(b.v / top(), -1, 1) * 0.1;
  if (wk >= 0.4) shadow(b.x, g + 1 - duckBy(), 25 * sk(0.4, 0.8));
  const bx = b.x + side() * 50 * down,
    by = mix(g - 2 - RIM - up, land(b.x + side() * 50) - 26, down) - Math.sin(Math.PI * down) * 6,
    load2 = () => {
      for (const q of basket) {
        const s = SLOTS[q.i],
          e = ease(q.t);
        at(mix(q.x, s[0], e), mix(q.y, s[1], e), mix(q.a, s[0] * 0.03, e), 1, () => paint(q.c));
      }
    };
  const carry = () =>
    at(bx, by, lean * 0.6 * (1 - down), 1, () => {
      hold(false);
      load2();
      hold(true);
    });
  if (down > 0.5) shadow(bx, land(bx) + 2, 26);
  at(b.x, g - up, lean, 1, () => {
    ball(-15 * Math.sign(f || 1), -13, 7, '#fff');
    for (const s of [-1, 1]) oval(s * 9 + st * s * 7, -4 + Math.max(0, st * s) * -5, 10, 5.5, '#e9ddd2');
    oval(0, -23, 17, 21, '#f7efe7');
    oval(1, -19, 11, 14, '#fffaf5');
    const nod = b.sad > 0.1 && !done ? 3 : 0;
    at(0, -52 + nod, 0, 1, () => {
      for (const s of [-1, 1])
        at(
          s * 10,
          -9,
          s * mix(1.12 + nod * 0.12, 0.16, Math.max(down, 1 - sk(0.7, 1.2))) +
            b.ear * 0.7 +
            (s > 0 === seed < 0.5 ? wg(0) * 0.4 : 0) +
            wg(4) * 0.12,
          1,
          () => {
            oval(0, -20, 7, 22, '#f7efe7');
            oval(0, -20, 3.4, 16, '#ffc4d4');
          },
        );
      oval(0, 0, 18.5, 16.5, '#f7efe7');
      const lx = b.look[0],
        ly = b.look[1];
      for (const s of [-1, 1]) {
        eye(s * 7 + lx * 3, -2 + ly * 1.5, 3, lx, ly, happy ? -1 : 1, '#3a2a30');
        oval(s * 12 + lx * 2, 5, 3.6, 2.3, 'rgba(255,140,160,.45)');
      }
      shape2(lx * 3.4, 3.4 + ly, () => {
        shape('M-2.6-1.4H2.6L0 1.8z', '#f0849c');
        if (nod) oval(0, 5, 2, 2.6, '#9a4a5c');
        else
          stroke('#9a4a5c', 1.5, () => {
            x.moveTo(-3.4, 3);
            x.quadraticCurveTo(-1.6, 5.4, 0, 2.6);
            x.quadraticCurveTo(1.6, 5.4, 3.4, 3);
          });
      });
    });
  });
  come(0, -h, 0.75, 1.55, carry);
  at(b.x, g - up, lean, 1, () => {
    for (const s of [-1, 1]) {
      const low = Math.max(down, 1 - sk(0.7, 1.2)),
        hx = mix(s * 21, s * 7, low),
        hy = mix(-80, -25, low);
      stroke('#efe4da', 8, () => {
        x.moveTo(s * 13, -35);
        x.quadraticCurveTo(mix(s * 27, s * 19, low), mix(-54, -26, low), hx, hy);
      });
      ball(hx, hy, 4.6, '#fffaf5');
    }
  });
};
const shape2 = (a: number, b: number, f: () => void) => at(a, b, 0, 1, f);
T.host = (a, b) => Math.abs(a - bunny.x) < 46 && b > land(bunny.x) - 72 && b < land(bunny.x) + 20;
T.woken = () => {
  burst(bunny.x, land(bunny.x), 12, '#8fd07f', 0, -70, 0.9);
};
T.ready = () => {
  next = clock + 0.5;
  plan = [];
};
// 0 an ear twitches, 1 the bunny looks out, 2 a butterfly, 3 it ducks and the ears are gone, 4 wind in the meadow
T.takes = { 1: 2.6, 2: 5, 3: 2.4, 4: 2.6 };
T.doing = (k) => {
  if (act !== 2) return;
  const way = seed < 0.5 ? -1 : 1,
    a = way * mix(-w - 20, w + 20, sp),
    fl = 0.25 + 0.75 * Math.abs(Math.sin(sn * 13));
  at(a, land(a) - 44 - Math.abs(Math.sin(sp * 9)) * 26 - Math.sin(sn * 7) * 4, way * 0.25, 1, () => {
    x.globalAlpha = k;
    for (const s of [-1, 1]) {
      x.save();
      x.scale(s * fl, 1);
      oval(6, -4, 6.5, 6, '#ffd9ee', 0.4);
      oval(5, 4, 4.5, 4, '#ffb3da', -0.3);
      x.restore();
    }
    oval(0, 0, 1.5, 6, '#3a2a30');
    x.globalAlpha = 1;
  });
};
T.busy = () => eggs.length > 0 || plan.length > 0 || feathers.length > 0;
// Asleep it sits behind the grass, and only its ears look out. It jumps over the edge while it is in the air.
const duckBy = () => 62 * (1 - sk(0, 0.42)) - 46 * bump(0, 0.8) - 5 * ev(0) - 30 * ev(1) + 26 * ev(3);
T.draw = (al) => {
  const bun = () => {
    x.save();
    x.translate(0, duckBy());
    rabbit();
    x.restore();
  };
  // The frame and the perch
  const S = span(),
    [q, py] = perch(),
    post = S + 14;
  come(0, 470, 0.15, 1.05, () => {
    for (const s of [-1, 1]) {
      const g = land(s * post) + 8;
      box(s * post - 6, BEAM - 6, 12, g - BEAM + 6, 3, '#6d5236');
      box(s * post - 6, BEAM - 6, 5, g - BEAM + 6, 3, '#8a6a48');
      stroke('#6d5236', 6, () => {
        x.moveTo(s * post, BEAM + 40);
        x.lineTo(s * (post - 34), BEAM + 4);
      });
    }
    box(-post - 14, BEAM - 9, 2 * post + 28, 13, 4, '#7d5f3f');
    box(-post - 14, BEAM - 9, 2 * post + 28, 5, 3, '#9a7850');
    for (const s of [-1, 1])
      stroke('#c9ad7a', 3, () => {
        x.moveTo(s * S * 0.9, BEAM);
        x.lineTo(s * S * 0.9 + q, py);
      });
  });
  for (const k of hens) come((k.i - 1 || 0.3) * 330, -300, 0.7 + k.i * 0.13, 1.5 + k.i * 0.13, () => hen(k));
  come(0, 470, 0.15, 1.05, () => {
    box(-S * 0.97 + q, py - 3, S * 1.94, 9, 4.5, '#8a6a48');
    box(-S * 0.97 + q, py - 3, S * 1.94, 3.5, 2, '#b08a5c');
  });
  if (wk < 0.4 && !calm) bun();
  terrain(land, '#6bb469', '#3f8a55', 9);
  for (const t of grass) {
    const a = t.u * w;
    at(
      a,
      land(a) + t.z,
      Math.sin(clock * 1.2 + t.p) * 0.06 +
        (act === 4 && sp < 1 ? 0.55 * Math.exp(-(((t.u - mix(-1.4, 1.4, sp)) / 0.3) ** 2)) : 0),
      t.k,
      () => {
        stroke('#8fd07f', 2.2, () => {
          x.moveTo(-4, 0);
          x.quadraticCurveTo(-5, -7, -8, -11);
          x.moveTo(0, 0);
          x.lineTo(0, -13);
          x.moveTo(4, 0);
          x.quadraticCurveTo(5, -7, 8, -10);
        });
        if (t.f) {
          for (let i = 0; i < 5; i++) at(0, -16, (i * TAU) / 5, 1, () => oval(0, -4, 2.8, 4, t.c));
          ball(0, -16, 2.4, '#f2c14e');
        }
      },
    );
  }
  for (const s of shells) {
    const e = Math.min(1, s.t * 5);
    x.globalAlpha = clamp(2.6 - s.t, 0, 1);
    at(s.x + s.s * 11 * e, s.y + 5, s.s * 0.5 * e, 1, () => {
      x.beginPath();
      x.moveTo(-9, 0);
      for (let i = 1; i <= 6; i++) x.lineTo(-9 + i * 3, i % 2 ? -4 : 0);
      x.quadraticCurveTo(8, 9, 0, 9);
      x.quadraticCurveTo(-8, 9, -9, 0);
      x.closePath();
      x.fillStyle = PAINT[s.c][0];
      x.fill();
    });
    x.globalAlpha = 1;
  }
  for (const c of chicks) rise(c.x, land(c.x) + 4, 0.3, 0.8, () => chick(c));
  for (const e of eggs) {
    const k = clamp((e.y + 330) / 230, 0, 1);
    shadow(e.x, land(e.x) + 2, 5 + 8 * k, 0.08 + 0.2 * k);
  }
  if (wk >= 0.4 || calm) bun();
  for (const e of eggs) at(mix(e.px, e.x, al), mix(e.py, e.y, al), e.a, Math.min(1, 0.55 + e.t * 4), () => paint(e.c));
  for (const f of feathers)
    if (f.t > 0) {
      x.globalAlpha = clamp((3.4 - f.t) * 1.2, 0, 1);
      at(f.x, f.y, Math.sin(f.t * 3.2 + f.p) * 0.8, 1, () => {
        shape('M0-9C5-5 5 4 0 9-5 4-5-5 0-9z', '#fff8ea');
        stroke('#d8cdbb', 1.2, () => {
          x.moveTo(0, -6);
          x.lineTo(0, 12);
        });
      });
      x.globalAlpha = 1;
    }
  drawBits();
};
T.sways = () => true;
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  rest: { x: bunny.x, y: -100 },
  v: bunny.v,
  eggs: eggs.map((q) => [q.x, q.y, q.vx, q.vy]),
  tells: hens.filter((q) => q.tell > 0).map((q) => henAt(q.i)[0]),
  rim: land(bunny.x) - RIM,
  done,
  chicks: chicks.length,
});
export default T;
