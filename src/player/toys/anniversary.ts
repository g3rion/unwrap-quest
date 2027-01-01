// Anniversary: five lamps are out, and there are fireflies
import {
  type Toy,
  TAU,
  HEART,
  u,
  w,
  x,
  clock,
  hand,
  act,
  seed,
  sp,
  sn,
  wig,
  origin,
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
  burst,
  drawBits,
  speed,
  grab,
  cursor,
  who,
  ev,
  sk,
  to,
  pick,
  shadow,
  terrain,
  eye,
  stroke,
  win,
} from './engine.ts';

type Fly = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gx: number;
  gy: number;
  next: number;
  p: number;
  s: string;
  t: number;
  bored: number;
  scared?: number;
  // A moth, and the lamp it circles
  moth?: boolean;
  home?: number;
  k?: number;
  // On its way into a lamp
  at?: number;
  x0?: number;
  y0?: number;
  side?: number;
  ox?: number;
  oy?: number;
};
type Lamp = {
  on: number;
  want: number;
  taken: boolean;
  bug: number | null;
  door: number;
  b: number;
  bv: number;
  open?: number;
};
type Love2 = {
  t: number;
  p: number;
};
const T = { hits: 0, free: true } as Toy & { v: number };
let flies: Fly[],
  lamps: Lamp[],
  pair: number,
  love2: Love2[],
  startle: number,
  led: Fly | null,
  moths: Fly[],
  wish: number;
const land = (a: number) => -70 - 8 * Math.cos(a / 170);
const ends = () => Math.min(w - 22, 400);
const N = 9,
  DARK = [1, 3, 4, 6, 7];
const lampAt = (i: number) => {
  const t = (i + 0.5) / N;
  return [mix(-ends(), ends(), t) + Math.sin(clock * 0.7 + i) * 1.5, -340 + 82 * Math.sin(Math.PI * t) + 15];
};
// A lantern hangs from the string by its lid and swings. Its floor is a little door.
const turnOf = (i: number) =>
  lamps[i].b * 0.5 + (act === 2 && i === who(N) ? wig * 0.3 : 0) + Math.sin(clock * 0.9 + i) * 0.04;
const inLamp = (i: number, lx: number, ly: number) => {
  const [a, b] = lampAt(i),
    t = turnOf(i),
    c = Math.cos(t),
    s = Math.sin(t);
  return [a + lx * c - ly * s, b - 12 + lx * s + ly * c];
};
// Where the firefly that lives in it is right now
const seatIn = (i: number, p: number) =>
  inLamp(i, Math.sin(clock * 0.9 + p) * 4, 24 + Math.sin(clock * 1.35 + p * 2) * 3.5);
const bench = () => ({ x: Math.min(w * 0.3, 190), y: land(Math.min(w * 0.3, 190)) + 2 });
const newFly = (far: boolean) => ({
  x: far ? pick([-1, 1]) * (w + 20) : rnd(-0.8, 0.8) * w,
  y: rnd(-210, -120),
  vx: 0,
  vy: 0,
  gx: 0,
  gy: -160,
  next: 0,
  p: rnd(0, 9),
  s: 'free',
  t: 0,
  bored: 0,
});
T.reset = () => {
  T.hits = 0;
  flies = Array.from({ length: 6 }, () => newFly(false));
  lamps = Array.from({ length: N }, (_, i) => ({
    on: DARK.includes(i) ? 0 : 1,
    want: DARK.includes(i) ? 0 : 1,
    taken: !DARK.includes(i),
    bug: DARK.includes(i) ? null : rnd(0, 9),
    door: 0,
    b: 0,
    bv: 0,
  }));
  pair = 0;
  love2 = [];
  startle = 0;
  led = null;
  moths = [];
  wish = 0;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  DARK.slice(0, n).forEach((i) => Object.assign(lamps[i], { on: 1, want: 1, taken: true, bug: rnd(0, 9) }));
  pair = n / 5;
  if (n === 5) flies = [];
};
T.resized = () => {
  for (const f of flies) f.x = clamp(f.x, -w, w);
};
const all = () => (T.hits < 5 ? flies : moths);
const closest = (a: number, b: number) =>
  all()
    .filter((f) => f.s === 'free')
    .map((f) => [Math.hypot(f.x - a, f.y - b), f] as const)
    .sort((m, n) => m[0] - n[0])[0];
