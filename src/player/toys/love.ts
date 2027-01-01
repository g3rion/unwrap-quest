// For someone you love: a bow, and hearts that drift
import {
  type Toy,
  HEART,
  paths,
  w,
  h,
  x,
  clock,
  hand,
  act,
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
  cursor,
  ev,
  wg,
  sk,
  over,
  bump,
  rise,
  to,
  shadow,
  terrain,
  eye,
  stroke,
  holdable,
  win,
  ARM,
} from './engine.ts';

type Heart = {
  // On its way to the tree
  t?: number;
  spot?: number;
  sx?: number;
  sy?: number;
  ar?: number;
  id: number;
  i: number;
  x0: number;
  y0: number;
  p: number;
  v: number;
  grow: number;
  s: string;
  c: string;
  x: number;
  y: number;
  lx: number;
  ly: number;
  awe: number;
  blush: number;
  wob: number;
  wv: number;
};
type Arrow = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  s: string;
  t: number;
  cup: boolean;
  spin?: number;
};
type Tree = Heart & { k: number; t: number };
const T = { hits: 0, pull: true } as Toy;
const INK = ['#f2708f', '#ff9db0', '#d9557c'];
let hearts: Heart[],
  arrows: Arrow[],
  trees: Tree[],
  ang: number,
  draw: number,
  twang: number,
  tv: number,
  nock: number,
  serial: number;
