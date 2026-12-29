// A valley that follows the year and the hour. Nearly everything in it does something when it is touched.
import { stage, burst, spark, prize, shed, puff, firework, layer, near } from './stage.ts';
import { sky } from './sky.ts';
import { air } from './air.ts';
import { flyers } from './flyers.ts';
import { NIGHT, time, dark, lit, pale, halo } from './light.ts';
import {
  TAU,
  rnd,
  mix,
  one,
  clamp,
  blend,
  alpha,
  disc,
  heart,
  piece,
  gift,
  pumpkin,
  egg,
  chick,
  snowman,
  RAINBOW,
} from './paint.ts';
import type { Point } from './paint.ts';
import { newTree, shakeTree, drawTree } from './plants.ts';
import { BEASTS } from './beasts.ts';
import type { Layer } from './stage.ts';
// What the pointer is over
type Hit = {
  gift?: ReturnType<typeof flyers.hit>;
  sprout?: Sprout;
  beast?: Beast;
  stand?: Stand;
  home?: Home;
  tree?: Tree;
  above?: ReturnType<typeof sky.hit>;
  soil?: boolean;
};
type Row = {
  z: number;
  P: number[][];
  pic: Layer;
};
type Tree = {
  kind: string;
  crown: string;
  load: number;
  shake: number;
  hot: number;
  lights: number;
  p: number;
  blobs: number[][];
  u: number;
  front: boolean;
  s: number;
};
type Home = {
  u: number;
  s: number;
  wall: string;
  roof: string;
  on: number[];
  glow: number[];
  ph: number;
  hot: number;
};
type Sprout = {
  u: number;
  low: number;
  kind: string;
  s: number;
  c: string;
  t: number;
  p: number;
  on: number;
  flip: number;
  glow?: number;
  way?: number;
};
type Beast = {
  kind: string;
  way: number;
  u: number;
  hop: number;
  fast: number;
  step: number;
  ball: number;
  stop: number;
  go?: number;
  sx?: number;
  sy?: number;
};
type Stand = {
  u: number;
  hits: number;
  hat: number;
  hv: number;
  grow: number;
  on: number;
  spin: number;
  push: number;
  hot: number;
  ghost: number;
  glow?: number;
};
let rows: Row[] & { hill?: Layer & { top?: number } },
  trees: Tree[],
  homes: Home[],
  sprouts: Sprout[],
  beast: Beast | null,
  stand: Stand;
const ground = (u: number) => stage.H * (0.865 + 0.022 * Math.sin(u * 7 + 1) + 0.012 * Math.sin(u * 15));
// How far the hill moves with the pointer
const HILL = 40;
const shift = () => [-stage.view.x * HILL, -stage.view.y * HILL * 0.35];
const unit = () => (stage.phone ? 0.62 : clamp(stage.H / 900, 0.8, 1.35));

