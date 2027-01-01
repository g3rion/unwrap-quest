// A pond, seen from above. It mirrors the sky, and in the cold months it freezes over and penguins come to skate.
import { stage, burst, prize, ring, shed, firework, layer, near, faint } from './stage.ts';
import {
  TAU,
  rnd,
  mix,
  one,
  clamp,
  blend,
  alpha,
  disc,
  box,
  shape,
  gift,
  heart,
  pumpkin,
  egg,
  piece,
  COLOURS,
} from './paint.ts';
import type { Point } from './paint.ts';
import { dark, halo, lit, pale, dim, time } from './light.ts';
import { air } from './air.ts';
import type { Layer } from './stage.ts';
import type { Season, Hour } from './season.ts';
// What the pointer is over
type Hit = {
  lamp?: Lamp;
  pile?: boolean;
  crown?: Crown;
  skater?: Skater;
  frog?: Frog;
  duck?: boolean;
  pad?: Pad;
  float?: Float;
  dragon?: Dragon;
  koi?: Koi;
};
type Koi = {
  x: number;
  y: number;
  a: number;
  s: number;
  v: number;
  c: string[];
  p: number;
  dash: number;
  turn: number;
  spots: number[][];
};
type Pad = {
  x: number;
  y: number;
  hx: number;
  hy: number;
  r: number;
  a: number;
  vx: number;
  vy: number;
  bloom: number;
  open: number;
  p: number;
  dip: number;
};
type Frog = {
  on: Pad;
  from: { x: number; y: number } | null;
  t: number;
  a: number;
  p: number;
  wait: number;
};
type Float = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  i: number;
  c: string;
  s: number;
  p: number;
  lit: number;
};
type Ducks = {
  x: number;
  y: number;
  a: number;
  path: { x: number; y: number; a: number }[];
  n: number;
  hot: number;
  quack: number;
};
type Ring = {
  x: number;
  y: number;
  r: number;
  o: number;
  t: number;
};
type Crumb = {
  x: number;
  y: number;
  t: number;
  eaten?: boolean;
};
type Crack = {
  lines: number[][][];
  t: number;
};
type Skater = {
  x: number;
  y: number;
  a: number;
  spin: number;
  jump: number;
  p: number;
  c: string;
  sled: boolean;
  trail: Point[];
  hot: number;
  aim: Point;
};
type Crown = {
  x: number;
  y: number;
  r: number;
  shake: number;
  p: number;
  tufts: number[][];
  bare?: boolean;
};
type Lamp = {
  x: number;
  y: number;
  on: boolean;
  l: number;
  hot: number;
};
type Cloud = {
  x: number;
  y: number;
  s: number;
  v: number;
};
type Dragon = {
  x: number;
  y: number;
  a: number;
  aim: Point | null;
  p: number;
  wait: number;
};
type Box2 = {
  x: number;
  y: number;
  h: number;
};
let u: number,
  back: Layer,
  over: Layer,
  jetty: Layer,
  mirror: Layer,
  koi: Koi[],
  pads: Pad[],
  frogs: Frog[],
  floats: Float[],
  ducks: Ducks | null,
  rings: Ring[],
  crumbs: Crumb[],
  cracks: Crack[],
  skaters: Skater[],
  crowns: Crown[],
  lamps: Lamp[],
  clouds: Cloud[],
  dragon: Dragon[],
  box2: Box2;
const WATER: Record<Hour, string[]> = {
  night: ['#0c1c3c', '#132c52'],
  dawn: ['#456690', '#a07f92'],
  day: ['#1f7f95', '#2f9fae'],
  dusk: ['#3a2f62', '#8f4f68'],
};
type Year = {
  koi: string[];
  ice?: boolean;
  pad?: string;
  flower?: string[];
  float?: string;
  swans?: boolean;
  ducks?: boolean;
};
const POND: Record<Season, Year> = {
  winter: { ice: true, koi: ['#ff9a5a', '#ffffff'] },
  christmas: { ice: true, koi: ['#d9534a', '#f4ead6'] },
  newyear: { ice: true, koi: ['#f2c14e', '#8f7fe0'] },
  valentine: {
    pad: '#4f9a6a',
    flower: ['#ff7f9c', '#ffd0da'],
    koi: ['#ff8fae', '#ffffff'],
    float: 'heart',
    swans: true,
  },
  spring: { pad: '#5faa58', flower: ['#f7a8c0', '#ffffff'], koi: ['#ff9a5a', '#ffffff'], float: 'petal', ducks: true },
  easter: { pad: '#6fb45f', flower: ['#f7d774', '#fffbe8'], koi: ['#f7a8b8', '#fff3cf'], float: 'egg', ducks: true },
  summer: { pad: '#3f9a52', flower: ['#f0608f', '#ffd0e0'], koi: ['#ff7a3c', '#ffffff'], float: 'boat', ducks: true },
  autumn: { pad: '#8f8a3f', flower: ['#e8953a', '#ffe0a0'], koi: ['#d9602e', '#f0d3a0'], float: 'leaf', ducks: true },
  halloween: { pad: '#4a6a4a', flower: ['#8b5fd0', '#d9c0ff'], koi: ['#f08a2c', '#2a2038'], float: 'pumpkin' },
};
const pond = () => POND[stage.season];
// The shore at the bottom: it climbs at both ends.
const shore = (t: number) =>
  stage.H *
  (0.952 -
    0.15 * Math.max(0, 1 - t / 0.17) ** 1.6 -
    0.12 * Math.max(0, (t - 0.83) / 0.17) ** 1.6 +
    0.008 * Math.sin(t * 19) +
    0.005 * Math.sin(t * 47));