const land = (a: number) => -72 - 9 * Math.cos(a / 140) - 3 * Math.sin(a / 60);
const rest = () => ({ x: -Math.min(w * 0.6, 280), y: -168 });
const spots = () => {
  const l = -w * 0.18,
    r = w - 34;
  return [0.52, 0.98, 0.04, 0.76, 0.28].map((t, i) => ({
    x: mix(l, r, t),
    s: [0.95, 0.8, 0.85, 1.05, 1][i] * clamp(w / 290, 0.7, 1),
  }));
};
const fresh = (i: number) => ({
  id: serial++,
  i,
  x0: mix(w * 0.02, w * 0.78, (i + 0.5) / 3),
  y0: -Math.min(h - 230, [340, 250, 390][i]),
  p: rnd(0, 9),
  v: rnd(0.35, 0.6),
  grow: 0,
  s: 'drift',
  c: INK[i],
  x: 0,
  y: 0,
  lx: -1,
  ly: 0,
  awe: 0,
  blush: 0,
  wob: 0,
  wv: 0,
});
T.reset = () => {
  T.hits = 0;
  serial = 0;
  hearts = [0, 1, 2].map(fresh);
  for (const q of hearts) {
    q.grow = 1;
    place(q);
  }
  arrows = [];
  trees = [];
  ang = -0.35;
  draw = 0;
  twang = 0;
  tv = 0;
  nock = 1;
};
const place = (q: Heart | Tree) => {
  q!.x = q!.x0 + Math.sin(clock * q!.v + q!.p) * Math.min(56, w * 0.17);
  q!.y = q!.y0 + Math.sin(clock * q!.v * 1.7 + q!.p * 2) * 24;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  trees = spots()
    .slice(0, n)
    .map((s, i) => ({ ...fresh(i % 3), grow: 1, s: 'tree', ar: 0, x: s.x, y: land(s.x) - 92 * s.s, k: s.s, t: 9 }));
};
T.resized = () => {
  arrows = [];
  for (const q of hearts) {
    q.x0 = mix(w * 0.02, w * 0.78, (q.i + 0.5) / 3);
    q.y0 = -Math.min(h - 230, [340, 250, 390][q.i]);
  }
};
holdable(T, rest, () => nock > 0.7, 54);
T.thrown = () => {
  cursor('default');
  const r = rest(),
    dx = r.x - hand.x,
    dy = r.y - hand.y,
    d = Math.hypot(dx, dy);
  if (d < 20) return;
  const v = 260 + 980 * Math.min(1, d / ARM);
  arrows.push({
    x: r.x,
    y: r.y,
    vx: (dx / d) * v,
    vy: (dy / d) * v,
    a: Math.atan2(dy, dx),
    s: 'fly',
    t: 0,
    cup: T.hits === 5,
  });
  if (arrows.length > 7) arrows.shift();
  nock = 0;
  tv = -d * 14;
  noise(2600, 0.12, 0.06);
  note(190, 0, 0.16, 0.06, 120);
};
T.step = (dt) => {
  const r = rest();
  nock = Math.min(1, nock + dt * 2.4);
  tv += (-900 * twang - 16 * tv) * dt;
  twang += tv * dt;
  if (hand.on) {
    const dx = r.x - hand.x,
      dy = r.y - hand.y;
    draw = Math.hypot(dx, dy);
    if (draw > 12) {
      const d = Math.atan2(dy, dx) - ang;
      ang += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 26);
    }
  } else {
    draw = 0;
    ang = to(ang, -0.35, 2, dt);
  }
  let nearest = null;
  for (const q of arrows) {
    q.t += dt;
    if (q.s === 'fly') {
      q.vy += 520 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.cup && q.spin) q.a += q.spin * dt;
      else q.a = Math.atan2(q.vy, q.vx);
      nearest = q;
      if (q.y > land(q.x) - 2) {
        q.s = 'stuck';
        q.t = 0;
        if (q.cup) q.a = 0.1;
        noise(600, 0.07, 0.06);
      }
      if (Math.abs(q.x) > w + 90) q.s = 'gone';
    } else if (q.s === 'stuck' && q.t > 4) q.s = 'gone';
  }
  for (const q of hearts) {
    q.grow = Math.min(1, q.grow + dt * 1.6);
    q.wv += (-190 * q.wob - 7 * q.wv) * dt;
    q.wob += q.wv * dt;
    q.blush = Math.max(0, q.blush - dt * 0.8);
    const g = nearest || { x: r.x, y: r.y },
      d = Math.hypot(g.x - q.x, g.y - q.y) || 1;
    q.lx = to(q.lx, (g.x - q.x) / d, 9, dt);
    q.ly = to(q.ly, (g.y - q.y) / d, 9, dt);
    if (q.s === 'drift') {
      place(q);
      let close = 0;
      for (const k of arrows)
        if (k.s === 'fly') {
          const tx = k.x + Math.cos(k.a) * 26,
            ty = k.y + Math.sin(k.a) * 26,
            m = Math.hypot(tx - q.x, ty - q.y);
          if (m < 75) close = 1;
          if (m < 30 && !k.spin && q.grow > 0.8) {
            if (T.hits < 5) {
              k.s = 'gone';
              Object.assign(q, { s: 'sink', t: 0, sx: q.x, sy: q.y, ar: k.a, spot: T.hits, blush: 9 });
              q.wv = 5;
              win(T, q.x, q.y - 30);
              burst(q.x, q.y, 9, '#ffc2d0', 0, 0, 0.7);
              note(700, 0, 0.12, 0.05, 900);
            } else {
              k.vx *= -0.35;
              k.vy = -170;
              k.spin = -9;
              q.wv = Math.sign(k.vx || -1) * -6;
              q.blush = 1.2;
              note(420, 0, 0.09, 0.06, 700);
              note(840, 0.1, 0.07, 0.03, 980);
              note(840, 0.2, 0.07, 0.03, 980);
            }
          }
        }
      q.awe = to(q.awe, close, close ? 16 : 2.2, dt);
    } else if (q.s === 'sink') {
      q.t! += dt / 2.6;
      const s = spots()[q.spot!],
        k = Math.min(1, q.t!),
        gx = s.x,
        gy = land(s.x) - 92 * s.s;
      q.x = mix(q.sx!, gx, ease(k)) + Math.sin(k * 9) * 16 * (1 - k);
      q.y = mix(q.sy!, gy, k * k * 0.4 + k * 0.6);
      if (k === 1) {
        q.s = 'tree';
        trees.push({ ...q, x: gx, y: gy, k: s.s, t: 0 });
        for (let i = 0; i < 3; i++) note([523, 659, 784][i], i * 0.08, 0.2, 0.03);
      }
    }
  }
  for (const q of hearts.filter((q) => q.s === 'tree'))
    ((hearts[hearts.indexOf(q)] = fresh(q.i)), place(hearts.at(-1)!));
  for (const q of hearts) if (q.s === 'drift' && !q.grow) place(q);
  for (const t of trees) t.t += dt;
};
const face = (q: Heart, k = 1) => {
  const o = q.blush > 0.2 ? -1 : 0.42 + q.awe * 0.58;
  for (const s of [-1, 1]) {
    eye(s * 10 + q.lx * 3, -6 + q.ly * 2, 3 + q.awe * 1.4, q.lx, q.ly, o, '#4a1226');
    if (q.blush > 0) {
      x.globalAlpha = Math.min(0.6, q.blush);
      oval(s * 16, 1, 4.5, 3, '#ffd9e0');
      x.globalAlpha = 1;
    }
  }
  if (q.awe > 0.5 && o > 0) oval(q.lx * 2, 5, 2.6, 3.4, '#4a1226');
  else
    stroke('#4a1226', 2, () => {
      x.moveTo(-4 + q.lx * 2, 3);
      x.quadraticCurveTo(q.lx * 2, 7, 4 + q.lx * 2, 3);
    });
};
const heart = (q: Tree | Heart, k: number) => {
  x.scale(k, k);
  shape(HEART, q.c);
  x.save();
  x.clip(paths[HEART]);
  shape('M8-50C60-40 50 20-10 40L70 50 70-50z', 'rgba(90,10,50,.18)');
  x.restore();
  oval(-17, -30, 8, 5, 'rgba(255,255,255,.35)', -0.6);
};
const arrow = (cup?: boolean, len = 52) => {
  stroke('#e8cfa6', 3.4, () => {
    x.moveTo(-len / 2, 0);
    x.lineTo(len / 2, 0);
  });
  shape('M-28 0L-36-7H-24L-16 0-24 7H-36z', '#ff9db0');
  if (cup) {
    oval(27, 0, 4, 8, '#d9557c');
    oval(29, 0, 2.4, 9.5, '#f2708f');
  } else shape('M34 0L22-7V7z', '#ffd9a8');
};
// 0 it beats, 1 rocks, 2 lets out a tiny heart, 3 floats up for a moment, 4 glows
T.takes = { 2: 2.8, 3: 2.6 };
T.doing = (k) => {
  const q = hearts[0];
  if (act === 2)
    at(q.x + Math.sin(sp * 7) * 9 + 14, q.y + low(q) - 26 - 62 * sp, 0, 0.2, () => {
      x.globalAlpha = Math.sin(Math.PI * sp) * k;
      shape(HEART, '#ffc2cf');
      x.globalAlpha = 1;
    });
};
T.ember = (k) => {
  const v = ev(4) * k,
    q = hearts[0];
  if (v < 0.01) return;
  const b = q.y + low(q),
    g = x.createRadialGradient(q.x, b, 4, q.x, b, 62);
  g.addColorStop(0, `rgba(255,130,160,${0.6 * v})`);
  g.addColorStop(1, 'rgba(255,130,160,0)');
  ball(q.x, b, 62, g);
};
T.dream = true; // the hearts drift with the clock, also asleep
// Asleep, one heart lies low over the hill. It floats up when it wakes.
const low = (q: Heart) => (land(q.x) - 74 - q.y) * (1 - sk(0.1, 1.3)) - 16 * ev(3);
T.host = (a, b) =>
  hearts.some((q, i) => i === 0 && Math.hypot(a - q.x, b - q.y - low(q)) < 48) ||
  trees.some((q) => Math.hypot(a - q.x, b - q.y) < 46);