function peaks(n: number, seed: number, lo: number, hi: number) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const z = Math.sin(i * 127.1 + seed) * 43758.5;
    return mix(lo, hi, (z - Math.floor(z)) * 0.62 + (i % 2) * 0.38);
  });
}
function paint() {
  village();
  const { W, H, look, phone } = stage,
    t = time(),
    M = 70,
    n = phone ? 6 : 11;
  rows = [
    { pts: peaks(n, 3, 0.6, 0.4), c: look.far, far: 0.34, z: 14, cap: look.cap },
    { pts: peaks(n + 1, 9, 0.76, 0.6), c: look.near, far: 0.16, z: 26, cap: look.white },
  ].map((r) => {
    const last = r.pts.length - 1,
      P = r.pts.map((y, i): Point => [mix(-60, W + 60, i / last) + M, y * H]);
    return {
      z: r.z,
      P,
      pic: layer(W + 2 * M, H + 40, (x) => {
        let g = x.createLinearGradient(0, H * 0.4, 0, H * 0.92);
        g.addColorStop(0, lit(r.c, r.far));
        g.addColorStop(1, lit(r.c, r.far + 0.4));
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(0, H + 40);
        P.forEach((p) => x.lineTo(...p));
        x.lineTo(W + 2 * M, H + 40);
        x.fill();
        P.forEach(([a, b], i) => {
          const l = P[i - 1],
            q = P[i + 1];
          if (!l || !q || l[1] <= b || q[1] <= b) return;
          // The side that faces away from the light
          g = x.createLinearGradient(0, b, 0, b + (q[1] - b) * 1.25);
          g.addColorStop(0, 'rgba(10,14,40,.26)');
          g.addColorStop(1, 'rgba(10,14,40,0)');
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(...q);
          x.lineTo(q[0], q[1] + (q[1] - b) * 0.4);
          x.lineTo(a - (q[0] - a) * 0.18, q[1] + (q[1] - b) * 0.4);
          x.fill();
          if (!r.cap) return;
          const s = look.white ? 0.4 : 0.24,
            A: Point = [mix(a, l[0], s), mix(b, l[1], s)],
            B: Point = [mix(a, q[0], s), mix(b, q[1], s)],
            w = B[0] - A[0];
          x.fillStyle = pale('#ffffff', r.far * 0.5);
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(...B);
          x.lineTo(A[0] + w * 0.72, mix(A[1], B[1], 0.7) - 9);
          x.lineTo(A[0] + w * 0.5, mix(A[1], B[1], 0.5) + 6);
          x.lineTo(A[0] + w * 0.27, mix(A[1], B[1], 0.3) - 8);
          x.lineTo(...A);
          x.fill();
          x.fillStyle = 'rgba(60,80,140,.16)';
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(...B);
          x.lineTo(A[0] + w * 0.72, mix(A[1], B[1], 0.7) - 9);
          x.lineTo(a + w * 0.05, mix(A[1], B[1], 0.5));
          x.fill();
        });
      }),
    };
  });
  rows.hill = layer(W + 2 * M, H * 0.24 + 40, (x) => {
    const top = H * 0.8,
      g = x.createLinearGradient(0, H * 0.03, 0, H * 0.2);
    g.addColorStop(0, look.white ? pale(look.hill) : lit(look.hill));
    g.addColorStop(1, look.white ? blend(pale(look.hill), NIGHT, 0.25) : lit(look.hill, 0.02));
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(0, H);
    for (let i = 0; i <= W + 2 * M + 12; i += 12) x.lineTo(i, ground((i - M) / W) - top);
    x.lineTo(W + 2 * M, H);
    x.fill();
    // Tufts of grass, or drifts of snow
    for (let i = 0; i < W / 9; i++) {
      const u = Math.random(),
        v = Math.random();
      const px = u * (W + 2 * M),
        py = ground((px - M) / W) - top + 7 + v * H * 0.12;
      x.strokeStyle = look.white
        ? alpha(pale('#ffffff'), 0.35)
        : alpha(lit(blend(look.hill, i % 2 ? '#ffffff' : '#1c3018', 0.25)), 0.7);
      x.lineWidth = look.white ? 2 : 1.6;
      x.beginPath();
      if (look.white) {
        x.moveTo(px, py);
        x.quadraticCurveTo(px + 12, py - 5, px + rnd(20, 44), py);
      } else
        for (const f of [-3, 0, 3]) {
          x.moveTo(px + f * 0.5, py);
          x.lineTo(px + f * 1.4, py - rnd(4, 8));
        }
      x.stroke();
    }
  });
  rows.hill!.top = H * 0.8;
}
// The houses stand in two groups, side by side, so that every window can be reached. Returns the clearings they need.
function village() {
  const { W, phone } = stage,
    wide = (h: { s: number }) => (h.s * (phone ? 21 : 36 * unit()) * 1.72) / W;
  return (
    [
      [phone ? 0.33 : 0.362, homes.slice(0, 3)],
      [phone ? 0.72 : 0.652, homes.slice(3)],
    ] as [number, Home[]][]
  ).map(([middle, group]) => {
    const all = group.reduce((sum, h) => sum + wide(h), 0);
    let u = middle - all / 2;
    for (const h of group) {
      h.u = u + wide(h) / 2;
      u += wide(h);
    }
    return [middle - all / 2 - 0.012, middle + all / 2 + 0.012];
  });
}
function plant() {
  const { phone, look, W } = stage,
    n = phone ? 13 : Math.round(clamp(W / 44, 20, 46)),
    // The village keeps its own clearing.
    clear = village();
  trees = [];
  for (let i = 0; i < n; i++) {
    const u = (i + Math.random() * 0.8) / n;
    if (clear.some(([a, b]) => u > a && u < b)) continue;
    const s = rnd(0.7, 1.2),
      // How far its crown reaches to each side
      wide = (s * (phone ? 44 : 78 * unit()) * 0.85) / W,
      // In front of the houses nothing grows, only behind them.
      front = Math.random() < 0.42 && !clear.some(([a, b]) => u + wide > a && u - wide < b);
    // Nor in front of the thing on the hill.
    if (front && Math.abs(u - stand.u) < Math.max(0.045, wide + (20 * unit()) / W)) continue;
    trees.push(newTree({ u, front, s }));
  }
  // Those further back come first.
  trees.sort((a, b) => (a.front as unknown as number) - (b.front as unknown as number) || a.s - b.s);
}
const lightsOut = () => homes.every((h) => !h.on[0] && !h.on[1]);

