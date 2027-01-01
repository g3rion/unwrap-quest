// Wedding: a bottle under pressure and a bell that waits for a cork
import {
  type Toy,
  TAU,
  HEART,
  calm,
  w,
  h,
  x,
  clock,
  hand,
  wk,
  act,
  sp,
  nudge,
  rnd,
  clamp,
  mix,
  ease,
  note,
  noise,
  audible,
  ac,
  ball,
  oval,
  box,
  shape,
  at,
  burst,
  drawBits,
  grab,
  cursor,
  who,
  ev,
  wg,
  sk,
  bump,
  come,
  to,
  pick,
  shadow,
  terrain,
  eye,
  stroke,
  lead,
  whee,
  win,
} from './engine.ts';

type Cork = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  s: string;
  t: number;
  weak?: boolean;
  hit?: boolean;
  wall?: boolean;
  far?: boolean;
};
type Dove = {
  i: number;
  t: number;
  duck: number;
  look: number;
  gape?: number;
  px?: number;
  dir?: number;
};
type Petal = {
  x: number;
  y: number;
  p: number;
  v: number;
  c: string;
};
const T = { hits: 0, free: true } as Toy;
let ang: number,
  press: number,
  corks: Cork[],
  bell: number,
  bv: number,
  foam: number,
  cork: number,
  doves: Dove[],
  flat: number,
  petals: Petal[],
  shake: number,
  ring2: number;
