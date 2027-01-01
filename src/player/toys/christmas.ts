// Christmas: the hat of the snowman
import {
  type Toy,
  TAU,
  calm,
  u,
  w,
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
  noise,
  ball,
  oval,
  box,
  shape,
  line,
  at,
  burst,
  sweep,
  drawBits,
  score,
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
  eye,
} from './engine.ts';
type Ball = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  close?: boolean;
  passed?: boolean;
  dead?: boolean;
  hit?: boolean;
};
type Hat = {
  k: number;
  n: number;
  t: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  still: boolean;
  aim?: number;
  slow?: boolean;
};
type Hats = {
  k: number;
  on: boolean;
  tilt: number;
  turn: number;
  sq: number;
  sv: number;
};
type Robin = {
  t: number;
  k: number;
  side: number;
  gone: boolean;
  sits?: boolean;
  hop?: number;
  from?: number;
  out?: number;
};
type Mark = {
  x: number;
  y: number;
  t: number;
  r: number;
};
type Wow = {
  t: number;
  after: number;
  b: Ball;
  x: number;
  y: number;
};
const HATS = ['top', 'wool', 'bucket', 'pot', 'crown', 'helmet'];
const hatArt: Record<string, () => void> = {
  top() {
    box(-15, -36, 30, 36, 3, '#26343a');
    box(-15, -13, 30, 7, 0, '#d9584f');
    box(-25, -5, 50, 6, 3, '#1b272c');
    box(-15, -36, 7, 31, 3, '#354850');
  },
  wool() {
    shape('M-23 0C-24-24-12-33 0-33S24-24 23 0z', '#c9524c');
    line('M-13-6C-12-20-7-27-2-30M4-5C5-18 4-26 1-31M17-6C16-17 11-25 4-29', '#e58a7c', 2.6);
    box(-26, -9, 52, 12, 6, '#eadfc6');
    ball(0, -36, 9, '#eadfc6');
    ball(-3, -38, 5, '#fbf4e2');
  },
  bucket() {
    shape('M-22 1L-16-33H16L22 1z', '#6f9aa8');
    shape('M-22 1L-16-33H-8L-11 1z', '#93bcc8');
    box(-25, -4, 50, 6, 3, '#557d8b');
    line('M-22-3C-28-20-22-44 0-45S28-20 22-3', '#b9cfd4', 2.4);
  },
  pot() {
    line('M0-34C0-44 2-48 1-56', '#5f9a5e', 3);
    shape('M1-43C10-52 17-49 18-45 12-39 6-39 1-43z', '#6fb069');
    for (let i = 0; i < 6; i++) at(1, -60, (i * TAU) / 6, 1, () => oval(0, -7, 4.6, 6.4, '#f2a7bd'));
    ball(1, -60, 4.6, '#ffd27a');
    shape('M-15-34H15L20-2H-20z', '#c4754c');
    shape('M-15-34H-7L-10-2H-20z', '#dc9168');
    box(-24, -6, 48, 9, 3, '#ae6440');
  },
  crown() {
    shape('M-21 1L-25-26-12-13 0-34 12-13 25-26 21 1z', '#e6b24c');
    shape('M-21 1L-25-26-12-13-13 1z', '#f6cf7c');
    for (const [a, b] of [
      [-25, -28],
      [0, -36],
      [25, -28],
    ])
      ball(a, b, 3.6, '#fbe3a6');
    ball(0, -8, 4, '#d9584f');
    ball(-12, -6, 2.8, '#7fc4cf');
    ball(12, -6, 2.8, '#7fc4cf');
  },
  helmet() {
    shape('M-29 9C-34-26-17-39 0-39S34-26 29 9L20 12 18-1H-18L-20 12z', '#cf4f49');
    shape('M-29 9C-34-26-17-39-4-39-17-32-21-18-20 12z', '#e8776b');
    line('M-9-37C-13-24-13-14-12-3M9-37C13-24 13-14 12-3', '#f4ead6', 4);
    box(-24, -5, 48, 16, 7, '#22323a');
    box(-20, -2, 40, 10, 5, '#f0a94a');
    box(-15, 0, 12, 3, 1.5, '#ffe0a0');
  },
};
const FALL = 1000;
const ground = (a: number) => -72 - 6 * Math.cos(a / 150) - 3 * Math.sin(a / 83 + 1);
const T = { hits: 0 } as Toy;
let balls: Ball[],
  hats: Hat[],
  hat: Hats,
  lean: number,
  spin: number,
  robin: Robin | null,
  ouch: number,
  pileK: number,
  look: number,
  marks: Mark[],
  wind = 0,
  wow: Wow | null,
  turn: number,
  nod: number,
  awe: number;