function paint() {
  const { W, H, look: l } = stage,
    ice = pond().ice,
    w = WATER[stage.time];
  back = layer(W, H, (x) => {
    const g = x.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, Math.hypot(W, H) * 0.6);
    g.addColorStop(0, w[1]);
    g.addColorStop(1, w[0]);
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    // Stones on the bottom
    for (let i = 0; i < 70; i++) {
      x.fillStyle = alpha(blend(w[0], i % 2 ? '#0a1430' : '#ffffff', 0.2), 0.28);
      x.beginPath();
      x.ellipse(rnd(0, W), rnd(0, H), rnd(6, 34) * u, rnd(5, 20) * u, rnd(0, 3), 0, TAU);
      x.fill();
    }
  });
  // The sky in the water, or on the ice
  const t = time();
  mirror = layer(W, H, (x) => {
    for (let i = 0; i < 130 * t.stars; i++) {
      x.fillStyle = `rgba(255,255,255,${rnd(0.2, 0.75)})`;
      disc(x, rnd(0, W), rnd(0, H), rnd(0.6, 1.8));
    }
    if (!ice) return;
    x.fillStyle = alpha(blend('#cfe6f7', w[1], 0.25 + t.dark * 0.6), 0.62);
    x.fillRect(0, 0, W, H);
    x.lineCap = 'round';
    // Marks of the skates
    for (let i = 0; i < 46; i++) {
      x.strokeStyle = `rgba(255,255,255,${rnd(0.1, 0.32)})`;
      x.lineWidth = rnd(0.8, 2.2);
      x.beginPath();
      x.arc(rnd(-0.1, 1.1) * W, rnd(-0.1, 1) * H, rnd(60, 320) * u, rnd(0, TAU), rnd(0, TAU));
      x.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const a = rnd(0, W),
        b = rnd(0, H),
        r = rnd(60, 190) * u,
        g = x.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, 'rgba(255,255,255,.22)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(a - r, b - r, r * 2, r * 2);
    }
  });
  over = layer(W, H, (x) => {
    const edge = (off: number) => {
      x.beginPath();
      x.moveTo(0, H);
      for (let i = 0; i <= 80; i++) x.lineTo((i / 80) * W, shore(i / 80) + off);
      x.lineTo(W, H);
      x.closePath();
    };
    x.fillStyle = '#00000030';
    edge(-9 * u);
    x.fill();
    const g = x.createLinearGradient(0, H * 0.78, 0, H);
    g.addColorStop(0, l.white ? pale('#ffffff') : lit(l.hill));
    g.addColorStop(1, l.white ? pale('#c9d8ee') : lit(blend(l.hill, '#1a2a1a', 0.35)));
    x.fillStyle = g;
    edge(0);
    x.fill();
    for (let i = 0; i < W / 9; i++) {
      const a = Math.random(),
        b = shore(a) + rnd(12, 90) * u;
      if (l.white) {
        x.fillStyle = pale('#b9cbe6');
        disc(x, a * W, b, rnd(0.6, 2));
        continue;
      }
      x.strokeStyle = lit(blend(l.hill, i % 2 ? '#ffffff' : '#10301a', 0.24));
      x.lineWidth = 1.7 * u;
      x.beginPath();
      x.moveTo(a * W, b);
      x.lineTo(a * W + rnd(-4, 4) * u, b - rnd(6, 13) * u);
      x.stroke();
    }
    for (let a = -0.01; a < 1.02; a += (rnd(30, 52) * u) / W) {
      const r = rnd(12, 24) * u,
        b = shore(a) + rnd(-3, 5) * u;
      x.save();
      x.translate(a * W, b);
      x.rotate(rnd(-0.2, 0.2));
      x.fillStyle = lit('#5f6478');
      x.beginPath();
      x.ellipse(0, 3 * u, r, r * 0.66, 0, 0, TAU);
      x.fill();
      x.fillStyle = lit(one(['#8f95a8', '#9fa3b0', '#7f8598']));
      x.beginPath();
      x.ellipse(0, 0, r, r * 0.62, 0, 0, TAU);
      x.fill();
      x.fillStyle = l.white ? pale('#ffffff') : lit('#b4b8c6');
      x.beginPath();
      x.ellipse(-r * 0.1, -r * 0.2, r * (l.white ? 0.86 : 0.5), r * (l.white ? 0.4 : 0.2), 0, 0, TAU);
      x.fill();
      x.restore();
    }
  });
  jetty = layer(W, H, (x) => {
    const j = box2;
    for (const d of [0, 1]) {
      x.fillStyle = d ? lit('#a87a50') : '#00000040';
      x.fillRect(j.x, j.y + (d ? 0 : 11 * u), W - j.x, j.h);
    }
    for (let a = j.x; a < W; a += 21 * u) {
      x.fillStyle = lit(blend('#b88a5c', '#6a4428', Math.random() * 0.4));
      x.fillRect(a, j.y - 3 * u, 18.5 * u, j.h + 6 * u);
      x.fillStyle = lit('#5a3a26');
      disc(x, a + 9 * u, j.y + 5 * u, 1.6 * u);
      disc(x, a + 9 * u, j.y + j.h - 5 * u, 1.6 * u);
      if (l.white) box(x, pale('#ffffff'), a, j.y - 3 * u, 18.5 * u, rnd(5, 12) * u, 3 * u);
    }
    for (const [a, b] of [
      [j.x + 4 * u, j.y - 5 * u],
      [j.x + 4 * u, j.y + j.h + 5 * u],
    ]) {
      x.fillStyle = lit('#5a3a26');
      disc(x, a, b, 10 * u);
      x.fillStyle = l.white ? pale('#ffffff') : lit('#8a5f40');
      disc(x, a, b - 2 * u, 8 * u);
    }
  });
}
const ripple = (x: number, y: number, r = 90, o = 0.5) => rings.length < 40 && rings.push({ x, y, r: r * u, o, t: 0 });
const newKoi = () => ({
  x: rnd(0, stage.W),
  y: rnd(0.05, 0.9) * stage.H,
  a: rnd(0, TAU),
  s: rnd(0.8, 1.35),
  v: rnd(20, 38),
  c: Math.random() < 0.5 ? pond().koi : [...pond().koi].reverse(),
  p: rnd(0, 9),
  dash: 0,
  turn: 0,
  spots: Array.from({ length: 3 }, () => [rnd(-13, 9), rnd(-4, 4), rnd(3, 6)]),
});
// Turns towards a point, a little at a time
const steer = (o: { x: number; y: number; a: number }, tx: number, ty: number, k: number) => {
  let d = Math.atan2(ty - o!.y, tx - o!.x) - o!.a;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  o!.a += clamp(d, -k, k);
};