T.near = (a, b) => (closest(a, b)?.[0]! < 44 ? 'grab' : 'default');
T.down = (e, a, b) => {
  const c = closest(a, b);
  if (c && c[0] < Math.max(58, 40 / u)) {
    grab(e, { x: a, y: b });
    led = c[1];
    led.bored = 0;
    cursor('grabbing');
    note(740, 0, 0.12, 0.025, 880);
  }
};
T.thrown = () => {
  cursor('default');
  if (led) {
    led.next = 0;
    led = null;
  }
};
T.step = (dt) => {
  const [vx, vy] = hand.on ? speed(performance.now()) : [0, 0],
    fast = Math.hypot(vx, vy);
  T.v = fast;
  if (led && (fast > 760 || !hand.on)) {
    if (hand.on) {
      const d = Math.atan2(led.y - hand.y, led.x - hand.x);
      led.vx = Math.cos(d) * 420 + vx * 0.15;
      led.vy = Math.sin(d) * 420 - 120;
      led.scared = 1;
      startle = 1.4;
      note(980, 0, 0.12, 0.03, 560);
    }
    led.next = clock + 0.8;
    led = null;
  }
  startle = Math.max(0, startle - dt);
  pair = to(pair, T.hits / 5, 1.4, dt);
  for (const f of [...flies, ...moths]) {
    f.t += dt;
    f.scared = Math.max(0, (f.scared || 0) - dt);
    if (f.s === 'free') {
      if (f === led) {
        // It follows a slow hand, looks away for a moment now and then, and comes back.
        if (clock > f.bored) {
          f.bored = clock + rnd(1.2, 2.6);
          f.ox = rnd(-1, 1) * 46;
          f.oy = rnd(-1, 1) * 46;
        }
        const k = f.bored - clock > 1 ? 0 : 1;
        f.vx += ((hand.x + (f.ox || 0) * k - f.x) * 13 - f.vx * 4.6) * dt;
        f.vy += ((hand.y + (f.oy || 0) * k - f.y) * 13 - f.vy * 4.6) * dt;
      } else {
        if (clock > f.next) {
          f.next = clock + rnd(1.2, 3);
          f.gx = clamp(f.x + rnd(-130, 130), -w + 24, w - 24);
          f.gy = rnd(-218, -112);
          if (f.moth && f.home !== undefined) {
            const [a, b] = lampAt(f.home);
            f.gx = a;
            f.gy = b;
          }
        }
        if (f.moth) {
          const [a, b] = lampAt(f.home!),
            q = clock * 2.3 + f.p;
          f.gx = a + Math.cos(q) * (26 + 9 * Math.sin(clock * 1.3 + f.p));
          f.gy = b + 4 + Math.sin(q * 1.3) * 22;
        }
        const k = f.moth ? 14 : 1.6,
          dd = f.moth ? 5 : 1.7;
        f.vx += ((f.gx - f.x) * k - f.vx * dd + Math.sin(clock * 3 + f.p) * 26) * dt;
        f.vy += ((f.gy - f.y) * k - f.vy * dd + Math.cos(clock * 3.7 + f.p) * 26) * dt;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.y = Math.min(f.y, land(f.x) - 14);
      const v = Math.hypot(f.vx, f.vy);
      lamps.forEach((l, i) => {
        const [a, b] = lampAt(i),
          d = Math.hypot(a - f.x, b + 11 - f.y);
        if (f === led && !l.taken && !f.moth && d < 36 && v < 330) {
          l.taken = true;
          f.s = 'in';
          f.t = 0;
          f.at = i;
          f.x0 = f.x;
          f.y0 = f.y;
          f.side = Math.sign(f.x - a) || 1;
          led = null;
          note(520, 0, 0.09, 0.03, 700);
        } else if (f === led && d < 29 && l.want && l.b * l.b < 0.02) {
          const nx = (f.x - a) / (d || 1),
            ny = (f.y - b - 11) / (d || 1);
          f.vx = nx * 210;
          f.vy = ny * 210;
          l.bv -= nx * 6;
          note(1500, 0, 0.14, 0.03, 1490);
        }
      });
    } else if (f.s === 'in') {
      // Out of the hand, around the lantern to its open floor, and up into it. The light goes on once it is inside.
      const l = lamps[f.at!],
        k = Math.min(1, f.t / 1.05),
        e = ease(k),
        m = 1 - e,
        [a, b] = lampAt(f.at!),
        z = seatIn(f.at!, f.p),
        was = [f.x, f.y],
        p1 = [a + f.side! * Math.max(30, Math.abs(f.x0! - a)), Math.max(f.y0!, b + 26)],
        p2 = [a, b + 78];
      f.x = m * m * m * f.x0! + 3 * m * m * e * p1[0] + 3 * m * e * e * p2[0] + e * e * e * z[0];
      f.y = m * m * m * f.y0! + 3 * m * m * e * p1[1] + 3 * m * e * e * p2[1] + e * e * e * z[1];
      f.vx = (f.x - was[0]) / dt;
      f.vy = (f.y - was[1]) / dt;
      f.k = 1 - 0.2 * e;
      l.open = k < 0.9 ? 1 : 0;
      if (k === 1) {
        f.s = 'gone';
        l.open = 0;
        l.bug = f.p;
        l.want = 1;
        l.bv += 2.4;
        note(300, 0, 0.05, 0.05, 220);
        note(660, 0.06, 0.35, 0.04, 670);
        burst(z[0], z[1], 8, '#ffe6a0', 0, 20, 0.45);
        win(T, a, b - 22);
      }
    }
  }
  const lost = flies.length;
  flies = flies.filter((f) => f.s !== 'gone' && !(T.hits === 5 && Math.abs(f.x) > w + 60));
  if (flies.length < lost && T.hits < 5) flies.push(newFly(true));
  if (T.hits === 5) {
    for (const f of flies)
      if (f.s === 'free') {
        f.next = Infinity;
        f.gx = Math.sign(f.x || 1) * (w + 160);
        f.gy = -260;
      }
    wish += dt;
    if (wish > 1.6 && moths.length < 4 && wish > 1.6 + moths.length * 0.8)
      moths.push({ ...newFly(true), moth: true, home: [2, 5, 7, 0][moths.length] });
    if (wish > 0.4 && Math.floor(wish / 2.6) !== Math.floor((wish - dt) / 2.6)) love2.push({ t: 0, p: rnd(0, 9) });
  }
  for (const l of lamps) {
    l.door = to(l.door, l.open ? 1 : 0, 11, dt);
    l.on = to(l.on, l.want, 5, dt);
    l.bv += (-150 * l.b - 5 * l.bv) * dt;
    l.b += l.bv * dt;
  }
  for (const q of love2) q.t += dt * 0.42;
  love2 = love2.filter((q) => q.t < 1);
};
const bug = (f: Fly) => {
  if (f.moth) {
    at(f.x, f.y, clamp(f.vx / 500, -0.5, 0.5), 1, () => {
      const k = Math.abs(Math.sin(clock * 21 + f.p)) * 0.7 + 0.3;
      for (const s of [-1, 1]) {
        x.save();
        x.scale(s * k, 1);
        shape('M0-1C6-13 17-12 18-5 17 2 7 4 0 2z', '#d8c3ae');
        shape('M0 1C6 2 12 6 9 11 5 13 1 8 0 3z', '#b99d88');
        ball(11, -6, 2, '#8a6a5a');
        x.restore();
      }
      oval(0, 1, 2.6, 7, '#7a5a4c');
      eye(-1.6, -5, 1.2);
      eye(1.6, -5, 1.2);
    });
    return;
  }
  const k = f.scared ? 1 : 0.72 + 0.28 * Math.sin(clock * 2.6 + f.p),
    q = x.createRadialGradient(f.x, f.y + 3, 0, f.x, f.y + 3, 24);
  q.addColorStop(0, `rgba(255,232,140,${0.65 * k})`);
  q.addColorStop(1, 'rgba(255,220,120,0)');
  ball(f.x, f.y + 3, 24, q);
  at(f.x, f.y, clamp(f.vx / 400, -0.6, 0.6), f.k || 1, () => {
    x.globalAlpha = 0.6;
    const fl = Math.sin(clock * 70 + f.p);
    for (const s of [-1, 1]) at(s * 2, -2, s * (0.9 + fl * 0.35), 1, () => oval(0, -6, 3, 7, '#e8f0f2'));
    x.globalAlpha = 1;
    oval(0, 4, 4.2, 5.4, '#fff0a0');
    oval(0, -2, 3.6, 4, '#4a3030');
    ball(0, -6, 3.6, '#5e3e3a');
    eye(-1.5, -6.4, 1.3, 0, 0, 1, '#fff');
    eye(1.5, -6.4, 1.3, 0, 0, 1, '#fff');
  });
};
const LIT = (i: number) => {
  const d = Math.min(0.75, Math.abs(lampAt(i)[0] - origin[0]) / 640);
  return sk(0.1 + d, 0.7 + d);
};
// Asleep, one of the fireflies that are already in their lanterns glows up twice, the way they do.
// 0 that, 1 the two lean together, 2 a lantern swings, 3 a firefly crosses the grass, 4 a small heart
T.takes = { 1: 3, 3: 4.5, 4: 2.8 };
T.doing = (k) => {
  if (act === 4) {
    const B = bench();
    at(B.x + Math.sin(sp * 6) * 9, B.y - 116 - 54 * sp, 0, 0.24, () => {
      x.globalAlpha = Math.sin(Math.PI * sp) * k;
      shape(HEART, '#ffb3aa');
      x.globalAlpha = 1;
    });
  }
};
T.ember = (k) => {
  if (act === 3 && sp < 1) {
    const way = seed < 0.5 ? -1 : 1,
      a = way * mix(-w, w, sp),
      b = land(a) - 22 - 14 * Math.sin(sp * 13),
      v = Math.sin(Math.PI * sp) * (0.6 + 0.4 * Math.sin(sn * 5)) * k,
      q = x.createRadialGradient(a, b, 0, a, b, 26);
    q.addColorStop(0, `rgba(255,238,150,${0.9 * v})`);
    q.addColorStop(0.2, `rgba(255,220,120,${0.4 * v})`);
    q.addColorStop(1, 'rgba(255,220,120,0)');
    ball(a, b, 26, q);
  }
  const lit = lamps.map((l, j) => (l.bug === null ? -1 : j)).filter((j) => j >= 0),
    i = lit[who(lit.length)],
    beat = Math.min(1, ev(0) * 1.3) * Math.abs(Math.sin((sn / 1.6) * TAU)) ** 0.7 * k;
  if (lamps[i].bug === null || beat < 0.01) return;
  const [a, b] = seatIn(i, lamps[i].bug);
  for (const [r, c, o] of [
    [64, '255,205,130', 0.55],
    [11, '255,244,170', 1],
  ] as const) {
    const q = x.createRadialGradient(a, b + 5, 0, a, b + 5, r);
    q.addColorStop(0, `rgba(${c},${o * beat})`);
    q.addColorStop(1, `rgba(${c},0)`);
    ball(a, b + 5, r, q);
  }
};
T.host = (a, b) => {
  const B = bench();
  return (
    (Math.abs(a - B.x) < 76 && b > B.y - 112 && b < B.y + 8) ||
    lamps.some((l, i) => {
      const [p, q] = lampAt(i);
      return Math.hypot(a - p, b - q - 12) < 34;
    })
  );
};
T.draw = () => {
  terrain(land, '#66373c', '#4a262b');
  const E = ends();
  for (const s of [-1, 1]) {
    const g = land(s * E) + 4;
    box(s * E - 5, -348, 10, 348 + g, 3, '#3a1d22');
    box(s * E - 5, -348, 4, 348 + g, 2, '#5c3238');
    ball(s * E, -351, 7, '#5c3238');
  }
  stroke('#a06a5c', 2.2, () => {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      x.lineTo(mix(-E, E, t), -340 + 82 * Math.sin(Math.PI * t));
    }
  });
  lamps.forEach((l, i) => {
    const [a, b] = lampAt(i),
      on = l.on * LIT(i);
    if (on > 0.02) {
      const fl = on * (0.9 + 0.1 * Math.sin(clock * 3 + i * 2)),
        q = x.createRadialGradient(a, b + 12, 2, a, b + 12, 58);
      q.addColorStop(0, `rgba(255,205,130,${0.5 * fl})`);
      q.addColorStop(1, 'rgba(255,190,110,0)');
      ball(a, b + 12, 58, q);
    }
    at(a, b - 12, turnOf(i), 1, () => {
      x.beginPath();
      x.roundRect(-14, 5, 28, 38, 8);
      x.fillStyle = '#4b2c33';
      x.fill();
      if (on > 0.01) {
        x.globalAlpha = on * 0.5;
        x.fillStyle = '#ffc877';
        x.fill();
        x.globalAlpha = 1;
      }
    });
  });
  lamps.forEach((l, i) => {
    if (l.bug !== null) {
      const [a, b] = seatIn(i, l.bug);
      bug({ x: a, y: b, vx: 0, vy: 0, p: l.bug, k: 0.8 } as Fly);
    }
  });
  for (const f of flies) if (f.s === 'in') bug(f);
  lamps.forEach((l, i) => {
    const [a, b] = lampAt(i);
    at(a, b - 12, turnOf(i), 1, () => {
      stroke('#8a5a50', 2, () => x.roundRect(-14, 5, 28, 38, 8));
      stroke('rgba(255,240,220,.42)', 2.4, () => {
        x.moveTo(-9.5, 14);
        x.lineTo(-9.5, 29);
      });
      stroke('#a06a5c', 2, () => x.arc(0, -2, 4, Math.PI, TAU));
      box(-11, -1, 22, 8, 3, '#a8705f');
      box(-11, -1, 22, 3, 1.5, '#c98f7a');
      at(-13, 42, l.door * 1.9, 1, () => {
        box(-1, -2, 28, 5, 2, '#a8705f');
        box(-1, -2, 28, 2, 1, '#c98f7a');
      });
    });
  });
  // Two on a bench
  const B = bench(),
    near = ease(clamp(pair + 0.8 * ev(1), 0, 1)),
    g = led || (startle > 0 && all()[0]) || null,
    lx = g ? clamp((g.x - B.x) / 120, -1, 1) : 0,
    ly = -0.55;
  shadow(B.x, B.y + 2, 76);
  for (const q of [-56, 50]) box(B.x + q, B.y - 30, 6, 32, 1, '#2f171b');
  box(B.x - 66, B.y - 62, 132, 7, 3, '#7a4a42');
  box(B.x - 66, B.y - 50, 132, 7, 3, '#7a4a42');
  for (const [s, c, d, hair, tall] of [
    [-1, '#8fb5bf', '#6f98a4', '#3a2a28', 4],
    [1, '#e08a7a', '#c26c60', '#8a4a30', 0],
  ] as const) {
    const px = B.x + s * mix(27, 17.5, near),
      lean = -s * 0.17 * near + Math.sin(clock * 1.1 + s) * 0.01;
    at(px, B.y - 32, lean, 1, () => {
      x.beginPath();
      x.roundRect(-16, -40 - tall, 32, 44 + tall, [15, 15, 5, 5]);
      x.fillStyle = c;
      x.fill();
      x.beginPath();
      x.roundRect(s > 0 ? 5 : -16, -40 - tall, 11, 44 + tall, [10, 10, 4, 4]);
      x.fillStyle = d;
      x.fill();
      at(0, -55 - tall, -s * 0.2 * near, 1, () => {
        if (s > 0) oval(3, 5, 17, 21, hair);
        ball(0, 0, 14.5, '#f0c8a8');
        if (s > 0) shape('M-15-1C-16-16-4-19 4-17 16-15 17-4 15 5 10-3 4-9-3-9-8-8-12-6-15-1z', hair);
        else shape('M-15 0C-18-14-8-19 2-18 13-17 17-9 14-1 9-8 2-10-5-9-10-8-13-5-15 0z', hair);
        const o = startle > 0.2 ? 1.25 : 1,
          sh = near > 0.95 && !g ? -1 : 1;
        eye(-5 + lx * 3, 1 + ly * 2, 1.9 * o, lx, ly, sh);
        eye(5 + lx * 3, 1 + ly * 2, 1.9 * o, lx, ly, sh);
        if (startle > 0.2) oval(lx * 3, 7.5, 2, 2.8, '#7a3a32');
        else
          stroke('#7a3a32', 1.6, () => {
            x.moveTo(-3 + lx * 3, 6);
            x.quadraticCurveTo(lx * 3, 9 + near, 3 + lx * 3, 6);
          });
        x.globalAlpha = 0.25 + near * 0.3;
        oval(-9 + lx * 2, 5, 3, 2, '#f08a7a');
        oval(9 + lx * 2, 5, 3, 2, '#f08a7a');
        x.globalAlpha = 1;
      });
    });
  }
  box(B.x - 68, B.y - 36, 136, 8, 3, '#94584c');
  box(B.x - 68, B.y - 30, 136, 3, 1, '#6a3c36');
  for (const s of [-1, 1])
    for (const q of [-7, 5]) {
      const px = B.x + s * mix(27, 17.5, near) + q;
      box(px - 3.5, B.y - 34, 8, 27, 3, s < 0 ? '#4a4258' : '#6a4a5e');
      box(px - 5, B.y - 9, 12, 6, 3, '#2f1a20');
    }
  for (const q of love2)
    at(B.x + Math.sin(q.t * 5 + q.p) * 11, B.y - 118 - 74 * q.t, 0, 0.2 + 0.13 * Math.sin(Math.PI * q.t), () => {
      x.globalAlpha = Math.sin(Math.PI * q.t);
      shape(HEART, '#ff9d92');
      x.globalAlpha = 1;
    });
  [...flies, ...moths].forEach((f, i) => {
    if (f.s !== 'in') {
      const d = 0.35 + (i % 6) * 0.12,
        e = sk(d, d + 0.75);
      if (e > 0) at(Math.sin(e * 7) * 14 * (1 - e), (land(f.x) - 4 - f.y) * (1 - e), 0, 1, () => bug(f));
    }
  });
  drawBits();
};
T.sways = () => true;
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  flies: all().map((f) => [f.x, f.y, f.s, f === led]),
  led: !!led,
  dark: lamps.map((l, i) => (l.taken ? null : lampAt(i))).filter(Boolean),
  lit: lamps.filter((l) => l.want).length,
  moths: moths.length,
});
export default T;