export const valley = {
  ...({} as { beast: number; gust: number; show: number }), // what it remembers between two pictures
  trail: true,
  bright: true,
  start() {
    const { W, H, phone, look } = stage;
    homes = Array.from({ length: 5 }, (_, i) => ({
      u: 0,
      s: [1, 0.82, 1.15, 0.9, 1.1][i],
      wall: ['#a9785a', '#c9a37a', '#8f6a5a', '#b98a62', '#9a7466'][i],
      roof: ['#a8483d', '#5f6f8f', '#a8483d', '#8a5a3c', '#a8483d'][i],
      on: dark() ? [1, 1] : [0, 0],
      glow: [0, 0],
      ph: rnd(0, 9),
      hot: 0,
    }));
    flyers.start();
    air.start();
    sprouts = [];
    beast = null;
    this.beast = rnd(3, 7);
    this.gust = 0;
    this.show = 1.5;
    stand = { u: phone ? 0.9 : 0.785, hits: 0, hat: 0, hv: 0, grow: 1, on: 1, spin: 0, push: 0, hot: 0, ghost: 0 };
    sky.start();
    plant();
    paint();
    if (look.grows !== 'snowman' && W > 0 && H > 0)
      for (let i = 0; i < (phone ? 3 : 7); i++) this.sprout(rnd(0.03, 0.97) * W, rnd(0.93, 0.985) * H, true);
  },
  paint() {
    sky.paint();
    paint();
  },
  // Another hour
  turned() {
    for (const h of homes) h.on = dark() ? [1, 1] : [0, 0];
    this.paint();
  },
  spot(u: number, low = 4): Point {
    const [ox, oy] = shift();
    return [u * stage.W + ox, ground(u) + oy + low];
  },
  treeAt(t: Tree) {
    const [ox, oy] = shift(),
      { phone, W } = stage;
    return t.front
      ? { x: t.u * W + ox * 1.2, y: ground(t.u) + 26 * unit() + oy, s: t.s * (phone ? 44 : 78 * unit()) }
      : { x: t.u * W + ox, y: ground(t.u) + 7 + oy, s: t.s * (phone ? 34 : 56 * unit()) };
  },
  hit(): Hit | null | undefined {
    const { W, H, mouse } = stage,
      my = mouse.y,
      touch = stage.phone ? 1.5 : 1;
    const g = flyers.hit();
    if (g) return { gift: g };
    const s = [...sprouts].reverse().find((q) => near(...this.sproutAt(q), 22 * touch));
    if (s) return { sprout: s };
    if (beast && near(beast.sx!, beast.sy! - 14, 34 * touch)) return { beast };
    const [sx, sy] = this.spot(stand.u, 14),
      tall = this.tall();
    if (near(sx, sy - tall * 0.5, tall * 0.62)) return { stand };
    const close = homes
      .map((h) => {
        const [x, y] = this.spot(h.u),
          k = this.homeSize(h);
        return { home: h, far: Math.hypot(x - mouse.x, y - k * 0.6 - mouse.y) / k };
      })
      .sort((a, b) => a.far - b.far)[0];
    if (close.far < 1.05 * touch) return { home: close.home };
    for (const t of [...trees].reverse()) {
      const at = this.treeAt(t);
      if (Math.abs(mouse.x - at.x) < at.s * 0.42 && my < at.y + at.s * 0.1 && my > at.y - at.s * 1.6)
        return { tree: t };
    }
    const above = sky.hit();
    if (above) return { above };
    if (my > ground(mouse.x / W) + 6 && my < H) return { soil: true };
  },
  press() {
    const { mouse, look } = stage,
      hit: Hit = this.hit() || {};
    if (hit.gift) flyers.press(hit.gift);
    else if (hit.tree) {
      const t = hit.tree;
      shakeTree(t, this.treeAt(t));
      // The neighbours feel it.
      for (const q of trees) if (q !== t && Math.abs(q.u - t.u) < 0.03) q.shake = Math.max(q.shake, 0.4);
    } else if (hit.home) this.knock(hit.home);
    else if (hit.stand) this.touchStand();
    else if (hit.beast) this.scare();
    else if (hit.above) sky.press(hit.above);
    else if (hit.sprout) this.pickSprout(hit.sprout);
    else if (hit.soil) this.sprout(mouse.x, mouse.y);
    else if (look.fireworks || stage.season === 'newyear') firework(mouse.x, mouse.y);
    else {
      sky.sparks();
      air.push(mouse.x, mouse.y);
    }
  },
  knock(h: Home) {
    const [x, y] = this.spot(h.u),
      k = this.homeSize(h),
      side = stage.mouse.x < x ? 0 : 1,
      before = lightsOut();
    if (stage.mouse.y < y - k * 0.95) {
      for (let i = 0; i < 5; i++) puff(x + k * 0.37 + rnd(-3, 3), y - k * 1.5 - i * 6, k * rnd(0.16, 0.3));
      return;
    }
    // One window at a time. In the smallest houses, on a phone, both.
    if (k < 26) h.on = h.on[0] ? [0, 0] : [1, 1];
    else h.on[side] = h.on[side] ? 0 : 1;
    if (!before && lightsOut() && dark()) sky.shower();
  },
  homeSize: (h: Home) => h.s * (stage.phone ? 21 : 36 * unit()),
  tall() {
    return { snowman: 66, pumpkin: 46, fire: 40, mill: 112 }[stage.look.stands]! * unit();
  },
  touchStand() {
    const s = stand,
      [x, y] = this.spot(s.u, 14),
      tall = this.tall(),
      kind = stage.look.stands;
    if (kind === 'snowman') {
      if (s.grow < 0.9) return;
      s.hv = 260;
      if (++s.hits < 3) return shed('snow', x, y - tall * 0.5, 12, 14, 18);
      s.hits = 0;
      s.grow = 0;
      shed('snow', x, y - tall * 0.5, 70, tall * 0.3, tall * 0.45);
      prize(x, y - tall, 'key');
    } else if (kind === 'fire') {
      s.on = s.on ? 0 : 1;
      if (s.on) burst(x, y - 16, 26, ['#ffb45a', '#ffe37a', '#ff6a4a'], 0.6);
      else for (let i = 0; i < 6; i++) puff(x, y - 12 - i * 5, 9);
    } else if (kind === 'mill') {
      // A gust: the sails race, and everything in the air flies off.
      s.push += 11;
      this.gust = 1;
      air.gust();
    } else {
      s.on = s.on ? 0 : 1;
      s.ghost = 1.8;
      shed('bat', x, y - tall * 0.6, 3);
    }
  },
  scare() {
    const b = beast;
    b!.hop = 1;
    b!.fast = 2.4;
    for (let i = 0; i < 7; i++) spark(b!.sx! + rnd(-12, 12), b!.sy! - rnd(4, 26));
    if (b!.kind === 'hedgehog') b!.ball = 2.2;
    if (b!.kind === 'reindeer') prize(b!.sx!, b!.sy! - 40, undefined, 13);
    if (b!.kind === 'cat') shed('bat', b!.sx!, b!.sy! - 20, 2);
  },
  // Whatever grows here at this time of the year comes up where the ground was touched.
  sprout(px: number, py: number, ready?: boolean) {
    const { W, look } = stage,
      [ox, oy] = shift();
    if (sprouts.length > 22) sprouts.shift();
    sprouts.push({
      u: (px - ox) / W,
      low: py - oy,
      kind: look.grows,
      s: rnd(0.8, 1.25) * (stage.phone ? 0.8 : 1),
      c: one(
        {
          egg: look.gifts,
          flower: ['#f0736a', '#f7d774', '#ffffff', '#c3a6f0', '#f7a8b8'],
          mushroom: ['#c8443f', '#b87a45'],
        }[look.grows] || ['#e8607f'],
      ),
      t: ready ? 9 : 0,
      p: rnd(0, 9),
      on: 1,
      flip: Math.random() < 0.5 ? -1 : 1,
    });
    sprouts.sort((a, b) => a.low - b.low);
    if (ready) return;
    if (look.white) shed('snow', px, py, 14, 12, 4);
    else shed('needle', px, py, 6, 12, 4, [lit(look.hill), lit(blend(look.hill, '#ffffff', 0.25))]);
  },
  sproutAt(s: Sprout): Point {
    const [ox, oy] = shift();
    return [s.u * stage.W + ox, s.low + oy - 10];
  },
  pickSprout(s: Sprout) {
    const [x, y] = this.sproutAt(s);
    if (s.kind === 'pumpkin') {
      s.on = s.on ? 0 : 1;
      s.t = 0.2;
      return;
    }
    if (s.kind === 'egg') {
      burst(x, y, 16, [s.c, '#ffffff'], 0.5);
      return Object.assign(s, { kind: 'chick', t: 0.15, p: 0, way: s.flip });
    }
    sprouts.splice(sprouts.indexOf(s), 1);
    if (s.kind === 'snowman') shed('snow', x, y, 26, 9, 12);
    else if (s.kind === 'rose') shed('heart', x, y, 7, 8, 8);
    else burst(x, y, 14, [s.c, '#ffffff'], 0.5);
  },

  draw(dt: number) {
    const { x, W, H, now, view, look } = stage,
      t = time(),
      hit: Hit = this.hit() || {},
      calm = Math.min(1, dt * 8);
    sky.quiet = mix(sky.quiet, lightsOut() && dark() ? 1 : 0, Math.min(1, dt * 1.6));
    sky.draw(dt, hit.above);
    for (const r of rows) x.drawImage(r.pic.c, -70 - view.x * r.z, -view.y * r.z * 0.35, r.pic.w, r.pic.h);
    flyers.draw(dt, hit.gift);
    const sway = (q: Tree | undefined) => {
      q!.shake = Math.max(0, q!.shake - dt * 0.9);
      q!.hot = mix(q!.hot, hit.tree === q ? 1 : 0, calm);
      q!.load = Math.min(1, q!.load + dt / 45);
    };
    trees.forEach(sway);
    for (const q of trees) if (!q.front) drawTree(q, this.treeAt(q));
    for (const h of homes) this.home(h, dt, hit.home === h);
    const [ox, oy] = shift();
    x.drawImage(rows.hill!.c, -70 + ox, rows.hill!.top! + oy, rows.hill!.w, rows.hill!.h);
    // On the hill, whatever stands lower is closer and covers the rest.
    const near: [number, () => void][] = [
      [this.spot(beast?.u ?? 0, 12 * unit())[1], () => this.beastly(dt)],
      [this.spot(stand.u, 14)[1], () => this.stands(dt, !!hit.stand)],
      ...sprouts.map((s): [number, () => void] => [s.low + oy, () => this.sprouted(s, dt)]),
    ];
    for (const q of trees) {
      const at = q.front && this.treeAt(q);
      if (at) near.push([at.y + at.s * 0.2, () => drawTree(q, at)]);
    }
    for (const [, draw] of near.sort((a, b) => a[0] - b[0])) draw();
    air.draw(dt);
    this.wind(dt);
    if (look.fireworks && dark() && (this.show -= dt) < 0) {
      this.show = rnd(0.7, 2.6);
      const b = stage.blocks[0],
        at = b ? one([rnd(0.04, 0.9) * b.l, mix(b.r, W, rnd(0.1, 0.96))]) : rnd(0.08, 0.92) * W;
      firework(at, rnd(0.08, 0.42) * H);
    }
  },
  home(h: Home, dt: number, hot: boolean) {
    const { x, now, look } = stage,
      [px, py] = this.spot(h.u),
      s = this.homeSize(h);
    h.hot = mix(h.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    x.save();
    x.translate(px, py);
    x.scale(1 + h.hot * 0.06, 1 + h.hot * 0.06);
    x.fillStyle = lit(h.wall, 0.1);
    x.fillRect(-s * 0.6, -s * 0.8, s * 1.2, s * 1.1);
    x.beginPath();
    x.moveTo(-s * 0.6, -s * 0.78);
    x.lineTo(0, -s * 1.36);
    x.lineTo(s * 0.6, -s * 0.78);
    x.fill();
    x.fillStyle = lit('#6a4a42', 0.1);
    x.fillRect(s * 0.28, -s * 1.5, s * 0.18, s * 0.5);
    x.strokeStyle = look.white ? pale('#ffffff', 0.05) : lit(h.roof, 0.05);
    x.lineWidth = s * 0.17;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(-s * 0.72, -s * 0.72);
    x.lineTo(0, -s * 1.36);
    x.lineTo(s * 0.72, -s * 0.72);
    x.stroke();
    if (look.white) x.fillRect(s * 0.26, -s * 1.54, s * 0.22, s * 0.07);
    x.fillStyle = lit('#4a3230', 0.1);
    x.beginPath();
    x.roundRect(-s * 0.1, -s * 0.34, s * 0.2, s * 0.5, [s * 0.1, s * 0.1, 0, 0]);
    x.fill();
    if (look.lights)
      for (let i = 0; i < 7; i++) {
        const u = (i / 6) * 2 - 1;
        x.fillStyle = blend(RAINBOW[i % 5], '#ffffff', 0.3 + 0.3 * Math.sin(now * 3 + i * 2 + h.ph));
        disc(x, u * s * 0.66, -s * 1.3 + Math.abs(u) * s * 0.62, s * 0.045);
      }
    const flicker = 0.86 + 0.14 * Math.sin(now * 2.3 + h.ph);
    [-0.34, 0.34].forEach((u, i) => {
      h.glow[i] = mix(h.glow[i], h.on[i], Math.min(1, dt * 9));
      const l = h.glow[i] * flicker;
      if (l > 0.02) {
        const q = x.createRadialGradient(u * s, -s * 0.44, 0, u * s, -s * 0.44, s * 1.5);
        q.addColorStop(0, `rgba(255,196,92,${0.3 * l * (dark() ? 1 : 0.5)})`);
        q.addColorStop(1, 'rgba(255,196,92,0)');
        x.fillStyle = q;
        x.fillRect(u * s - s * 1.5, -s * 2, s * 3, s * 3);
      }
      x.fillStyle = blend(lit('#4d5f80', 0.1), '#ffcf6b', clamp(l, 0, 1));
      x.fillRect(u * s - s * 0.14, -s * 0.6, s * 0.28, s * 0.3);
      x.fillStyle = lit('#5a4038', 0.1);
      x.fillRect(u * s - s * 0.015, -s * 0.6, s * 0.03, s * 0.3);
      x.fillRect(u * s - s * 0.14, -s * 0.465, s * 0.28, s * 0.03);
    });
    // Smoke, while somebody is at home
    if (h.on[0] || h.on[1])
      for (let i = 0; i < 4; i++) {
        const k = (now * 0.16 + h.ph + i * 0.25) % 1;
        x.fillStyle = `rgba(222,226,244,${0.2 * (1 - k)})`;
        disc(
          x,
          s * 0.37 + Math.sin(k * 5 + h.ph) * s * 0.2 + k * s * 0.4,
          -s * 1.56 - k * s * 1.7,
          s * (0.09 + k * 0.27),
        );
      }
    x.restore();
  },
  beastly(dt: number) {
    const { x, W, look } = stage;
    if (!beast) {
      if ((this.beast -= dt) > 0) return;
      const way = Math.random() < 0.5 ? 1 : -1;
      beast = { kind: look.walks, way, u: way > 0 ? -0.05 : 1.05, hop: 0, fast: 1, step: 0, ball: 0, stop: rnd(3, 7) };
    }
    const b = beast;
    b.stop -= dt;
    // Now and then it stands still and looks around.
    const go = b.stop < 0 && b.stop > -1.8 && b.fast < 1.2 ? 0 : 1;
    if (b.stop < -1.8) b.stop = rnd(4, 9);
    b.fast = mix(b.fast, 1, dt * 0.35);
    b.ball = Math.max(0, b.ball - dt);
    b.go = mix(b.go ?? 1, go, Math.min(1, dt * 6));
    const v = (stage.phone ? 20 : 34) * b.fast * b.go * (b.kind === 'hedgehog' && !b.ball ? 0.55 : 1);
    b.u += (v * b.way * dt) / W;
    b.step += (v * dt) / 9;
    b.hop = Math.max(0, b.hop - dt * 1.7);
    const [px, py] = this.spot(b.u, 12 * unit()),
      jump = Math.sin(b.hop * Math.PI) * 38;
    b.sx = px;
    b.sy = py - jump;
    x.save();
    x.translate(px, py - jump);
    const k = unit() * (stage.phone ? 1.1 : 1);
    x.scale(b.way * k, k);
    BEASTS[b.kind](x, b, (c) => blend(c, NIGHT, time().dark * 0.62), stage.now);
    x.restore();
    if (b.u < -0.08 || b.u > 1.08) {
      beast = null;
      this.beast = rnd(6, 14);
    }
  },
  stands(dt: number, hot: boolean) {
    const { x, now, look } = stage,
      s = stand,
      [px, py] = this.spot(s.u, 14),
      tall = this.tall();
    s.hot = mix(s.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    s.grow = Math.min(1, s.grow + dt * (s.grow < 0.05 ? 0.02 : 0.4));
    x.save();
    x.translate(px, py);
    x.scale(1 + s.hot * 0.05, 1 + s.hot * 0.05);
    if (look.stands === 'snowman') {
      s.hv -= 700 * dt;
      s.hat = Math.max(0, s.hat + s.hv * dt);
      if (!s.hat) s.hv = Math.max(0, s.hv);
      const g = clamp((s.grow - 0.03) / 0.9, 0.02, 1);
      x.scale(1, g);
      snowman(x, tall * 0.55, s.hat / g);
    } else if (look.stands === 'fire') this.fire(tall, s, dt);
    else if (look.stands === 'mill') this.mill(tall, s, dt);
    else {
      s.ghost = Math.max(0, s.ghost - dt);
      if (s.ghost) {
        const k = 1 - s.ghost / 1.8;
        x.save();
        x.globalAlpha = Math.sin(k * Math.PI) * 0.9;
        x.translate(Math.sin(k * 9) * 14, -tall * 0.7 - k * 120);
        x.fillStyle = '#eef1ff';
        x.beginPath();
        x.arc(0, 0, 19, Math.PI, 0);
        x.lineTo(19, 28);
        for (let i = 0; i < 4; i++) x.quadraticCurveTo(19 - i * 9.5 - 4.7, i % 2 ? 34 : 18, 19 - (i + 1) * 9.5, 28);
        x.fill();
        x.fillStyle = '#2a1c3f';
        disc(x, -6, -1, 3);
        disc(x, 6, -1, 3);
        disc(x, 0, 8, 3.6);
        x.restore();
      }
      s.glow = mix(s.glow ?? 1, s.on, Math.min(1, dt * 7));
      const l = s.glow * (0.85 + 0.15 * Math.sin(now * 7));
      halo(0, -tall * 0.45, tall * 2, `255,170,60`, 0.34 * l);
      x.translate(0, -tall * 0.4);
      pumpkin(x, tall * 0.5, l);
    }
    x.restore();
  },
  fire(tall: number, s: Stand, dt: number) {
    const { x, now } = stage;
    s.glow = mix(s.glow ?? 1, s.on, Math.min(1, dt * 5));
    halo(0, -tall * 0.4, tall * 3.4, '255,160,70', (dark() ? 0.36 : 0.14) * s.glow * (0.88 + 0.12 * Math.sin(now * 9)));
    for (const [c, w, h, p] of [
      ['#ff6a3a', 0.42, 1.15, 0],
      ['#ffa63f', 0.3, 0.85, 2],
      ['#ffe37a', 0.17, 0.52, 4],
    ] as const) {
      const k = s.glow,
        b = Math.sin(now * 8 + p) * 0.1,
        top = -tall * h * k * (1 + 0.1 * Math.sin(now * 11 + p));
      if (k < 0.03) break;
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(-tall * w, 0);
      x.quadraticCurveTo(-tall * w * 1.1, top * 0.5, tall * b, top);
      x.quadraticCurveTo(tall * w * 1.2, top * 0.45, tall * w, 0);
      x.fill();
    }
    x.lineCap = 'round';
    x.lineWidth = tall * 0.17;
    for (const [a, b, c] of [
      [-1, 1, '#6a4634'],
      [1, -1, '#7d5540'],
    ] as const) {
      x.strokeStyle = lit(c);
      x.beginPath();
      x.moveTo(a * tall * 0.52, tall * 0.08);
      x.lineTo(b * tall * 0.42, -tall * 0.1);
      x.stroke();
    }
    if (s.on && Math.random() < 0.1) {
      const [px, py] = this.spot(stand.u, 14);
      spark(px + rnd(-9, 9), py - tall, '#ffb45a', 1.4);
    }
  },
  mill(tall: number, s: Stand, dt: number) {
    const { x } = stage;
    s.push *= 1 - Math.min(1, dt * 0.7);
    s.spin += (0.55 + s.push + Math.min(4, Math.abs(stage.mouse.vx) * 0.002)) * dt;
    x.fillStyle = blend('#efe2cc', NIGHT, time().dark * 0.62);
    x.beginPath();
    x.moveTo(-tall * 0.19, tall * 0.06);
    x.lineTo(-tall * 0.12, -tall * 0.68);
    x.lineTo(tall * 0.12, -tall * 0.68);
    x.lineTo(tall * 0.19, tall * 0.06);
    x.fill();
    x.fillStyle = 'rgba(20,16,40,.14)';
    x.beginPath();
    x.moveTo(tall * 0.04, tall * 0.06);
    x.lineTo(tall * 0.03, -tall * 0.68);
    x.lineTo(tall * 0.12, -tall * 0.68);
    x.lineTo(tall * 0.19, tall * 0.06);
    x.fill();
    x.fillStyle = lit('#a8483d');
    x.beginPath();
    x.moveTo(-tall * 0.15, -tall * 0.67);
    x.quadraticCurveTo(0, -tall * 1.0, tall * 0.15, -tall * 0.67);
    x.fill();
    x.fillStyle = dark() ? '#ffcf6b' : lit('#4d5f80');
    x.fillRect(-tall * 0.04, -tall * 0.4, tall * 0.08, tall * 0.1);
    x.fillStyle = lit('#5a4038');
    x.beginPath();
    x.roundRect(-tall * 0.05, -tall * 0.13, tall * 0.1, tall * 0.19, [tall * 0.05, tall * 0.05, 0, 0]);
    x.fill();
    x.translate(0, -tall * 0.74);
    x.rotate(s.spin);
    for (let i = 0; i < 4; i++) {
      x.rotate(TAU / 4);
      x.fillStyle = lit('#6a4a38');
      x.fillRect(-tall * 0.012, -tall * 0.52, tall * 0.024, tall * 0.52);
      x.fillStyle = alpha(pale('#fff6e4'), 0.92);
      x.fillRect(tall * 0.012, -tall * 0.51, tall * 0.115, tall * 0.4);
      x.fillStyle = 'rgba(60,40,50,.25)';
      for (let k = 1; k < 4; k++) x.fillRect(tall * 0.012, -tall * (0.51 - k * 0.1), tall * 0.115, 1);
    }
    x.fillStyle = lit('#3a2a28');
    disc(x, 0, 0, tall * 0.035);
  },
  sprouted(s: Sprout, dt: number) {
    const { x, now } = stage,
      [px, y] = this.sproutAt(s),
      py = y + 10;
    s.t += dt;
    const e = Math.min(1, s.t * 2.6),
      up = e < 1 ? 1 + Math.sin(e * Math.PI) * 0.35 - (1 - e) * (1 - e) : 1,
      day = (c: string) => blend(c, NIGHT, time().dark * 0.55),
      k = 14 * s.s * Math.max(0.05, up);
    if (s.kind === 'chick') {
      // It hops away over the hill.
      s.u += (s.way! * 26 * dt) / stage.W;
      s.p += dt;
      if (s.u < -0.05 || s.u > 1.05) return sprouts.splice(sprouts.indexOf(s), 1);
      x.save();
      x.translate(px, py - 8 - Math.abs(Math.sin(s.p * 6)) * 11);
      x.scale(s.way!, 1);
      chick(x, 11 * s.s);
      return x.restore();
    }
    x.save();
    x.translate(px, py);
    x.scale(s.flip, 1);
    x.rotate(Math.sin(now * 1.2 + s.p) * 0.05);
    if (s.kind === 'snowman') {
      x.scale(1, Math.max(0.05, up));
      snowman(x, 17 * s.s);
    } else if (s.kind === 'egg') {
      x.translate(0, -k * 0.8);
      x.rotate(Math.sin(now * 2 + s.p) * 0.08);
      egg(x, k * 0.95, day(s.c), day('#ffffff'));
    } else if (s.kind === 'pumpkin') {
      s.glow = mix(s.glow ?? 1, s.on, Math.min(1, dt * 8));
      halo(0, -k * 0.7, k * 3, '255,170,60', 0.3 * s.glow);
      x.translate(0, -k * 0.75);
      pumpkin(x, k, s.glow);
    } else if (s.kind === 'mushroom') {
      x.fillStyle = day('#f3e6d0');
      x.beginPath();
      x.roundRect(-k * 0.24, -k * 0.9, k * 0.48, k, k * 0.2);
      x.fill();
      x.fillStyle = day(s.c);
      x.beginPath();
      x.moveTo(-k, -k * 0.75);
      x.bezierCurveTo(-k * 0.9, -k * 1.9, k * 0.9, -k * 1.9, k, -k * 0.75);
      x.quadraticCurveTo(0, -k * 0.5, -k, -k * 0.75);
      x.fill();
      if (s.c === '#c8443f') {
        x.fillStyle = day('#ffffff');
        for (const [a, b, r] of [
          [-0.45, -1.05, 0.14],
          [0.05, -1.3, 0.16],
          [0.5, -1.02, 0.12],
        ])
          disc(x, a * k, b * k, r * k);
      }
    } else {
      const high = k * 1.9;
      x.strokeStyle = day('#4f8a48');
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(0, 2);
      x.quadraticCurveTo(3, -high * 0.5, 0, -high);
      x.stroke();
      x.save();
      x.translate(2, -high * 0.4);
      x.rotate(-0.6);
      piece(x, 'petal', k * 0.28, day('#5f9a50'));
      x.restore();
      x.translate(0, -high);
      if (s.kind === 'rose') {
        x.fillStyle = day('#d93f63');
        heart(x, k * 0.52);
        x.fillStyle = day('#ff8fa8');
        heart(x, k * 0.26);
      } else {
        x.fillStyle = day(s.c);
        for (let i = 0; i < 6; i++)
          disc(x, Math.cos((i * TAU) / 6) * k * 0.36, Math.sin((i * TAU) / 6) * k * 0.36, k * 0.24);
        x.fillStyle = day('#f2b33e');
        disc(x, 0, 0, k * 0.24);
      }
    }
    x.restore();
  },
  // Lines in the air, after somebody has touched the windmill
  wind(dt: number) {
    if (!(this.gust > 0)) return;
    this.gust -= dt * 0.8;
    const { x, W, H } = stage,
      [px] = this.spot(stand.u);
    x.strokeStyle = `rgba(255,255,255,${0.4 * Math.sin(Math.max(0, this.gust) * Math.PI)})`;
    x.lineWidth = 2;
    x.lineCap = 'round';
    x.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = px - 170 + i * 37 + (1 - this.gust) * W * 0.55,
        b = H * (0.58 + ((i * 37) % 23) / 100);
      x.moveTo(a, b);
      x.bezierCurveTo(a + 40, b - 9, a + 70, b + 9, a + 105, b);
      if (i % 3 === 0) x.bezierCurveTo(a + 128, b - 8, a + 122, b - 24, a + 108, b - 15);
    }
    x.stroke();
  },
};