const land = (a: number) => -72 - 6 * Math.cos(a / 150);
const foot = () => {
  const a = -Math.min(w * 0.62, 270);
  return { x: a, y: land(a) + 2 };
};
const church = () => Math.min(w * 0.45, 260);
const bellAt = () => [church(), -292];
const neck = () => {
  const f = foot();
  return [f.x + Math.sin(ang) * 104, f.y - 12 - Math.cos(ang) * 104];
};
T.reset = () => {
  T.hits = 0;
  ang = 0.62;
  press = 0;
  corks = [];
  bell = 0;
  bv = 0;
  foam = 0;
  cork = 1;
  flat = 0;
  petals = [];
  shake = 0;
  ring2 = 0;
  doves = [0, 1].map((i) => ({ i, t: 1, duck: 0, look: -1 }));
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  if (n === 5) ring2 = 20;
};
T.resized = () => {
  corks = [];
};
T.near = (a, b) => {
  const f = foot();
  return Math.hypot(a - f.x - Math.sin(ang) * 50, b - f.y + Math.cos(ang) * 50) < 62 ? 'grab' : 'default';
};
T.down = (e, a, b) => {
  if (T.near(a, b) === 'grab' && cork > 0.7) {
    grab(e, { x: a, y: b });
    cursor('grabbing');
    press = 0.001;
  }
};
T.thrown = () => {
  cursor('default');
  if (press > 0) pop();
};
const pop = () => {
  const p = Math.min(1, press);
  press = 0;
  cork = 0;
  const [nx, ny] = neck();
  if (T.hits === 5) {
    foam = 0.35;
    corks.push({
      x: nx,
      y: ny,
      px: nx,
      py: ny,
      vx: Math.sin(ang) * 60 + 20,
      vy: -150,
      a: ang,
      va: 5,
      s: 'fly',
      t: 0,
      weak: true,
    });
    noise(3200, 0.5, 0.05);
    note(300, 0, 0.35, 0.04, 140);
    return;
  }
  const v = 380 + 1080 * p;
  let vx = Math.sin(ang) * v,
    vy = -Math.cos(ang) * v;
  const [bx, by] = bellAt();
  hand.x = nx;
  hand.y = ny;
  vy = lead(vx, vy, bx, by, 900, 120, 0.6);
  corks.push({ x: nx, y: ny, px: nx, py: ny, vx, vy, a: ang, va: 9, s: 'fly', t: 0 });
  foam = 0.25 + 0.6 * p;
  shake = 1;
  noise(1400, 0.1, 0.2);
  note(520, 0, 0.09, 0.1, 160);
};
// A bell is not a chord: its partials stand at odd distances, the minor third gives it its color, and the low ones ring longest.
const PARTIALS = [
  [0.5, 0.5, 4.2],
  [1, 0.75, 3],
  [1.19, 0.5, 2.3],
  [1.5, 0.22, 1.7],
  [2, 0.6, 1.5],
  [2.01, 0.25, 1.4],
  [2.52, 0.16, 0.8],
  [2.67, 0.14, 0.7],
  [3.01, 0.16, 0.55],
  [4.1, 0.1, 0.3],
  [5.4, 0.05, 0.16],
];
const dong = (vol = 0.085) => {
  if (!audible()) return;
  const t = ac!.currentTime + 0.005;
  for (const [k, v, len] of PARTIALS) {
    const o = ac!.createOscillator(),
      g = ac!.createGain(),
      full = t + 0.004 + 0.006 / k;
    o.type = 'sine';
    o.frequency.value = 440 * k;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * v, full);
    g.gain.setTargetAtTime(0, full, len / 5);
    o.connect(g).connect(ac!.destination);
    o.start(t);
    o.stop(t + len * 1.6);
  }
};
T.step = (dt) => {
  const f = foot(),
    [bx, by] = bellAt();
  if (hand.on && press > 0) {
    const a = Math.atan2(hand.x - f.x, f.y - 12 - hand.y);
    if (Math.hypot(hand.x - f.x, hand.y - f.y) > 30) ang = to(ang, clamp(a, -0.25, 1.25), 12, dt);
    press += dt / 1.25;
    if (Math.floor(press * 9) !== Math.floor((press - dt / 1.25) * 9)) note(300 + press * 420, 0, 0.04, 0.015);
    if (press > 1.16) {
      hand.on = false;
      cursor('default');
      pop();
    }
  } else if (!corks.some((c) => c.s === 'fly')) ang = to(ang, 0.62, 1.2, dt);
  cork = Math.min(1, cork + dt * 1.6);
  shake = Math.max(0, shake - dt * 3);
  foam = Math.max(0, foam - dt * 0.8);
  if (foam > 0 && Math.random() < dt * 60) {
    const [a, b] = neck();
    burst(a, b, 1, '#fff6df', Math.sin(ang) * 110 * foam, -Math.cos(ang) * 130 * foam, 0.4);
  }
  bv += (-30 * bell - 0.8 * bv) * dt;
  bell += bv * dt;
  if (T.hits === 5) {
    ring2 += dt;
    if (ring2 > 2 && Math.floor(ring2 / 3.4) !== Math.floor((ring2 - dt) / 3.4) && ring2 < 11) {
      bv += 1.8;
      dong(0.03);
    }
    if (!calm && Math.random() < dt * 5)
      petals.push({
        x: rnd(-w, w),
        y: -h - 10,
        p: rnd(0, 9),
        v: rnd(28, 52),
        c: pick(['#f3c6cf', '#fff4e2', '#e8cd97']),
      });
  }
  for (const q of petals) {
    q.y += q.v * dt;
    q.x += Math.sin(clock * 1.4 + q.p) * 24 * dt;
  }
  petals = petals.filter((q) => q.y < land(q.x) + 20);
  let see = null;
  for (const c of corks) {
    c.t += dt;
    c.px = c.x;
    c.py = c.y;
    if (c.s === 'lie') {
      if (c.t > 4) c.s = 'gone';
      continue;
    }
    c.vy += 900 * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.a += c.va * dt;
    see = c;
    const d = Math.hypot(c.x - bx, c.y - by);
    if (!c.hit && !c.weak && d < 27) {
      c.hit = true;
      bv += clamp(c.vx / 130, -5, 5) || 3;
      c.vx *= -0.3;
      c.vy = -120;
      c.va = -8;
      dong();
      burst(c.x, c.y, 8, '#ffe6a8', 0, 0, 0.8);
      win(T, bx, by - 66);
      for (const q of doves) if (q.t >= 1) q.t = 0;
      noise(1500, 0.25, 0.018);
    } else if (!c.hit && !c.wall && c.x > bx - 40 && c.px <= bx - 40 && c.y > by + 34 && c.y < land(c.x)) {
      c.wall = true;
      c.vx *= -0.35;
      noise(420, 0.07, 0.1);
      note(160, 0, 0.08, 0.05, 120);
    }
    if (!c.hit && d < 95 && c.y < by) for (const q of doves) if (q.t >= 1) q.duck = 1;
    if (!c.far && c.x > bx + 40 && c.y < by - 80) {
      c.far = true;
      whee();
      for (const q of doves) q.gape = 1.4;
    }
    const g = land(c.x) - 5;
    if (c.y > g) {
      c.y = g;
      if (c.vy > 110) {
        c.vy *= -0.42;
        c.vx *= 0.55;
        c.va *= 0.5;
        noise(700, 0.04, 0.05);
      } else {
        c.s = 'lie';
        c.t = 0;
      }
    }
    if (Math.abs(c.x) > w + 60) c.s = 'gone';
  }
  corks = corks.filter((c) => c.s !== 'gone');
  for (const q of doves) {
    q.t = Math.min(1, q.t + dt / (3.2 + q.i * 0.4));
    q.duck = to(q.duck, 0, 2, dt);
    q.gape = Math.max(0, (q.gape || 0) - dt);
    const p = perch(q);
    q.look = to(
      q.look,
      see ? clamp((see.x - p[0]) / 60, -1, 1) : hand.on ? -1 : Math.sin(clock * 0.5 + q.i * 2) > 0 ? 1 : -1,
      9,
      dt,
    );
  }
};
// The doves sit on the roof of the nave. A ring sends them once round the tower and back.
const perch = (q: Dove) => {
  const c = church(),
    side = w - c > 150 ? 1 : -1;
  return [c + side * (62 + q.i * 30), side > 0 ? -221 + q.i * 19 : -221 + q.i * 19];
};
const side = () => (w - church() > 150 ? 1 : -1);
const doveAt = (q: Dove) => {
  const [a, b] = perch(q),
    t = q.t;
  if (t >= 1) return [a, b, 0];
  const e = Math.sin(Math.PI * t),
    th = ease(t) * TAU * side();
  return [
    a - Math.sin(th) * (74 + q.i * 14) * side() * (0.6 + e * 0.6) * 1,
    b - (1 - Math.cos(th)) * (74 + q.i * 12) - e * 26,
    1,
  ];
};
const dove = (q: Dove) => {
  const [a, b, up] = doveAt(q),
    prev = q.px ?? a,
    dir = up ? Math.sign(a - prev) || q.dir || 1 : q.look;
  q.px = a;
  q.dir = to(q.dir ?? -1, dir, 9, 1 / 60);
  const s = Math.abs(q.dir) < 0.35 ? 0.35 * (Math.sign(q.dir) || 1) : q.dir,
    fl = up ? Math.sin(clock * 26 + q.i) : 0.9,
    low = q.duck * 5;
  at(a, b + low, 0, 0.95, () => {
    x.scale(s, 1 - q.duck * 0.25);
    shape('M-12-8L-30-3-27-11-14-14z', '#cfc6cf');
    oval(0, -10, 15, 9.5, '#f4eef2');
    ball(12, -19, 7, '#f4eef2');
    shape('M18-20L25-17.5 18-16z', '#e8b27a');
    if (q.gape! > 0) shape('M18-17L23-13 17-14z', '#c98a58');
    eye(14, -20, q.duck > 0.2 || q.gape! > 0 ? 2.4 : 1.6, 0.5, 0, 1, '#2f2430');
    x.save();
    x.translate(-2, -13);
    x.scale(1, up ? fl : 0.42);
    shape('M10 0C6-18-10-28-22-26-20-12-10 0 10 0z', up ? '#fffafc' : '#ded4dc');
    x.restore();
    if (!up) {
      box(-2, -2, 1.6, 4, 0, '#e8a28a');
      box(3, -2, 1.6, 4, 0, '#e8a28a');
    }
  });
};
const corkArt = () => {
  box(-5.5, -9, 11, 15, 3, '#d8a870');
  box(-5.5, -9, 4, 15, 2, '#ecc592');
  oval(0, -9, 8, 5.5, '#e0b57e');
};
T.host = (a, b) => {
  const c = church(),
    s = side();
  return b < land(c) + 8 && ((Math.abs(a - c) < 48 && b > -430) || (s * (a - c) > 0 && s * (a - c) < 145 && b > -240));
};
// 0 a dove hops, 1 a light goes on behind one window, 2 the bell swings a little, 3 petals drift by, 4 the doves lean together
T.takes = { 1: 2.8, 3: 4.5, 4: 2.6 };
T.ember = (k) => {
  const v = ev(1) * k;
  if (v < 0.01) return;
  const i = who(3),
    a = church() + (i === 2 ? 0 : side() * (i ? 102 : 62)),
    b = i === 2 ? -212 : -117,
    q = x.createRadialGradient(a, b, 3, a, b, 40);
  q.addColorStop(0, `rgba(255,220,140,${0.75 * v})`);
  q.addColorStop(1, 'rgba(255,220,140,0)');
  ball(a, b, 40, q);
};
T.doing = (k) => {
  if (act !== 3) return;
  for (let i = 0; i < 4; i++) {
    const t = clamp(sp * 1.35 - i * 0.11, 0, 1);
    x.globalAlpha = Math.sin(Math.PI * t) * k;
    at(
      mix(-w * 0.9, w * 0.5, t) + i * 34,
      mix(-300 + i * 26, -96, t) + Math.sin(t * 13 + i) * 14,
      Math.sin(t * 9 + i) * 1.2,
      1,
      () => oval(0, 0, 6, 3.6, ['#ffe3ea', '#fff4e2'][i % 2]),
    );
  }
  x.globalAlpha = 1;
};
T.busy = () => corks.some((q) => q.s === 'fly');
// The windows light up one after the other.
const glowOf = (i: number) => {
  const k = Math.max(sk(0.15 + i * 0.2, 0.5 + i * 0.2), i === who(3) ? ev(1) : 0);
  return `rgb(${Math.round(mix(58, 243, k))},${Math.round(mix(50, 214, k))},${Math.round(mix(66, 147, k))})`;
};
T.draw = (al) => {
  const c = church(),
    g = land(c),
    [bx, by] = bellAt(),
    s = side();

  terrain(land, '#6f6570', '#4d454f');
  // Church: nave, tower with an open belfry, and the bell
  shadow(c + s * 40, g + 4, 110, 0.25);
  x.save();
  x.translate(c, 0);
  x.scale(s, 1);
  box(20, -172, 112, 172 + g + 6, 0, '#8d8394');
  box(20, -172, 112, 26, 0, 'rgba(30,20,40,.2)');
  shape('M14-164L38-236 124-184 142-164z', '#5d4f66');
  shape('M14-164L38-236 46-231 34-164z', '#73637e');
  for (const q of [52, 92]) {
    x.beginPath();
    x.roundRect(q, -138, 20, 42, [10, 10, 0, 0]);
    x.fillStyle = glowOf(q > 60 ? 1 : 0);
    x.fill();
    stroke('#8d8394', 2, () => {
      x.moveTo(q + 10, -138);
      x.lineTo(q + 10, -96);
      x.moveTo(q, -114);
      x.lineTo(q + 20, -114);
    });
  }
  x.restore();
  box(c - 38, -332, 76, 332 + g + 6, 0, '#a59bab');
  box(c - 38, -332, 20, 332 + g + 6, 0, '#bfb5c4');
  box(c + 20, -332, 18, 332 + g + 6, 0, '#8d8394');
  x.beginPath();
  x.roundRect(c - 25, -324, 50, 72, [25, 25, 0, 0]);
  x.fillStyle = '#332b3a';
  x.fill();
  box(c - 43, -250, 86, 8, 2, '#cfc6d3');
  box(c - 43, -336, 86, 8, 2, '#cfc6d3');
  shape2(c, -336, () => {
    shape('M-46 0L0-84 46 0z', '#5d4f66');
    shape('M-46 0L0-84-14 0z', '#7a6985');
    box(-1.8, -108, 3.6, 28, 1, '#e8cd97');
    box(-8, -101, 16, 3.6, 1, '#e8cd97');
  });
  x.beginPath();
  x.roundRect(c - 15, g - 50, 30, 54, [15, 15, 0, 0]);
  x.fillStyle = '#5a3f45';
  x.fill();
  stroke('#7d5a60', 2, () => {
    x.moveTo(c, g - 48);
    x.lineTo(c, g + 2);
  });
  ball(c, -212, 13, glowOf(2));
  ball(c, -212, 9.5, '#fff4e2');
  stroke('#5a3f45', 2, () => {
    x.moveTo(c, -212);
    x.lineTo(c, -219);
    x.moveTo(c, -212);
    x.lineTo(c + 5, -210);
  });
  at(bx, by - 24, -bell * 0.55 + wg(2) * 0.3 + Math.sin(wk * 8) * 0.22 * bump(0.3, 1.8), 1, () => {
    box(-14, -5, 28, 5, 2, '#7d5a60');
    at(0, 24, bell * -0.35, 1, () => ball(0, 19, 5, '#b98d3e'));
    shape('M-6 2H6C12 10 12 26 22 38H-22C-12 26-12 10-6 2z', '#e8bd5c');
    shape('M-6 2H-1C-8 12-6 28-10 38H-22C-12 26-12 10-6 2z', '#f7dc96');
    box(-24, 36, 48, 5, 2.5, '#cf9f42');
  });
  for (const q of doves)
    at(act === 4 ? (q.i ? -1 : 1) * 5 * nudge * side() : 0, q.i === who(2) ? -8 * Math.abs(wg(0)) : 0, 0, 1, () =>
      dove(q),
    );
  for (const q of petals) {
    x.globalAlpha = clamp((land(q.x) + 20 - q.y) / 20, 0, 1);
    at(q.x, q.y, Math.sin(clock + q.p), 1, () => oval(0, 0, 4.5, 3, q.c));
    x.globalAlpha = 1;
  }
  for (const q of corks) {
    x.globalAlpha = q.s === 'lie' ? clamp(4 - q.t, 0, 1) : 1;
    at(mix(q.px, q.x, al), mix(q.py, q.y, al), q.a, 1, corkArt);
    x.globalAlpha = 1;
  }
  // The bottle in its bucket of ice
  const f = foot(),
    p = Math.min(1.1, press),
    j = p > 0 ? Math.sin(clock * 70) * p * 1.8 : 0;
  come(-w - f.x - 70, 0, 0.45, 1.6, () => {
    shadow(f.x, f.y + 4, 40);
    at(f.x + j, f.y - 12, ang, 1, () => {
      x.translate(0, shake * 5);
      const out = p * 6;
      if (cork > 0)
        at(0, -103 - out + (1 - ease(cork)) * 14, 0, 1, () => {
          x.globalAlpha = Math.min(1, cork * 2);
          corkArt();
          x.globalAlpha = 1;
        });
      shape('M-19 10V-46C-19-64-8-66-8-82V-100H8V-82C8-66 19-64 19-46V10z', '#3f7050');
      shape('M-19 10V-46C-19-64-8-66-8-82V-100H-3V-80C-3-64-11-60-11-44V10z', '#66986f');
      box(-10, -101, 20, 24, 3, '#e8cd97');
      box(-10, -101, 7, 24, 3, '#f7e6bd');
      box(-19, -38, 38, 26, 0, '#fff4e2');
      shape2(0, -25, () => {
        x.scale(0.2, 0.2);
        shape(HEART, '#d98a9a');
      });
      if (p > 0.15)
        for (let i = 0; i < 5; i++) {
          const t = (clock * 1.6 + i * 0.2) % 1;
          ball(Math.sin(i * 9) * 9, 4 - 74 * t, 1.6 + p, `rgba(255,246,223,${0.7 * p * (1 - t)})`);
        }
    });
    shape2(f.x, f.y, () => {
      shape('M-37-36H37L29 2H-29z', '#aab4c4');
      shape('M-37-36H-18L-14 2H-29z', '#d5dce6');
      box(-41, -41, 82, 8, 4, '#e6ebf2');
      for (const [a, b] of [
        [-25, -45],
        [-9, -47],
        [27, -44],
      ])
        at(a, b, a, 1, () => box(-6, -5, 12, 11, 3, 'rgba(214,238,248,.85)'));
    });
  });
  drawBits();
};
const shape2 = (a: number, b: number, f: () => void) => at(a, b, 0, 1, f);
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  foot: foot(),
  neck: neck(),
  bell: bellAt(),
  press,
  cork,
  ang,
  doves: doves.map((q) => doveAt(q)),
});
export default T;