T.busy = () => arrows.some((q) => q.s === 'fly') || hearts.some((q) => q.s === 'sink');
T.draw = () => {
  terrain(land, '#6d3247', '#522438');
  for (const t of trees) {
    const k = Math.min(1, t.t / 0.8),
      g = land(t.x) + 5,
      top = t.y + 20;
    stroke('#3b1828', 9 * t.k, () => {
      x.moveTo(t.x, g);
      x.lineTo(t.x, mix(g, top, ease(k)));
    });
    shadow(t.x, g, 34 * ease(k));
    at(t.x, t.y, Math.sin(clock * 0.8 + t.id) * 0.03, 1, () => {
      x.save();
      heart(t, mix(0.72, 1.02 * t.k, ease(k)));
      x.restore();
      at(0, 0, 0, 0.9, () => face({ ...t, blush: 1, awe: 0, lx: 0, ly: 0 }));
    });
    if (k < 1) at(t.x, t.y, t.ar!, 1 - k, () => arrow());
  }
  const r = rest(),
    g = land(r.x);
  rise(r.x, g + 4, 0.5, 1.2, () => {
    shadow(r.x, g + 4, 34);
    stroke('#7d4a3a', 8, () => {
      x.moveTo(r.x, g + 4);
      x.lineTo(r.x, r.y + 14);
    });
    stroke('#7d4a3a', 7, () => {
      x.moveTo(r.x - 24, g + 6);
      x.lineTo(r.x, g - 24);
      x.lineTo(r.x + 24, g + 6);
    });
  });
  for (const q of arrows)
    if (q.s !== 'gone') {
      x.globalAlpha = q.s === 'stuck' ? clamp(4 - q.t, 0, 1) : 1;
      at(q.x, q.y, q.a, 1, () => arrow(q.cup));
      x.globalAlpha = 1;
    }
  const pullBy = Math.min(ARM, draw) * 0.62 + twang * 0.4,
    bend = pullBy * 0.12;
  rise(r.x, g + 4, 0.5, 1.2, () =>
    at(r.x, r.y, mix(-1.5, ang, sk(0.7, 1.7)), 1, () => {
      stroke('#fbe6d8', 1.8, () => {
        x.moveTo(-8 - bend, -62 + bend);
        x.lineTo(-10 - pullBy, 0);
        x.lineTo(-8 - bend, 62 - bend);
      });
      stroke('#c9824f', 8, () => {
        x.moveTo(-8 - bend, -62 + bend);
        x.quadraticCurveTo(4, -48, 14, -20);
        x.quadraticCurveTo(20, 0, 14, 20);
        x.quadraticCurveTo(4, 48, -8 - bend, 62 - bend);
      });
      stroke('#e8ab74', 3, () => {
        x.moveTo(1, -50);
        x.quadraticCurveTo(9, -38, 12, -20);
      });
      box(9, -13, 10, 26, 4, '#f2708f');
      if (nock > 0) {
        x.globalAlpha = ease(nock);
        at(17 - pullBy, 0, 0, 1, () => arrow(T.hits === 5));
        x.globalAlpha = 1;
      }
    }),
  );
  const beat = 1 + 0.14 * ev(0) * Math.abs(Math.sin(sn * 6)) + 0.3 * bump(0, 0.45);
  hearts.forEach((q, i) => {
    const show1 = () =>
      at(
        q.x,
        q.y + (i ? 0 : low(q)),
        q.wob + Math.sin(clock * 1.1 + q.p) * 0.08 + (i ? 0 : wg(1) * 0.3),
        i ? 1 : beat,
        () => {
          if (q.s === 'sink') at(0, 0, q.ar!, 1, () => arrow(false));
          x.save();
          heart(q, 0.72 * ease(q.grow));
          x.restore();
          if (q.grow > 0.6) at(0, 0, 0, 0.9, () => face(q));
          if (q.s === 'sink')
            at(0, 0, q.ar!, 1, () => {
              x.beginPath();
              x.rect(14, -20, 50, 40);
              x.clip();
              arrow(false);
            });
        },
      );
    if (i) rise(q.x, land(q.x), 0.2 + i * 0.2, 1.2 + i * 0.2, show1);
    else show1();
  });
  drawBits();
};
T.sways = () => true;
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  rest: rest(),
  hearts: hearts.map((q) => [q.x, q.y, q.s, q.grow]),
  trees: trees.length,
  arrows: arrows.length,
});
export default T;