export const water = {
  ...({} as { aim: Point; last?: number; push?: number; open?: number; warm?: number }), // what it remembers between two pictures
  bright: true,
  start() {
    const { phone, season } = stage;
    this.size();
    const { W, H } = stage,
      p = pond();
    rings = [];
    crumbs = [];
    cracks = [];
    koi = Array.from({ length: phone ? 6 : 13 }, newKoi);
    const spots = phone
      ? [[0.14, 0.76], [0.42, 0.79], [0.7, 0.75], [0.27, 0.87], [0.08, 0.05], [0.6, 0.88]]
      : [[0.05, 0.42], [0.14, 0.33], [0.2, 0.5], [0.07, 0.62], [0.16, 0.7], [0.33, 0.83], [0.44, 0.88], [0.62, 0.84], [0.72, 0.8], [0.8, 0.3], [0.9, 0.36], [0.83, 0.47], [0.77, 0.13], [0.28, 0.11]]; // prettier-ignore
    pads = p.ice
      ? []
      : spots.map(([a, b], i) => ({
          x: a * W,
          y: b * H,
          hx: a * W,
          hy: b * H,
          r: (30 + ((i * 17) % 23)) * u,
          a: rnd(0, TAU),
          vx: 0,
          vy: 0,
          bloom: i % 3 === 1 ? 1 : 0,
          open: i % 3 === 1 ? 1 : 0,
          p: rnd(0, 9),
          dip: 0,
        }));
    frogs = p.ice
      ? []
      : (phone ? [0, 2] : [2, 5, 8, 11]).map((i, k) => ({
          on: pads[i],
          from: null,
          t: 1,
          a: rnd(0, TAU),
          p: k * 2,
          wait: rnd(3, 9),
        }));
    const kind = p.float;
    floats = !kind
      ? []
      : Array.from(
          { length: { petal: 34, leaf: 26, heart: 20, egg: 10, boat: 6, pumpkin: 8 }[kind]! * (phone ? 0.5 : 1) },
          (_, i) => ({
            x: rnd(0, W),
            y: rnd(0, 0.9) * H,
            vx: 0,
            vy: 0,
            a: rnd(0, TAU),
            i,
            c: kind === 'egg' || kind === 'boat' ? stage.look.gifts[i % 5] : one(COLOURS[kind] || ['#fff']),
            s: rnd(0.8, 1.25),
            p: rnd(0, 9),
            lit: 1,
          }),
        );
    ducks =
      p.ducks || p.swans ? { x: W * 0.12, y: H * 0.86, a: 0, path: [], n: p.swans ? 1 : 4, hot: 0, quack: 0 } : null;
    if (ducks) this.aim = [W * 0.7, H * 0.8];
    skaters = p.ice
      ? Array.from({ length: phone ? 2 : 5 }, (_, i) => ({
          x: rnd(0.05, 0.95) * W,
          y: rnd(phone ? 0.74 : 0.55, 0.86) * H,
          a: rnd(0, TAU),
          spin: 0,
          jump: 0,
          p: rnd(0, 9),
          c: stage.look.gifts[i % 5],
          sled: i % 3 === 1,
          trail: [],
          hot: 0,
          aim: [rnd(0, W), rnd(0.2, 0.86) * H],
        }))
      : [];
    dragon =
      season === 'summer'
        ? Array.from({ length: phone ? 2 : 4 }, (_, i) => ({
            x: rnd(0, W),
            y: rnd(0, H),
            a: 0,
            aim: null,
            p: i,
            wait: 0,
          }))
        : [];
    clouds = Array.from({ length: 5 }, (_, i) => ({
      x: rnd(0, W),
      y: (0.1 + 0.19 * i) * H,
      s: rnd(0.8, 1.6),
      v: rnd(5, 11),
    }));
    air.start(p.ice ? 0.6 : 0.35);
  },
  size() {
    const { W, H, phone } = stage;
    u = phone ? clamp(W / 560, 0.6, 0.9) : clamp(Math.min(W / 1440, H / 860), 0.62, 1.7);
    box2 = { x: W * (phone ? 0.78 : 0.855), y: H * (phone ? 0.8 : 0.62), h: 66 * u };
    crowns = (
      phone
        ? [
            [0, 0, 80],
            [1, 0.7, 60],
          ]
        : [
            [0.015, 0.02, 175],
            [0.125, -0.03, 105],
            [1.0, 0.13, 120],
            [0.99, 0.985, 70],
          ]
    ).map(([a, b, r], i) => ({
      x: a * W,
      y: b * H,
      r: r * u,
      shake: 0,
      p: i,
      tufts: Array.from({ length: 17 }, (_, k) => [k ? rnd(0.35, 0.92) : 0, k * 2.4 + rnd(-0.3, 0.3), rnd(0.26, 0.42)]),
    }));
    const old = lamps;
    lamps = (
      phone
        ? [[0.84, 0.8]]
        : [
            [0.873, 0.62],
            [0.045, 0.9],
            [0.965, 0.89],
          ]
    ).map(([a, b], i) => ({ x: a * W, y: b * H, on: old?.[i] ? old[i].on : dark(), l: +dark(), hot: 0 }));
    paint();
  },
  turned() {
    paint();
    for (const l of lamps) l.on = dark();
  },
  hit(): Hit | null | undefined {
    const l = lamps.find((q) => near(q.x, q.y - 26 * u, 32 * u));
    if (l) return { lamp: l };
    const g = this.pile();
    if (near(g.x, g.y - 10 * u, 34 * u)) return { pile: true };
    const c = crowns.find((q) => near(q.x, q.y, q.r * 0.95));
    if (c) return { crown: c };
    const s = skaters.find((q) => near(q.x, q.y - 20 * u, 34 * u));
    if (s) return { skater: s };
    const f = frogs.find((q) => near(...this.frogAt(q), 24 * u));
    if (f) return { frog: f };
    if (ducks && near(ducks.x, ducks.y, 34 * u)) return { duck: true };
    const p = pads.find((q) => near(q.x, q.y, q.r));
    if (p) return { pad: p };
    const o = floats.find(
      (q) => q.s && near(q.x, q.y, (pond().float === 'petal' || pond().float === 'leaf' ? 12 : 22) * u),
    );
    if (o) return { float: o };
    const d = dragon.find((q) => near(q.x, q.y, 24));
    if (d) return { dragon: d };
    const k = koi.find((q) => near(q.x, q.y, 26 * u * q.s));
    if (k) return { koi: k };
    return null;
  },
  pile: () => ({ x: stage.W * (stage.phone ? 0.95 : 0.955), y: box2.y + 34 * u }),
  frogAt(f: Frog): Point {
    const { on, from, t } = f;
    if (!from) return [on.x, on.y];
    return [mix(from.x, on.x, t), mix(from.y, on.y, t) - Math.sin(t * Math.PI) * 60 * u];
  },
  leap(f: Frog) {
    const free = pads.filter((p) => !frogs.some((q) => q.on === p)),
      by = free
        .sort((a, b) => Math.hypot(a.x - f.on.x, a.y - f.on.y) - Math.hypot(b.x - f.on.x, b.y - f.on.y))
        .slice(0, 4);
    if (!by.length || f.t < 1) return;
    const to = one(by);
    f.a = Math.atan2(to.y - f.on.y, to.x - f.on.x);
    f.from = { x: f.on.x, y: f.on.y };
    f.on.dip = 1;
    ripple(f.on.x, f.on.y, 70);
    f.on = to;
    f.t = 0;
    f.wait = rnd(5, 14);
  },
  press() {
    const { mouse, look: l } = stage,
      hit: Hit = this.hit() || {};
    if (hit.lamp) return (hit.lamp.on = !hit.lamp.on);
    if (hit.pile) {
      const g = this.pile();
      burst(g.x, g.y - 20 * u, 30, l.gifts, 0.9);
      prize(g.x, g.y - 34 * u);
      this.open = 1;
      return;
    }
    if (hit.crown) {
      const c = hit.crown,
        kind = l.white ? 'snow' : l.sheds;
      c.shake = 1;
      shed(kind, clamp(c.x, 20, stage.W - 20), Math.max(20, c.y), l.white ? 46 : 20, c.r * 0.8, c.r * 0.8);
      return;
    }
    if (hit.skater) {
      const s = hit.skater;
      s.spin = 1;
      s.jump = 1;
      shed('snow', s.x, s.y, 12, 16 * u, 4);
      if (s.sled) prize(s.x, s.y - 40 * u);
      return;
    }
    if (hit.frog) return this.leap(hit.frog);
    if (hit.duck) {
      ducks!.quack = 1;
      ripple(ducks!.x, ducks!.y, 130);
      shed(
        pond().swans ? 'heart' : 'petal',
        ducks!.x,
        ducks!.y - 20,
        pond().swans ? 9 : 5,
        14,
        6,
        pond().swans ? undefined : ['#ffffff', '#fff3cf'],
      );
      this.aim = [rnd(0.05, 0.95) * stage.W, rnd(0.76, 0.9) * stage.H];
      return;
    }
    if (hit.pad) {
      const p = hit.pad;
      p.dip = 1;
      p.bloom = p.bloom ? 0 : 1;
      ripple(p.x, p.y, 120);
      const f = frogs.find((q) => q.on === p);
      if (f) this.leap(f);
      if (p.bloom) burst(p.x, p.y, 12, [...pond().flower!, '#fff1b0'], 0.5);
      return;
    }
    if (hit.float) {
      const o = hit.float,
        kind = pond().float;
      o.lit = o.lit ? 0 : 1;
      o.vx += rnd(-120, 120);
      o.vy += rnd(-90, 90);
      ripple(o.x, o.y, 100);
      if (kind === 'egg') {
        burst(o.x, o.y, 16, [o.c, '#ffffff'], 0.6);
        prize(o.x, o.y);
      } else if (kind === 'heart') shed('heart', o.x, o.y, 6, 9, 6);
      return;
    }
    if (hit.koi) {
      hit.koi.dash = 1;
      if (!pond().ice) ripple(hit.koi.x, hit.koi.y, 80);
      return;
    }
    if (pond().ice) this.crack(mouse.x, mouse.y);
    else {
      // Food for the fish
      ripple(mouse.x, mouse.y, 170, 0.75);
      for (let i = 0; i < 5; i++) crumbs.push({ x: mouse.x + rnd(-22, 22) * u, y: mouse.y + rnd(-18, 18) * u, t: 0 });
      this.shove(mouse.x, mouse.y);
    }
    if (stage.season === 'newyear') firework(mouse.x, mouse.y - 60 * u, mouse.y);
  },
  shove(px: number, py: number) {
    for (const f of [...floats, ...pads]) {
      const dx = f.x - px,
        dy = f.y - py,
        d = Math.hypot(dx, dy) || 1;
      if (d < 200 * u) {
        f.vx += (dx / d) * (1 - d / (200 * u)) * 130;
        f.vy += (dy / d) * (1 - d / (200 * u)) * 130;
      }
    }
  },
  crack(px: number, py: number) {
    const lines = [];
    for (let i = 0; i < 8; i++) {
      let a = (i / 8) * TAU + rnd(-0.3, 0.3),
        p = [px, py];
      const l = [p];
      for (let k = 0; k < 4; k++) {
        a += rnd(-0.5, 0.5);
        const r = rnd(12, 30) * u;
        l.push((p = [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]));
      }
      lines.push(l);
    }
    cracks.push({ lines, t: 0 });
    if (cracks.length > 9) cracks.shift();
    shed('snow', px, py, 16, 12, 6);
    ring(px, py, '#ffffff', 60 * u);
  },
  draw(dt: number) {
    const { x, W, H, now, mouse } = stage,
      p = pond(),
      hit: Hit = this.hit() || {};
    if (!p.ice && mouse.x > -900 && Math.hypot(mouse.vx, mouse.vy) > 190 && now - (this.last || 0) > 0.13) {
      this.last = now;
      ripple(mouse.x, mouse.y, 48, 0.32);
      this.push = 1;
    }
    x.drawImage(back.c, 0, 0, W, H);
    this.fish(dt);
    this.sky(dt);
    x.drawImage(mirror.c, 0, 0, W, H);
    if (p.ice) this.ice(dt);
    // Rings on the water
    rings = rings.filter((r) => (r.t += dt * 0.55) < 1);
    for (const r of rings)
      for (const k of [0, 0.16, 0.32]) {
        const t = r.t - k;
        if (t <= 0) continue;
        x.strokeStyle = `rgba(235,248,255,${r.o * (1 - r.t) * (1 - k * 1.6)})`;
        x.lineWidth = 2.2 * u * (1 - t);
        x.beginPath();
        x.arc(r.x, r.y, r.r * Math.sqrt(t), 0, TAU);
        x.stroke();
      }
    for (const c of crumbs) {
      c.t += dt;
      x.fillStyle = dim('#f0cf8a', 0.3);
      disc(x, c.x, c.y, 2.6 * u);
    }
    crumbs = crumbs.filter((c) => c.t < 14 && !c.eaten);
    for (const q of pads) this.pad(q, dt, hit.pad === q);
    for (const f of floats) this.float(f, dt, hit.float === f);
    if (ducks) this.family(dt, hit.duck);
    for (const f of frogs) this.frog(f, dt, hit.frog === f);
    x.drawImage(over.c, 0, 0, W, H);
    // Whatever stands lower is closer. The jetty counts from its near edge, with the present and the lamp on it.
    const pier = box2.y + box2.h + 5 * u,
      stands: [number, () => void][] = [
        [
          pier,
          () => {
            x.drawImage(jetty.c, 0, 0, W, H);
            this.gifts(dt, hit.pile);
          },
        ],
        ...skaters.map((s): [number, () => void] => [s.y, () => this.skate(s, dt, hit.skater === s)]),
        ...lamps.map((l, i): [number, () => void] => [i ? l.y : pier, () => this.lamp(l, dt, hit.lamp === l)]),
        ...this.reeds(),
      ];
    for (const [, draw] of stands.sort((a, b) => a[0] - b[0])) draw();
    for (const d of dragon) this.dragonfly(d, dt);
    for (const c of crowns) this.crown(c, dt, hit.crown === c);
    air.draw(dt);
  },
  fish(dt: number) {
    const { x, W, H, now, mouse } = stage;
    for (const f of koi) {
      const food =
        crumbs.length &&
        crumbs.reduce((a, b) => (Math.hypot(a.x - f.x, a.y - f.y) < Math.hypot(b.x - f.x, b.y - f.y) ? a : b));
      f.dash = Math.max(0, f.dash - dt * 0.5);
      if (food && Math.hypot(food.x - f.x, food.y - f.y) < 520 * u) {
        steer(f, food.x, food.y, dt * 3.4);
        f.dash = Math.max(f.dash, 0.42);
        if (Math.hypot(food.x - f.x, food.y - f.y) < 17 * u) {
          food.eaten = true;
          ripple(food.x, food.y, 40);
        }
      } else if (
        f.dash < 0.3 &&
        mouse.x > -900 &&
        Math.hypot(mouse.x - f.x, mouse.y - f.y) < 190 * u &&
        Math.hypot(mouse.x - f.x, mouse.y - f.y) > 40 * u
      )
        steer(f, mouse.x, mouse.y, dt * 1.3); // They are curious.
      else {
        f.turn = clamp(f.turn + rnd(-2.4, 2.4) * dt, -0.6, 0.6);
        f.a += f.turn * dt;
        if (f.x < 30 || f.x > W - 30 || f.y < 20 || f.y > H * 0.88) steer(f, W / 2, H * 0.45, dt * 1.6);
      }
      const v = f.v * (1 + 5 * f.dash) * u;
      f.x += Math.cos(f.a) * v * dt;
      f.y += Math.sin(f.a) * v * dt;
      const s = f.s * u * 1.15,
        w = now * (4 + 10 * f.dash) + f.p,
        c = dim(f.c[0], 0.45),
        c2 = dim(f.c[1], 0.45);
      x.save();
      x.globalAlpha = faint(f.x, f.y);
      x.translate(f.x, f.y);
      x.rotate(f.a);
      x.scale(s, s);
      const draw = (fill: string, fill2: string) => {
        const y = (t: number) => Math.sin(w - t * 0.1) * 0.13 * (22 - t) * 0.5;
        // Fins, tail and body
        shape(x, alpha(fill2, 0.6), [9, -5], [-3, -17 - Math.sin(w) * 2], [-4, -5]);
        shape(x, alpha(fill2, 0.6), [9, 5], [-3, 17 - Math.sin(w) * 2], [-4, 5]);
        x.fillStyle = alpha(fill2, 0.75);
        x.beginPath();
        x.moveTo(-20, y(-20));
        x.quadraticCurveTo(-33, y(-34) - 11, -42, y(-42) - 7);
        x.quadraticCurveTo(-34, y(-38), -42, y(-42) + 7);
        x.quadraticCurveTo(-33, y(-34) + 11, -20, y(-20));
        x.fill();
        x.fillStyle = fill;
        x.beginPath();
        x.moveTo(23, y(23));
        for (const t of [18, 10, 0, -10, -20, -24])
          x.lineTo(t, y(t) - 8.4 * Math.sin(clamp((t + 28) / 52, 0, 1) * Math.PI) ** 0.7);
        for (const t of [-24, -20, -10, 0, 10, 18])
          x.lineTo(t, y(t) + 8.4 * Math.sin(clamp((t + 28) / 52, 0, 1) * Math.PI) ** 0.7);
        x.closePath();
        x.fill();
      };
      x.save();
      x.translate(5, 13);
      x.globalAlpha *= 0.18;
      draw('#04081c', '#04081c');
      x.restore();
      draw(c, c2);
      x.save();
      x.clip();
      x.fillStyle = c2;
      for (const [a, b, r] of f.spots) disc(x, a, b + Math.sin(w - a * 0.1) * 0.065 * (22 - a), r);
      x.restore();
      x.fillStyle = '#10141f';
      disc(x, 16, -3.8, 1.3);
      disc(x, 16, 3.8, 1.3);
      x.restore();
    }
  },
  sky(dt: number) {
    const { x, W, H, now, time: t } = stage,
      ice = pond().ice;
    // Sun or moon
    const [a, b, c] = (
        {
          night: [0.135, 0.52, '255,246,220'],
          dawn: [0.86, 0.74, '255,205,160'],
          day: [0.8, 0.22, '255,250,215'],
          dusk: [0.14, 0.6, '255,170,110'],
        } as Record<Hour, [number, number, string]>
      )[t],
      px = a * W,
      py = (stage.phone ? 0.8 : b) * H,
      r = (t === 'day' ? 40 : 52) * u;
    halo(px, py, r * 3.4, c, ice ? 0.35 : 0.42);
    x.fillStyle = `rgba(${c},${ice ? 0.55 : 0.82})`;
    // It breaks into slices where the water moves.
    for (let i = -15; i <= 15; i++) {
      const y = i / 15.5,
        w = Math.sqrt(1 - y * y) * r,
        near2 = rings.reduce(
          (s, q) =>
            s + Math.max(0, 1 - Math.abs(Math.hypot(q.x - px, q.y - py) - q.r * Math.sqrt(q.t)) / 50) * (1 - q.t),
          0,
        ),
        o = ice ? 0 : Math.sin(now * 1.7 + i * 0.6) * (1.6 + near2 * 9) * u;
      x.fillRect(px - w + o, py + y * r, w * 2, r / 15.5 + 0.7);
    }
    for (const q of clouds) {
      q.x += q.v * dt;
      if (q.x > W + 220 * u) q.x = -220 * u;
      x.fillStyle = `rgba(255,255,255,${{ night: 0.05, dawn: 0.13, day: 0.2, dusk: 0.12 }[t]})`;
      for (const [m, n, k] of [
        [-70, 8, 42],
        [-20, -9, 60],
        [44, 0, 52],
        [92, 12, 32],
      ]) {
        x.beginPath();
        x.ellipse(
          q.x + m * q.s * u + (ice ? 0 : Math.sin(now * 1.3 + m) * 3),
          q.y + n * q.s * u,
          k * q.s * u,
          k * 0.5 * q.s * u,
          0,
          0,
          TAU,
        );
        x.fill();
      }
    }
  },
  ice(dt: number) {
    const { x } = stage;
    cracks = cracks.filter((c) => (c.t += dt) < 9);
    x.lineCap = 'round';
    for (const c of cracks) {
      x.strokeStyle = `rgba(255,255,255,${0.85 * Math.min(1, (9 - c.t) / 3)})`;
      for (const l of c.lines) {
        const n = Math.min(l.length, 1 + c.t * 16);
        x.beginPath();
        l.slice(0, Math.ceil(n)).forEach(([a, b]) => x.lineTo(a, b));
        x.lineWidth = 1.7 * u;
        x.stroke();
      }
    }
    for (const s of skaters) {
      s.trail.forEach((q, i) => {
        if (!i) return;
        x.strokeStyle = `rgba(255,255,255,${(0.55 * i) / s.trail.length})`;
        x.lineWidth = 1.6 * u;
        for (const o of [-4, 4]) {
          x.beginPath();
          x.moveTo(s.trail[i - 1][0] + o * u, s.trail[i - 1][1]);
          x.lineTo(q[0] + o * u, q[1]);
          x.stroke();
        }
      });
    }
  },
  drift(f: Pad | Float, dt: number) {
    const { W, H, mouse } = stage;
    if (this.push && near(f.x, f.y, 70)) {
      f.vx += mouse.vx * dt * 1.2;
      f.vy += mouse.vy * dt * 1.2;
    }
    f.vx *= 1 - Math.min(1, dt * 0.9);
    f.vy *= 1 - Math.min(1, dt * 0.9);
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.x < -40) f.x = W + 30;
    if (f.x > W + 40) f.x = -30;
    if (f.y < -40) f.y = H * 0.85;
    const low = shore(clamp(f.x / W, 0, 1)) - 26 * u;
    if (f.y > low) {
      f.y = low;
      f.vy = -Math.abs(f.vy) * 0.4;
    }
  },
  // What swims goes around the pads and not across them. Moves `o` out of the way of a circle, a little at a time.
  aside(o: Pad | Float, px: number, py: number, r: number, dt: number) {
    const dx = o.x - px,
      dy = o.y - py,
      d = Math.hypot(dx, dy) || 1;
    if (d >= r) return;
    const by = (r - d) * Math.min(1, dt * 7);
    o.x += (dx / d) * by;
    o.y += (dy / d) * by;
  },
  pad(p: Pad, dt: number, hot: boolean) {
    const { x, now } = stage,
      { pad, flower } = pond();
    p.vx += (p.hx - p.x) * 0.5 * dt;
    p.vy += (p.hy - p.y) * 0.5 * dt;
    this.drift(p, dt);
    for (const q of this.line()) this.aside(p, q.x, q.y, p.r + (q === ducks || pond().swans ? 24 : 13) * u, dt);
    p.dip = Math.max(0, p.dip - dt * 1.2);
    p.open = mix(p.open, p.bloom, Math.min(1, dt * 4));
    const c = lit(blend(pad!, '#ffffff', hot ? 0.16 : 0)),
      r = p.r * (1 - 0.1 * Math.sin(p.dip * Math.PI) + 0.012 * Math.sin(now + p.p));
    x.save();
    x.translate(p.x, p.y);
    x.fillStyle = '#04081c38';
    disc(x, 5 * u, 8 * u, r);
    x.rotate(p.a + Math.sin(now * 0.4 + p.p) * 0.08);
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, r, 0.2, TAU - 0.2);
    x.fill();
    x.strokeStyle = blend(c, '#ffffff', 0.2);
    x.lineWidth = 1.6 * u;
    x.beginPath();
    for (let i = 1; i < 9; i++) {
      const a = 0.2 + (i / 9) * (TAU - 0.4);
      x.moveTo(0, 0);
      x.lineTo(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84);
    }
    x.stroke();
    x.strokeStyle = blend(c, '#10301a', 0.25);
    x.beginPath();
    x.arc(0, 0, r - 1, 0.2, TAU - 0.2);
    x.stroke();
    if (p.open > 0.03) {
      const o = p.open;
      if (dark()) {
        x.fillStyle = alpha(flower![0], 0.16 * o);
        disc(x, 0, 0, r * 0.95);
      }
      for (const [n, l, k] of [
        [9, 0.66, 0],
        [7, 0.46, 1],
      ])
        for (let i = 0; i < n; i++) {
          x.save();
          x.rotate((i / n) * TAU + k * 0.4);
          x.fillStyle = dim(blend(flower![k], flower![1 - k], 0.12), 0.3);
          x.beginPath();
          x.ellipse(r * l * 0.52 * o, 0, r * l * 0.52 * o, r * 0.13 * o, 0, 0, TAU);
          x.fill();
          x.restore();
        }
      x.fillStyle = dim('#ffd65a', 0.2);
      disc(x, 0, 0, r * 0.13 * o);
    }
    x.restore();
  },
  float(f: Float, dt: number, hot: boolean) {
    const { x, now } = stage,
      kind = pond().float,
      k = u * f.s * (hot ? 1.14 : 1);
    f.vx += Math.sin(now * 0.3 + f.p) * 5 * dt;
    f.vy += Math.cos(now * 0.24 + f.p) * 4 * dt;
    this.drift(f, dt);
    // Petals and leaves are light enough to lie on a pad.
    if (kind !== 'petal' && kind !== 'leaf') for (const p of pads) this.aside(f, p.x, p.y, p.r + 15 * k, dt);
    x.save();
    x.globalAlpha = faint(f.x, f.y);
    x.translate(f.x, f.y);
    if (kind === 'petal' || kind === 'leaf') {
      x.rotate(f.a + Math.sin(now * 0.5 + f.p) * 0.3);
      x.save();
      x.translate(3, 4);
      piece(x, 'petal', 7 * k, '#04081c30');
      x.restore();
      piece(x, kind, (kind === 'leaf' ? 7 : 5.6) * k, lit(f.c));
    } else if (kind === 'heart') {
      if (f.i % 3) {
        x.rotate(Math.sin(now * 0.6 + f.p) * 0.3);
        x.fillStyle = dim(f.c, 0.4);
        heart(x, 9 * k);
      } else this.candle(f, k, '#ff8fae');
    } else if (kind === 'egg') {
      x.fillStyle = '#04081c30';
      x.beginPath();
      x.ellipse(4, 14 * k, 17 * k, 7 * k, 0, 0, TAU);
      x.fill();
      x.rotate(Math.sin(now * 1.2 + f.p) * 0.16);
      egg(x, 17 * k, dim(f.c, 0.4), dim('#ffffff', 0.4));
    } else if (kind === 'pumpkin') {
      if (f.lit) {
        x.fillStyle = `rgba(255,150,50,${0.14 + 0.04 * Math.sin(now * 7 + f.p)})`;
        disc(x, 0, 0, 44 * k);
      }
      x.fillStyle = '#04081c50';
      x.beginPath();
      x.ellipse(3, 14 * k, 21 * k, 8 * k, 0, 0, TAU);
      x.fill();
      x.rotate(Math.sin(now * 1.1 + f.p) * 0.12);
      pumpkin(x, 19 * k, f.lit);
    } else if (dark() && f.i % 2) this.candle(f, k, '#ffb75a');
    else {
      // A paper boat
      x.rotate(Math.sin(now * 0.9 + f.p) * 0.1);
      x.scale(k * 1.25, k * 1.25);
      x.fillStyle = '#04081c30';
      x.beginPath();
      x.ellipse(2, 10, 22, 5, 0, 0, TAU);
      x.fill();
      const c = dim('#ffffff', 0.4),
        d = dim(f.c, 0.4);
      shape(x, blend(c, '#5a6a90', 0.2), [0, -19], [12, 0], [-12, 0]);
      shape(x, c, [0, -19], [0, 0], [-12, 0]);
      shape(x, d, [-24, -5], [24, -5], [14, 10], [-14, 10]);
      shape(x, blend(d, '#ffffff', 0.25), [-24, -5], [0, 1], [24, -5], [14, 2], [-14, 2]);
    }
    x.restore();
  },
  candle(f: Float, k: number, c: string) {
    const { x, now } = stage;
    if (f.lit) {
      x.fillStyle = alpha(c, 0.16 + 0.04 * Math.sin(now * 6 + f.p));
      disc(x, 0, 0, 48 * k);
      x.fillStyle = alpha(c, 0.22);
      disc(x, 0, 0, 27 * k);
    }
    for (let i = 0; i < 8; i++) {
      x.save();
      x.rotate((i / 8) * TAU + f.a);
      x.fillStyle = dim(blend(c, '#ffffff', i % 2 ? 0.45 : 0.25), 0.35);
      x.beginPath();
      x.ellipse(11 * k, 0, 9 * k, 5 * k, 0, 0, TAU);
      x.fill();
      x.restore();
    }
    x.fillStyle = f.lit ? '#fff3c0' : dim('#d8d0c0');
    disc(x, 0, 0, 6 * k);
  },
  // The duck and the young ones that swim where it swam a moment ago
  line() {
    if (!ducks) return [];
    const young = Array.from({ length: ducks.n }, (_, i) => ducks!.path[(pond().swans ? 15 : 11) + i * 9]);
    return [ducks, ...young.filter(Boolean)];
  },
  family(dt: number, hot: boolean | undefined) {
    const { x, W, H, now } = stage,
      d = ducks,
      swans = pond().swans;
    if (Math.hypot(this.aim[0] - d!.x, this.aim[1] - d!.y) < 60 * u) {
      const side = Math.random();
      this.aim = stage.phone
        ? [rnd(0.05, 0.7) * W, rnd(0.74, 0.86) * H]
        : side < 0.3
          ? [rnd(0.04, 0.2) * W, rnd(0.35, 0.75) * H]
          : side < 0.55
            ? [rnd(0.79, 0.95) * W, rnd(0.3, 0.55) * H]
            : [rnd(0.2, 0.8) * W, rnd(0.8, 0.88) * H];
    }
    steer(d!, ...this.aim, dt * 1.1);
    d!.quack = Math.max(0, d!.quack - dt * 0.8);
    const v = (32 + 60 * d!.quack) * u;
    d!.x += Math.cos(d!.a) * v * dt;
    d!.y += Math.sin(d!.a) * v * dt;
    d!.y = Math.min(d!.y, shore(clamp(d!.x / W, 0, 1)) - 34 * u);
    const end = d!.path[0];
    if (!end || Math.hypot(end.x - d!.x, end.y - d!.y) > 4 * u) d!.path.unshift({ x: d!.x, y: d!.y, a: d!.a });
    d!.path.length = Math.min(d!.path.length, 90);
    if (Math.random() < dt * 1.6) ripple(d!.x, d!.y, 62, 0.3);
    for (const [i, q] of [...this.line().entries()].reverse()) {
      const s = (i && !swans ? 0.52 : swans ? 1.15 : 1) * u * (hot ? 1.06 : 1);
      x.save();
      x.translate(q.x, q.y);
      x.rotate(q.a);
      x.scale(s, s);
      const young = i && !swans,
        body = dim(swans ? '#ffffff' : young ? '#ffd84d' : '#fff8ec', 0.42);
      x.fillStyle = '#ffffff28';
      shape(x, x.fillStyle, [18, 0], [-46, -19], [-34, 0], [-46, 19]);
      x.fillStyle = '#04081c34';
      x.beginPath();
      x.ellipse(-2, 6, 25, 15, 0, 0, TAU);
      x.fill();
      x.fillStyle = body;
      x.beginPath();
      x.ellipse(-3, 0, 23, 14, 0, 0, TAU);
      x.fill();
      shape(x, body, [-20, -7], [-33, Math.sin(now * 6) * 3], [-20, 7]);
      for (const f of [-1, 1]) {
        x.fillStyle = blend(body, '#3a4a70', 0.13);
        x.beginPath();
        x.ellipse(-5, f * (8 + d!.quack * 7), 15, 5.5, f * (-0.1 - d!.quack * 0.5), 0, TAU);
        x.fill();
      }
      const nod = Math.sin(now * 3 + i) * 1.4;
      if (swans) {
        x.strokeStyle = body;
        x.lineWidth = 7;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(16, 0);
        x.quadraticCurveTo(24, 5 * (i ? 1 : -1), 31 + nod, 0);
        x.stroke();
      }
      x.translate(swans ? 32 + nod : 19 + nod, 0);
      x.fillStyle = blend(body, '#ffffff', 0.3);
      disc(x, 0, 0, swans ? 6.5 : 9.5);
      shape(x, dim('#f08a2c', 0.35), [swans ? 5 : 7, -3.6], [swans ? 15 : 17, 0], [swans ? 5 : 7, 3.6]);
      x.fillStyle = '#1a1220';
      disc(x, 3, -4, 1.4);
      disc(x, 3, 4, 1.4);
      x.restore();
    }
  },
  frog(f: Frog, dt: number, hot: boolean) {
    const { x, now } = stage;
    if (f.t < 1) {
      f.t = Math.min(1, f.t + dt * 1.9);
      if (f.t === 1) {
        f.from = null;
        f.on.dip = 1;
        ripple(f.on.x, f.on.y, 90);
      }
    } else if ((f.wait -= dt) < 0) this.leap(f);
    const [a, b] = this.frogAt(f),
      air2 = f.t < 1 ? Math.sin(f.t * Math.PI) : 0,
      s = u * (0.95 + 0.35 * air2) * (hot ? 1.1 : 1),
      c = lit(stage.season === 'halloween' ? '#8b5fd0' : '#8fcf4a'),
      d = blend(c, '#10301a', 0.22);
    x.save();
    x.translate(a, b);
    x.rotate(f.a);
    x.scale(s, s);
    x.strokeStyle = d;
    x.lineWidth = 4.6;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    for (const g of [-1, 1]) {
      const l = air2 * 13;
      x.moveTo(-7, g * 8);
      x.lineTo(-3 - l, g * (15 - air2 * 5));
      x.lineTo(-13 - l * 1.4, g * (15 - air2 * 6));
      x.moveTo(7, g * 7);
      x.lineTo(12 + l * 0.4, g * 13);
    }
    x.stroke();
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(0, 0, 14, 10.5 + 0.6 * Math.sin(now * 3 + f.p), 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.ellipse(10, 0, 9, 9, 0, 0, TAU);
    x.fill();
    x.strokeStyle = blend(c, '#ffffff', 0.3);
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(-10, -4);
    x.lineTo(5, -5);
    x.moveTo(-10, 4);
    x.lineTo(5, 5);
    x.stroke();
    for (const g of [-1, 1]) {
      x.fillStyle = c;
      disc(x, 12, g * 6.5, 4.8);
      x.fillStyle = '#ffffff';
      disc(x, 13, g * 7, 3.3);
      x.fillStyle = '#1a1220';
      disc(x, 14, g * 7, 1.8);
    }
    x.restore();
  },
  // Each reed with the line it stands on
  reeds() {
    const { phone, W } = stage;
    return Array.from({ length: phone ? 8 : 22 }, (_, i): [number, () => void] => {
      const t = i % 2 ? 0.985 - 0.012 * i * (phone ? 2 : 1) : 0.012 + 0.0095 * i * (phone ? 2.4 : 1),
        b = shore(t) + (14 + ((i * 7) % 11)) * u;
      return [b, () => this.reed(i, t * W, b)];
    });
  },
  reed(i: number, a: number, b: number) {
    const { x, now, look: l } = stage,
      tall = (72 + ((i * 29) % 46)) * u,
      // Below the jetty they stay short, so that none stands in front of the present.
      h = a > box2.x ? Math.min(tall, b - box2.y - box2.h - 18 * u) : tall,
      s = Math.sin(now * 0.9 + i) * 5 * u,
      c = lit(l.white ? '#a8926a' : stage.season === 'autumn' ? '#b8924a' : blend(l.hill, '#1f5a30', 0.45));
    x.strokeStyle = c;
    x.lineWidth = 2.6 * u;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(a, b);
    x.quadraticCurveTo(a, b - h * 0.6, a + s, b - h);
    x.stroke();
    if (i % 3) {
      x.save();
      x.translate(a + s * 0.95, b - h);
      x.rotate(s * 0.02);
      box(x, lit('#7a4c30'), -3.6 * u, -12 * u, 7.2 * u, 22 * u, 3.6 * u);
      if (l.white) box(x, pale('#ffffff'), -3.6 * u, -13 * u, 7.2 * u, 6 * u, 3 * u);
      x.restore();
    } else shape(x, c, [a - 3 * u, b], [a + 3 * u, b], [a + s * 1.6 + 14 * u, b - h * 0.72]);
  },
  gifts(dt: number, hot: boolean | undefined) {
    const { x, look: l, season } = stage,
      g = this.pile();
    this.open = Math.max(0, (this.open || 0) - dt * 0.6);
    this.warm = mix(this.warm || 0, hot ? 1 : 0, Math.min(1, dt * 8));
    x.save();
    x.translate(g.x, g.y);
    const s = 48 * u;
    x.fillStyle = '#00000030';
    x.beginPath();
    x.ellipse(0, 11 * u, 34 * u, 10 * u, 0, 0, TAU);
    x.fill();
    x.translate(0, -14 * u);
    if (season === 'halloween') pumpkin(x, s * 0.6 * (1 + this.warm * 0.08), 1);
    else gift(x, s, dim(l.gifts[0], 0.4), Math.max(this.open * 2.2, this.warm * 0.7));
    x.restore();
  },
  lamp(l: Lamp, dt: number, hot: boolean) {
    const { x, now } = stage;
    l.l = mix(l.l, l.on ? 1 : 0, Math.min(1, dt * 8));
    l.hot = mix(l.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    const o = l.l * (0.9 + 0.1 * Math.sin(now * 7 + l.x)),
      c =
        ({ halloween: '255,140,50', valentine: '255,150,170', newyear: '200,180,255' } as Record<string, string>)[
          stage.season
        ] || '255,205,120';
    halo(l.x, l.y - 26 * u, 170 * u, c, 0.42 * o);
    x.save();
    x.translate(l.x, l.y);
    x.scale(u * (1 + l.hot * 0.08), u * (1 + l.hot * 0.08));
    box(x, '#2a2230', -15, -6, 30, 7, 3);
    box(x, blend('#4a4658', `rgb(${c})`, 0.15 + 0.85 * o), -11, -42, 22, 37, 3);
    x.fillStyle = `rgba(255,250,220,${o})`;
    x.beginPath();
    x.ellipse(0, -21, 5, 9, 0, 0, TAU);
    x.fill();
    for (const a of [-12, -1.3, 9.4]) box(x, '#2a2230', a, -42, 2.6, 37);
    shape(x, '#2a2230', [-17, -41], [17, -41], [7, -53], [-7, -53]);
    x.strokeStyle = '#2a2230';
    x.lineWidth = 2.6;
    x.beginPath();
    x.arc(0, -56, 6, 0, TAU);
    x.stroke();
    if (stage.look.white) box(x, pale('#ffffff'), -15, -46, 30, 5, 2.5);
    x.restore();
  },
  crown(c: Crown, dt: number, hot: boolean) {
    const { x, now, look: l } = stage;
    c.shake = Math.max(0, c.shake - dt * 0.8);
    const wob = Math.sin(now * 24) * c.shake * 5,
      sway = Math.sin(now * 0.6 + c.p) * 3;
    x.save();
    x.translate(c.x + wob + sway, c.y);
    // Its shadow on the water
    x.fillStyle = '#04081c2c';
    for (const [d, a, r] of c.tufts) disc(x, Math.cos(a) * d * c.r + 12 * u, Math.sin(a) * d * c.r + 18 * u, r * c.r);
    const bare = l.tree === 'bare';
    if (bare) {
      x.strokeStyle = lit('#4a3a44');
      x.lineCap = 'round';
      for (let i = 0; i < 11; i++) {
        const a = i * 0.571,
          r = c.r * (0.8 + 0.2 * Math.sin(i * 5));
        x.lineWidth = 7 * u;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
        x.stroke();
        x.lineWidth = 3.4 * u;
        x.beginPath();
        for (const f of [-0.35, 0, 0.35]) {
          x.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
          x.lineTo(Math.cos(a + f) * r, Math.sin(a + f) * r);
        }
        x.stroke();
      }
    } else
      c.tufts.forEach(([d, a, r], i) => {
        const px = Math.cos(a) * d * c.r,
          py = Math.sin(a) * d * c.r;
        x.fillStyle = lit(blend(l.crown[i % 2], '#0a1a20', 0.14 * d));
        if (hot) x.fillStyle = lit(blend(l.crown[i % 2], '#ffffff', 0.1));
        if (l.tree === 'fir') {
          x.save();
          x.translate(px, py);
          x.rotate(a);
          for (let k = 0; k < 9; k++) {
            x.rotate(TAU / 9);
            shape(x, x.fillStyle, [0, -r * c.r * 0.28], [r * c.r * 1.12, 0], [0, r * c.r * 0.28]);
          }
          x.restore();
        } else disc(x, px, py, r * c.r);
        x.fillStyle = l.white && !c.bare ? pale('#ffffff') : lit(blend(l.crown[(i + 1) % 2], '#ffffff', 0.18));
        if (l.white || i % 2) disc(x, px - r * c.r * 0.16, py - r * c.r * 0.2, r * c.r * (l.white ? 0.55 : 0.42));
      });
    if (l.lights)
      c.tufts.forEach(([d, a, r], i) => {
        const o = 0.5 + 0.5 * Math.sin(now * 2.4 + i * 2),
          q = ['#ff8a7a', '#ffe08a', '#8fe8a5', '#8fc8ff', '#e0a5ff'][i % 5],
          px = Math.cos(a + 0.3) * (d + r * 0.3) * c.r,
          py = Math.sin(a + 0.3) * (d + r * 0.3) * c.r;
        x.fillStyle = alpha(q, 0.35 * o);
        disc(x, px, py, 12 * u);
        x.fillStyle = blend(q, '#ffffff', 0.3 * o);
        disc(x, px, py, 4 * u);
      });
    x.restore();
  },
  // Penguins, seen a little from the side so that they have faces
  skate(s: Skater, dt: number, hot: boolean) {
    const { x, W, H, now, season } = stage;
    if (Math.hypot(s.aim[0] - s.x, s.aim[1] - s.y) < 70 * u) {
      const k = Math.random();
      s.aim = stage.phone
        ? [rnd(0.05, 0.75) * W, rnd(0.74, 0.88) * H]
        : k < 0.35
          ? [rnd(0.03, 0.2) * W, rnd(0.3, 0.75) * H]
          : k < 0.6
            ? [rnd(0.79, 0.97) * W, rnd(0.25, 0.56) * H]
            : [rnd(0.15, 0.8) * W, rnd(0.78, 0.9) * H];
    }
    steer(s, ...s.aim, dt * 1.5);
    s.spin = Math.max(0, s.spin - dt * 0.7);
    s.jump = Math.max(0, s.jump - dt * 1.4);
    s.hot = mix(s.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    const v = 62 * u * (1 - 0.7 * s.hot) * (s.spin ? 0.3 : 1);
    s.x += Math.cos(s.a) * v * dt;
    s.y = Math.min(s.y + Math.sin(s.a) * v * dt, shore(clamp(s.x / W, 0, 1)) - 12 * u);
    if (!s.trail.length || Math.hypot(s.x - s.trail.at(-1)![0], s.y - s.trail.at(-1)![1]) > 9) s.trail.push([s.x, s.y]);
    if (s.trail.length > 34) s.trail.shift();
    const way = s.spin ? Math.cos(s.spin * 22) : Math.cos(s.a) < 0 ? -1 : 1,
      up = Math.sin(s.jump * Math.PI) * 34 * u;
    if (s.sled) {
      const q = s.trail[Math.max(0, s.trail.length - 7)] || [s.x, s.y];
      x.strokeStyle = '#e8d9b8';
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(s.x, s.y - 16 * u);
      x.lineTo(q[0], q[1] - 7 * u);
      x.stroke();
      x.save();
      x.translate(...q);
      x.scale(u, u);
      box(x, lit('#a5633a'), -19, -7, 38, 4, 2);
      box(x, lit('#6a4028'), -21, -2, 42, 2.6, 1.3);
      x.translate(0, -20);
      gift(x, 27, dim(s.c, 0.4));
      x.restore();
    }
    x.save();
    x.translate(s.x, s.y);
    x.fillStyle = '#1a305030';
    x.beginPath();
    x.ellipse(0, 1, 15 * u, 4.4 * u, 0, 0, TAU);
    x.fill();
    x.translate(0, -up);
    x.scale(u * 1.12 * (Math.abs(way) < 0.25 ? 0.25 * Math.sign(way || 1) : way), u * 1.12);
    x.rotate(s.spin ? 0 : 0.09 + 0.07 * Math.sin(now * 3 + s.p));
    const c = dim('#2b3350', 0.35),
      w = dim('#ffffff', 0.35);
    for (const f of [-6, 6]) {
      box(x, dim('#f0a03c', 0.3), f - 5, -4, 11, 4, 2);
      box(x, '#dfe8f5', f - 7, -0.6, 15, 1.8, 1);
    }
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(0, -20, 14, 18, 0, 0, TAU);
    x.fill();
    const wing = 0.5 + 0.25 * Math.sin(now * 4 + s.p) + s.spin * 0.8;
    for (const f of [-1, 1]) {
      x.save();
      x.translate(f * 12, -26);
      x.rotate(-f * wing);
      x.beginPath();
      x.ellipse(0, 9, 4, 11, 0, 0, TAU);
      x.fill();
      x.restore();
    }
    x.fillStyle = w;
    x.beginPath();
    x.ellipse(3, -17, 9.4, 13.5, 0, 0, TAU);
    x.fill();
    x.fillStyle = c;
    disc(x, 1, -41, 11);
    x.fillStyle = w;
    x.beginPath();
    x.ellipse(5, -39, 6.8, 6.8, 0, 0, TAU);
    x.fill();
    shape(x, dim('#f0a03c', 0.3), [8, -41], [17, -37.6], [8, -35.6]);
    x.fillStyle = '#10141f';
    disc(x, 5, -43, 1.7);
    // Scarf and hat
    box(x, dim(s.c, 0.35), -10, -33, 22, 5.6, 2.8);
    shape(
      x,
      dim(s.c, 0.35),
      [-8, -31],
      [-20, -27 + Math.sin(now * 6 + s.p) * 3],
      [-19, -20 + Math.sin(now * 6 + s.p) * 3],
      [-6, -27],
    );
    x.translate(0, -50);
    if (season === 'christmas') {
      shape(x, dim('#d9534a', 0.35), [-10, 2], [-15, -14], [10, 1]);
      box(x, w, -11, -1, 23, 5, 2.5);
      x.fillStyle = w;
      disc(x, -15, -14, 3.2);
    } else if (season === 'newyear') {
      shape(x, dim('#f2c14e', 0.3), [-8, 2], [0, -18], [8, 2]);
      x.fillStyle = dim('#ff7f9c', 0.3);
      disc(x, 0, -18, 3.2);
    } else {
      box(x, dim(s.c, 0.35), -9.6, -7, 20, 10, [9, 9, 2, 2]);
      x.fillStyle = w;
      disc(x, 0, -9, 3.4);
    }
    x.restore();
  },
  dragonfly(d: Dragon, dt: number) {
    const { x, W, H, now } = stage;
    d.wait -= dt;
    if (!d.aim || (Math.hypot(d.aim[0] - d.x, d.aim[1] - d.y) < 14 && d.wait < 0)) {
      const p = one(pads);
      d.aim = Math.random() < 0.5 ? [p.x, p.y - 6] : [rnd(0, W), rnd(0, 0.9) * H];
      d.wait = rnd(1, 3);
    }
    if (near(d.x, d.y, 60)) d.aim = [rnd(0, W), rnd(0, 0.9) * H];
    const dx = d.aim[0] - d.x,
      dy = d.aim[1] - d.y,
      r = Math.hypot(dx, dy) || 1,
      v = Math.min(r * 2.4, 260);
    d.x += (dx / r) * v * dt;
    d.y += (dy / r) * v * dt;
    if (r > 14) steer(d, d.aim[0], d.aim[1], dt * 7);
    x.save();
    x.translate(d.x, d.y);
    x.rotate(d.a);
    x.scale(u * 1.1, u * 1.1);
    x.fillStyle = `rgba(225,248,255,${0.5 + 0.2 * Math.sin(now * 40)})`;
    for (const f of [-1, 1])
      for (const a of [-0.3, 0.25]) {
        x.save();
        x.translate(4, 0);
        x.rotate(f * (1.5 + a) + Math.sin(now * 46) * 0.1);
        x.beginPath();
        x.ellipse(13, 0, 13, 3.6, 0, 0, TAU);
        x.fill();
        x.restore();
      }
    box(x, dim(['#2fb5c9', '#5f7fe0', '#e0563f', '#3fae6a'][d.p], 0.35), -24, -1.6, 32, 3.2, 1.6);
    x.fillStyle = dim('#1f4f6a', 0.35);
    disc(x, 9, 0, 3.4);
    x.restore();
  },
};