const home = () => {
  return { man: Math.min(w * 0.42, 230), pile: -Math.min(w * 0.62, 270) };
};
const rest = () => {
  const p = home().pile;
  return { x: p, y: ground(p) - 31 };
};
const top = () => {
  const m = home().man,
    g = ground(m) + 6;
  return [m + Math.sin(lean) * 111, g - Math.cos(lean) * 111];
};
T.reset = () => {
  T.hits = 0;
  balls = [];
  hats = [];
  marks = [];
  sweep();
  hat = { k: 0, on: true, tilt: 0, turn: 0, sq: 0, sv: 0 };
  lean = 0;
  spin = 0;
  robin = null;
  ouch = 0;
  pileK = 1;
  look = 0;
  wow = null;
  turn = 0;
  nod = 0;
  awe = 0;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  for (let i = 0; i < n; i++) {
    const [a, z] = place(i);
    hats.push({ k: i, n: i, t: 9, x: a, y: ground(a) + z, z, vx: 0, vy: 0, a: rnd(-0.2, 0.2), va: 0, still: true });
    hats[i].aim = hats[i].a;
  }
  hat.k = n;
  if (n === 5) robin = { t: 9, k: 5, side: 1, gone: true, sits: true, hop: 0, from: 1, out: 0 };
};
T.resized = () => {
  balls = [];
  for (const q of hats) {
    [q.x, q.z] = place(q.n);
    q.y = ground(q.x) + q.z;
    q.a = q.aim ?? 0;
    q.still = true;
  }
};
T.near = (a, b) => {
  const r = rest();
  return Math.hypot(a - r.x, b - r.y) < 40 ? 'grab' : 'default';
};
T.down = (e, a, b) => {
  const r = rest();
  if (Math.hypot(a - r.x, b - r.y) < Math.max(46, 34 / u) && pileK > 0.6) {
    grab(e, r);
    cursor('grabbing');
    note(300, 0, 0.05, 0.02);
  }
};
T.thrown = (vx, vy) => {
  cursor('default');
  const s = Math.hypot(vx, vy),
    [hx, hy] = top(),
    t = (hx - hand.x) / vx;
  // A throw that would only just miss the hat is bent towards it a little. The same throw still does the same thing.
  if (hat.on && t > 0.12 && t < 1.7) {
    const far = clamp((hx - hand.x) / 420, 0.8, 1),
      off = hand.y + vy * t + (FALL / 2) * t * t - (hy - 20),
      near = Math.abs(off) / (190 * far);
    if (near < 1) vy -= (off / t) * 0.8 * far * (1 - near * near);
  }
  balls.push({ x: hand.x, y: hand.y, px: hand.x, py: hand.y, vx, vy, r: 11, a: 0 });
  if (balls.length > 8) balls.shift();
  if (s > 300) noise(900, 0.16, 0.05);
  pileK = 0;
};
const splat = (b: Ball, power: number, c = '#dfe9e4') => {
  burst(b.x, b.y, 7 + Math.round(9 * power), c, b.vx * 0.12, -Math.abs(b.vy) * 0.08, 0.5 + power * 0.7);
  noise(1500, 0.13, 0.05 + 0.09 * power);
};
const knock = (b: Ball) => {
  const [hx, hy] = top(),
    dir = b.vx >= 0 ? 1 : -1,
    [tx, z] = place(T.hits);
  // It flies up as hard as it was hit, and comes down on a free place in the snow, never on top of another one.
  const vy = -clamp(260 + Math.abs(b.vy) * 0.2 + Math.abs(b.vx) * 0.12, 280, 470),
    air = (-vy + Math.sqrt(vy * vy + 2000 * (ground(tx) + z - hy))) / 1000;
  const a = lean + hat.tilt + awe * 0.07,
    lift = awe * 5;
  hats.push({
    k: hat.k,
    n: T.hits,
    t: 0,
    x: hx + lift * Math.sin(lean) + 16 * Math.sin(a),
    y: hy - lift * Math.cos(lean) + 15 - 16 * Math.cos(a),
    z,
    vx: ((tx - hx) / air) * 0.96,
    vy,
    a: lean + hat.tilt,
    va: dir * rnd(3.4, 6.2),
    still: false,
  });
  wow = null;
  hat.on = false;
  T.hits++;
  ouch = 1;
  spin += dir * 1.5;
  note(420, 0, 0.12, 0.07, 180);
  score(hx, hy - 34);
  robin = { t: -0.55, k: hat.k + 1, side: 1, gone: false };
};
const place = (n: number) => {
  const m = home().man,
    gap = clamp((w - 26 - m) / 2.6, 30, 74);
  return [
    [m + gap * 1.45, 6],
    [m + gap * 2.5, 38],
    [m + gap * 0.5, 42],
    [m + gap * 2.55, 4],
    [m + gap * 1.5, 44],
  ][n];
};
const hitMan = (b: Ball) => {
  const m = home().man,
    g = ground(m) + 6,
    dx = b.x - m,
    dy = b.y - g,
    c = Math.cos(lean),
    s = Math.sin(lean);
  const lx = dx * c + dy * s,
    ly = -dx * s + dy * c; // as he sees it, leaning or not
  if (hat.on) {
    const tall = 40,
      wide = 27;
    const inside = Math.abs(lx) < wide + b.r * 0.7 && ly < -108 && ly > -114 - tall - b.r * 0.6;
    if (inside) return 'hat';
    if (!b.close && Math.abs(lx) < wide + 30 && ly < -112 && ly > -114 - tall - 34) {
      b.close = true;
      hat.turn += Math.sign(b.vx || 1) * 2.4;
    }
  }
  return Math.hypot(lx, ly + 90) < 26 + b.r * 0.5 ? 'head' : Math.hypot(lx, ly + 34) < 41 + b.r * 0.4 ? 'body' : '';
};
T.step = (dt) => {
  wind = 34 * Math.sin(clock * 0.23) + 16 * Math.sin(clock * 0.61 + 2);
  const m = home().man;
  // He sways a little more with every hat he has lost.
  const sway = calm
    ? 0
    : Math.sin(clock * (0.9 + T.hits * 0.09)) * (0.022 + 0.011 * Math.min(4, T.hits)) +
      Math.sin(clock * 2.1 + 1) * 0.012;
  spin += (-90 * (lean - sway - turn * 0.055) - 8 * spin) * dt;
  lean += spin * dt;
  hat.turn += (-190 * hat.tilt - 9 * hat.turn) * dt;
  hat.tilt += hat.turn * dt;
  hat.sv += (-260 * hat.sq - 15 * hat.sv) * dt;
  hat.sq += hat.sv * dt;
  ouch = Math.max(0, ouch - dt * 1.1);
  pileK = Math.min(1, pileK + dt * 3.6);
  let see = 0;
  // After a ball that went far over him he turns his head, looks where it goes, and needs a moment to believe it.
  if (wow) {
    wow.t += dt;
    if (!wow.b.dead) {
      wow.x = wow.b.x;
      wow.y = wow.b.y;
    } else wow.after += dt;
    if (wow.after > 0.75 || wow.t > 2.6) wow = null;
  }
  const toward = wow ? clamp((wow.y - (ground(m) - 90)) / Math.max(60, Math.abs(wow.x - m)), -1, 1) : 0;
  turn += ((wow ? 1 : 0) - turn) * Math.min(1, dt * (wow ? 11 : 6));
  nod += (toward - nod) * Math.min(1, dt * 9);
  awe += ((wow ? 1 : 0) - awe) * Math.min(1, dt * (wow ? 13 : 7));
  for (const b of balls) {
    b.px = b.x;
    b.py = b.y;
    b.vy += FALL * dt;
    b.vx += wind * 0.4 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += b.vx * 0.02 * dt;
    see = clamp((b.x - m) / 90, -1, 1);
    if (!b.hit && !b.passed && b.px <= m && b.x > m) {
      b.passed = true;
      if (b.y < top()[1] - 78) {
        wow = { t: 0, after: 0, b, x: b.x, y: b.y };
        note(880, 0.08, 0.2, 0.035, 1050);
        note(1050, 0.26, 0.6, 0.035, 340);
      }
    }
    const on = hitMan(b),
      power = clamp(Math.hypot(b.vx, b.vy) / 1100, 0.1, 1);
    if (on === 'hat' && hat.k < 5) {
      splat(b, power);
      knock(b);
      b.dead = true;
    } else if (on === 'hat') {
      if (!b.hit) {
        b.hit = true;
        b.vx *= -0.42;
        b.vy = -Math.abs(b.vy) * 0.35 - 190;
        spin += Math.sign(-b.vx || 1) * 0.5;
        hat.turn += 1.6;
        note(240, 0, 0.09, 0.07, 170);
        if (robin?.sits) robin.hop = Math.max(robin.hop!, 0) || 1;
      }
    } else if (on && !b.hit) {
      splat(b, power);
      spin += clamp(b.vx / 900, -1, 1) * (on === 'head' ? 1.1 : 0.5);
      ouch = Math.max(ouch, 0.55);
      hat.turn += Math.sign(b.vx) * 1.2;
      b.dead = true;
    } else if (b.y > ground(b.x) - b.r * 0.5) {
      b.y = ground(b.x) - 2;
      splat(b, power * 0.7);
      marks.push({ x: b.x, y: ground(b.x), t: 0, r: 9 + power * 9 });
      if (marks.length > 14) marks.shift();
      b.dead = true;
    }
    if (Math.abs(b.x) > w + 60) b.dead = true;
  }
  balls = balls.filter((b) => !b.dead);
  look += (see - look) * Math.min(1, dt * 9);
  for (const q of marks) q.t += dt;
  marks = marks.filter((q) => q.t < 7);
  for (const q of hats) {
    if (q.still) continue;
    q.t += dt;
    q.vy += 1000 * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    q.a += q.va * dt;
    const g = ground(q.x) + q.z;
    if (q.y >= g && q.vy > 0) {
      q.y = g;
      if (q.vy > 90) {
        burst(q.x, g, 5, '#c5d5ce', 0, 0, 0.4);
        noise(700, 0.09, 0.05);
      }
      // It settles on the side it is nearest to: standing, or tipped over a little.
      q.vy *= -0.3;
      q.vx *= 0.25;
      q.aim ??= Math.round(q.a / TAU) * TAU + rnd(-0.22, 0.22);
      q.va = 0;
      if (Math.abs(q.vy) < 45) {
        q.vy = 0;
        q.slow = true;
      }
    }
    if (q.aim !== undefined) q.a += (q.aim - q.a) * Math.min(1, dt * 9);
    if (q.slow) {
      q.vy = 0;
      q.y = g;
      q.vx *= Math.max(0, 1 - dt * 6);
      if (Math.abs(q.vx) < 2 && Math.abs(q.aim! - q.a) < 0.01) q.still = true;
    }
  }
  if (robin) {
    robin.t += dt;
    if (!robin.gone && robin.t > 1.25) {
      robin.gone = true;
      robin.out = 0;
      hat = { k: robin.k, on: true, tilt: 0, turn: 0.9, sq: 0, sv: 15 };
      spin -= 0.25;
      note(520, 0, 0.07, 0.05, 360);
      if (robin.k === 5) {
        robin.sits = true;
        robin.hop = 0;
        robin.from = 0;
      }
    }
    if (robin.gone && !robin.sits) {
      robin.out! += dt;
      if (robin.out! > 1.5) robin = null;
    }
    if (robin?.sits) {
      robin.from = Math.min(1, robin.from! + dt * 2.6);
      if (robin.hop! > 0) robin.hop = Math.max(0, robin.hop! - dt * 1.9);
    }
  }
};
const bird = (px: number, py: number, side: number, flap: number, turn = 0) =>
  at(px, py, turn, 1, () => {
    x.scale(side, 1);
    shape('M12 0L27-4 26 5z', '#5b4a3f');
    oval(0, 0, 14, 10.5, '#7a6252');
    ball(-9, -7, 8, '#7a6252');
    oval(-7, 1, 8.5, 8, '#e0693f');
    shape('M-16-8L-24-5-16-4z', '#e8b04c');
    ball(-12, -9, 1.7, '#16201f');
    x.save();
    x.translate(3, -3);
    x.scale(1, flap);
    shape('M-7 0C-3-8 10-12 21-7 16 2 4 6-7 0z', '#5b4a3f');
    x.restore();
  });
T.host = (a, b) => {
  const m = home().man,
    g = ground(m);
  return Math.abs(a - m) < 62 && b < g + 14 && b > g - 185;
};
T.woken = () => {
  const [a, b] = top();
  burst(a, b - 8, 16, '#e8f0ec', 0, -60, 0.9);
  burst(home().man, ground(home().man) - 60, 12, '#e8f0ec', 0, 0, 0.8);
  noise(900, 0.3, 0.05);
};
// 0 he stirs, 1 opens one eye, 2 breathes out in the cold, 3 the hat slips and he shakes it up, 4 snow falls off his hat
T.takes = { 2: 2.6, 3: 2.6 };
T.stirred = (k) => {
  if (k === 4) {
    const [a, b] = top();
    for (let i = 0; i < 9; i++) burst(a + rnd(-22, 22), b + 4, 1, '#c9d6d1', 0, 60, 0.25);
  }
};
T.doing = (k) => {
  if (act === 2) {
    const m = home().man,
      g = ground(m);
    for (let i = 0; i < 4; i++) {
      const t = clamp((sn - i * 0.28) / 1.6, 0, 1);
      x.globalAlpha = Math.sin(Math.PI * t) * 0.75 * k;
      ball(m - 16 - 34 * ease(t) - i * 3, g - 72 - 20 * t, 3 + 7 * t, '#e6efec');
    }
    x.globalAlpha = 1;
  }
};
T.busy = () => !!robin && !robin.sits;
T.draw = (al) => {
  const zz = 1 - sk(0.15, 0.6),
    shiver = Math.sin(wk * 34) * bump(0, 1) * 0.07 + wg(0) * 0.05,
    peek = ev(1);
  const { man: m, pile: p } = home(),
    g = ground(m) + 6;
  x.globalAlpha = 1;
  // The snow in front
  x.beginPath();
  x.moveTo(-w - 2, 4);
  for (let a = -w - 2; a <= w + 12; a += 10) x.lineTo(a, ground(a));
  x.lineTo(w + 12, 4);
  x.closePath();
  x.fillStyle = '#54736c';
  x.fill();
  x.save();
  x.clip();
  x.translate(0, 13);
  x.beginPath();
  x.moveTo(-w - 2, 40);
  for (let a = -w - 2; a <= w + 12; a += 10) x.lineTo(a, ground(a) + 5 * Math.sin(a / 60));
  x.lineTo(w + 12, 40);
  x.closePath();
  x.fillStyle = '#3d5a53';
  x.fill();
  x.restore();
  for (const q of marks) {
    x.globalAlpha = Math.min(1, (7 - q.t) / 2) * 0.8;
    oval(q.x, q.y + 2, q.r, q.r * 0.3, '#9db5ad');
  }
  x.globalAlpha = 1;
  // Snowman
  oval(m + 8, g - 1, 52, 8, 'rgba(10,24,22,.38)');
  at(m, g, lean + shiver, 1, () => {
    line('M34-52C52-60 60-72 70-88M60-72L73-72', '#5a4538', 4.5);
    line('M-34-52C-50-54-60-48-70-36M-59-49L-66-55', '#5a4538', 4.5);
    ball(0, -34, 41, '#a9bcb6');
    ball(-4, -36, 36.5, '#d3dedb');
    ball(0, -90, 27, '#a9bcb6');
    ball(-3, -91.5, 23.5, '#dbe5e1');
    for (const b of [-50, -36, -22]) ball(-3, b, 3, '#22302e');
    box(-23, -73, 46, 11, 5.5, '#4f9aa4');
    at(15, -66, clamp(wind / 90, -0.4, 0.5) * -1 + spin * 0.12, 1, () => {
      box(-5, 0, 11, 30, 4, '#5fb0ba');
      box(-5, 20, 11, 4, 0, '#e4ecdf');
    });
    // The face slides over the head as he turns. The nose shortens, points at us for a moment, and grows to the other side.
    const e = look * 3.2 * (1 - turn) - 3 + turn * 10,
      v = nod * (hat.k === 5 ? 2.5 : 5),
      big = 1 + Math.max(ouch * 0.45, awe * 0.4),
      px = turn * 1.3,
      py = nod * 1.3 * awe;
    if (zz > 0.4)
      for (const q of [-8, 8]) {
        if (peek > 0.2 && q > 0 === seed < 0.5) eye(q - 3, -95, 3.4, seed < 0.5 ? 0.8 : -0.8, 0, peek, '#1b2725');
        else eye(q - 3, -94, 4.2, 0, 0, 0, '#1b2725');
      }
    else
      for (const q of [-8 + turn * 2, 8 - turn * 2]) {
        ball(q + e, -96 + v, 3 * big, '#1b2725');
        ball(q + e - 1 + px * 1.5, -97 + v + py, 0.9 * big, '#fff');
      }
    if (awe > 0.05 && !(hat.on && hat.k === 5)) {
      x.globalAlpha = awe;
      at(e, v - 3 * awe, 0, 1, () => line('M-10-100C-8-103-5-103-3-101M3-101C5-103 8-103 10-100', '#1b2725', 2));
      x.globalAlpha = 1;
    }
    if (awe > 0.25) oval(e, -78 + v * 0.7, mix(2.6, 4.4, awe), mix(1.6, 6, awe), '#1b2725');
    else if (ouch > 0.3) oval(e, -78, 3.6, 4.8, '#1b2725');
    else
      at(e, v * 0.7, 0, 1, () =>
        line(hat.k === 5 && hat.on ? 'M-10-81C-5-75 5-75 10-81' : 'M-7-80C-3-76 3-76 7-80', '#1b2725', 2.4),
      );
    at(turn * 6, -87 + v, nod * 0.3 * turn, 1, () => {
      ball(0, 0, 4, '#e88a42');
      x.scale(1 - 2 * turn, 1);
      shape('M0-4L-27 2 0 4z', '#e88a42');
    });
    const lift = awe * (hat.k === 5 ? 9 : 5); // the hat slides up when his eyebrows do
    if (hat.on)
      at(
        -4 * zz,
        -111 -
          lift +
          9 * zz +
          7 *
            zz *
            (ease(clamp(sp / 0.6, 0, 1)) - ease(clamp((sp - 0.66) / 0.2, 0, 1))) *
            ((act === 3) as unknown as number) -
          16 * bump(0.1, 0.7),
        hat.tilt + awe * 0.07 - 0.2 * zz,
        1,
        () => {
          x.scale(1 + hat.sq * 0.12, 1 - hat.sq * 0.22);
          hatArt[HATS[hat.k]]();
        },
      );
    if (robin?.sits) {
      const k = ease(robin.from!),
        j = Math.sin(Math.PI * robin.hop!) * 16;
      const s = 1 - 2 * turn;
      bird(
        0,
        mix(-169, -160, k) - j - lift,
        Math.sign(s || 1) * Math.max(0.35, Math.abs(s)),
        j > 1 || k < 1 ? Math.sin(clock * 38) : 0.55,
      );
    }
  });
  // His breath in the cold: whooo
  if (wow && wow.t > 0.2)
    for (let i = 0; i < 3; i++) {
      const t = (wow.t - 0.2 - i * 0.22) / 0.9;
      if (t <= 0 || t >= 1) continue;
      const [a, b] = top();
      x.globalAlpha = Math.sin(Math.PI * t) * 0.5;
      ball(a + 26 + 34 * ease(t), b + 33 + nod * 4 - 16 * t, 3 + 5 * t, '#dfe9e6');
      x.globalAlpha = 1;
    }
  for (const q of [...hats].sort((a, b) => a.z - b.z)) {
    oval(
      q.x,
      ground(q.x) + q.z + 1,
      24,
      4,
      `rgba(10,24,22,${clamp(0.35 - (ground(q.x) + q.z - q.y) / 500, 0.05, 0.35)})`,
    );
    at(q.x, q.y + 1, 0, mix(1, 0.84, ease(Math.min(1, q.t / 0.8))), () => {
      x.translate(0, -16);
      x.rotate(q.a);
      x.translate(0, 16);
      hatArt[HATS[q.k]]();
    });
  }
  // The bird comes in on a curve with the next hat, and leaves on another.
  if (robin && !robin.sits && robin.t > 0) {
    const [hx, hy] = top(),
      hang = 58;
    if (!robin.gone) {
      const t = clamp(robin.t / 1.25, 0, 1),
        k = 1 - (1 - t) ** 2.2,
        bx = mix(w + 70, hx, k),
        by = mix(hy - 240, hy - hang, k) - Math.sin(Math.PI * k) * 24;
      at(bx, by + hang, (1 - k) * 0.25, 1, () => hatArt[HATS[robin!.k]]());
      bird(bx, by, 1, Math.sin(clock * 34), (1 - k) * -0.12);
    } else {
      const t = robin.out! / 1.5,
        k = t * t;
      bird(hx - k * (w + hx + 90), hy - hang - Math.sin(t * 1.5) * 150, 1, Math.sin(clock * 34));
    }
  }
  // Snowballs that wait, and the one in the hand
  const r = rest(),
    gp = ground(p),
    roll = (i: number, f: () => void) => come(-w - p - 40 - i * 34, 0, 0.3 + i * 0.13, 1.05 + i * 0.13, f);
  oval(p + 3, gp + 1, 46 * sk(0.9, 1.4), 7, 'rgba(10,24,22,.35)');
  for (const [a, b, i] of [
    [-25, -10],
    [0, -10],
    [25, -10],
    [-12, -21],
    [13, -21],
  ].map((q, i) => [...q, i]))
    roll(i, () =>
      snow(p + a, gp + b - 14 * bump(0.55 + i * 0.13, 1.05 + i * 0.13) * ((b < -15) as unknown as number), 12.5),
    );
  if (hand.on) snow(hand.x, hand.y, 12);
  else rise(r.x, r.y + 12, 1.35, 1.75, () => snow(r.x, r.y - Math.sin(Math.PI * pileK) * 5, 11.5 * ease(pileK)));
  for (const b of balls) snow(mix(b.px, b.x, al), mix(b.py, b.y, al), b.r);
  drawBits();
};
const snow = (a: number, b: number, r: number) => {
  ball(a, b, r, '#a3b8b1');
  ball(a - r * 0.12, b - r * 0.14, r * 0.84, '#e0e9e5');
};
// For the robots in test/toys.mjs
T.probe = () => ({
  wow: !!wow,
  turn,
  nod,
  hits: T.hits,
  rest: rest(),
  top: top(),
  balls: balls.length,
  hatOn: hat.on,
  k: hat.k,
  hats: hats.map((q) => [q.x, q.y, q.still]),
});

export default T;
