// The bottom of the sea. Daylight falls in from above, and at night everything down here glows by itself.
import { stage, burst, prize, ring, layer, near, faint } from './stage.ts';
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
  star,
  pumpkin,
  egg,
  piece,
  PRIZES,
} from './paint.ts';
import type { Point } from './paint.ts';
import { dark, halo } from './light.ts';
import type { Layer } from './stage.ts';
import type { Season, Hour } from './season.ts';
// What the pointer is over
type Hit = {
  sub?: Sub;
  bubble?: Bubble;
  fish?: Fish;
  jelly?: Jelly;
  chest?: Chest;
  octopus?: Octopus;
  crab?: Crab;
  coral?: Coral;
  weed?: Weed;
};
type Drop = { x: number; y: number; c: string; a: number; t: number }; // a present from the submarine
type Small = { x: number; y: number; vx: number; vy: number; p: number };
type Weed = {
  u: number;
  h: number;
  w: number;
  c: string;
  p: number;
  kick: number;
  low: number;
  wide: boolean;
  lean?: number;
};
type Fish = {
  kind: string;
  way: number;
  x: number;
  y: number;
  v: number;
  vx: number;
  vy: number;
  s: number;
  c: string;
  c2: string;
  p: number;
  hot: number;
  turn: number;
  puff: number;
};
type Jelly = {
  x: number;
  y: number;
  s: number;
  c: string;
  p: number;
  push: number;
  glow: number;
};
type Bubble = {
  x: number;
  y: number;
  r: number;
  p: number;
  load: string | null;
  v: number;
};
type Chest = {
  u: number;
  low: number;
  open: number;
  goal: number;
  hot: number;
};
type Octopus = {
  u: number;
  low: number;
  ink: number;
  hot: number;
  blush: number;
  c?: string;
  now?: string;
};
type Sub = {
  x: number;
  y: number;
  way: number;
  hot: number;
  wait: number;
  beam: number;
  on: boolean;
  c?: string;
};
type Coral = {
  u: number;
  s: number;
  kind: number;
  c: string;
  low: number;
  glow: number;
  p: number;
};
type Snow = {
  x: number;
  y: number;
  a: number;
  p: number;
  z: number;
};
type Ray = {
  u: number;
  w: number;
  p: number;
};
type Crab = {
  u: number;
  low: number;
  way: number;
  claw: number;
  hot: number;
};
let back: Layer,
  weeds: Weed[],
  fish: Fish[],
  jellies: Jelly[],
  bubbles: Bubble[],
  chest: Chest,
  octopus: Octopus,
  sub: Sub,
  corals: Coral[],
  snow: Snow[],
  rays: Ray[],
  crab: Crab;
// From the surface to the depth, how much light comes in, and the colour of its rays
const WATER: Record<Hour, { c: string[]; light: number; ray: string }> = {
  night: { c: ['#123a66', '#0a2147', '#050d24'], light: 0.12, ray: '150,180,255' },
  dawn: { c: ['#e59a86', '#4d6fa0', '#122a55'], light: 0.55, ray: '255,190,150' },
  day: { c: ['#6fd6e0', '#2389bf', '#0b3f7c'], light: 1, ray: '255,255,225' },
  dusk: { c: ['#e8825a', '#5a4d8c', '#14204c'], light: 0.45, ray: '255,160,110' },
};
// What the season does to the plants, and what floats down or up
type Year = { weed: string[]; coral: string[]; drift: string | null; ice?: boolean; lights?: boolean; fizz?: number };
const SEA: Record<Season, Year> = {
  winter: { weed: ['#4f8f9a', '#6fb0b8'], coral: ['#bfe3f5', '#8fb8e8', '#e6f3ff'], drift: 'snow', ice: true },
  christmas: {
    weed: ['#2f7f5a', '#3f9a6a'],
    coral: ['#d9534a', '#f4ead6', '#4fae72'],
    drift: 'snow',
    ice: true,
    lights: true,
  },
  newyear: {
    weed: ['#5a6fc0', '#7f8fe0'],
    coral: ['#f2c14e', '#b79bff', '#6fe0dc'],
    drift: 'snow',
    ice: true,
    lights: true,
    fizz: 3,
  },
  valentine: { weed: ['#a04f8a', '#c86f9f'], coral: ['#ff7f9c', '#ffd0da', '#d9617e'], drift: 'heart' },
  spring: { weed: ['#4fa56a', '#8fcf6a'], coral: ['#f7a8b8', '#f7d774', '#c3a6f0'], drift: 'petal' },
  easter: { weed: ['#4fa56a', '#8fcf6a'], coral: ['#f7d774', '#8fd3d8', '#f7a8b8'], drift: 'petal' },
  summer: { weed: ['#3f9a5f', '#6fbf4f'], coral: ['#ff7f5a', '#ffb84d', '#f0608f'], drift: null, fizz: 1.6 },
  autumn: { weed: ['#a5763a', '#c98f3a'], coral: ['#c8553f', '#d9902e', '#8f5a7a'], drift: 'leaf' },
  halloween: { weed: ['#4a3a6f', '#5f4a8a'], coral: ['#6a4a9a', '#f08a2c', '#3f3558'], drift: 'bone' },
};
const unit = () => (stage.phone ? 0.68 : clamp(stage.H / 900, 0.8, 1.35));
const water = () => WATER[stage.time];
const look = () => SEA[stage.season];
const deep = (c: string, far = 0) => blend(c, water().c[2], 0.12 + 0.55 * (1 - water().light) + far);
const floor = (u: number) => stage.H * (0.9 + 0.018 * Math.sin(u * 8 + 2) + 0.01 * Math.sin(u * 21));
const GLOW = ['#6fffe0', '#ff8fd0', '#a99bff', '#ffe27a', '#7fd0ff'];

function paint() {
  const { W, H, season } = stage,
    k = unit(),
    w = water();
  back = layer(W + 80, H, (x) => {
    let g = x.createLinearGradient(0, 0, 0, H);
    w.c.forEach((c, i) => g.addColorStop([0, 0.42, 1][i], c));
    x.fillStyle = g;
    x.fillRect(0, 0, W + 80, H);
    // Rocks in the distance, paler the further they are
    for (const [far, base, high] of [
      [0.62, 0.72, 0.2],
      [0.36, 0.82, 0.15],
    ]) {
      x.fillStyle = blend(blend('#2c4a6a', w.c[2], 0.3), w.c[1], far);
      x.beginPath();
      x.moveTo(0, H);
      for (let i = 0; i <= W + 90; i += 14) {
        const u = i / W + far * 9;
        x.lineTo(i, H * (base - high * Math.abs(Math.sin(u * 5.3) * Math.sin(u * 2.1 + 1)) - 0.02 * Math.sin(u * 23)));
      }
      x.lineTo(W + 80, H);
      x.fill();
    }
    // The wreck of a ship that carried presents
    x.save();
    x.translate(W * 0.86, H * 0.885);
    x.rotate(-0.16);
    x.scale(k * 1.25, k * 1.25);
    const hull = deep('#6a4a3a', 0.2);
    x.fillStyle = hull;
    x.beginPath();
    x.moveTo(-150, -58);
    x.quadraticCurveTo(-120, 24, -40, 30);
    x.lineTo(96, 30);
    x.quadraticCurveTo(136, -10, 142, -84);
    x.lineTo(112, -58);
    x.fill();
    x.strokeStyle = deep('#4a3228', 0.2);
    x.lineWidth = 3;
    for (const v of [-38, -18, 2]) {
      x.beginPath();
      x.moveTo(-140 - v * 0.4, v);
      x.lineTo(128 - v * 0.2, v);
      x.stroke();
    }
    x.fillStyle = w.c[2];
    for (const u of [-90, -50, -10, 30, 70]) disc(x, u, -28, 8);
    box(x, hull, -20, -190, 9, 135);
    box(x, hull, -64, -160, 96, 6);
    shape(
      x,
      deep(season === 'halloween' ? '#e8dcc0' : '#c9b8a0', 0.25),
      [-58, -152],
      [26, -152],
      [16, -92],
      [-6, -104],
      [-24, -84],
      [-50, -98],
    );
    x.restore();
    g = x.createLinearGradient(0, H * 0.86, 0, H);
    g.addColorStop(0, deep('#e6cfa0'));
    g.addColorStop(1, deep('#a98a64', 0.1));
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(0, H);
    for (let i = 0; i <= W + 90; i += 10) x.lineTo(i, floor((i - 40) / W));
    x.lineTo(W + 80, H);
    x.fill();
    for (let i = 0; i < W / 10; i++) {
      const u = Math.random();
      x.fillStyle = alpha(deep(i % 3 ? '#8f7352' : '#fff1d0'), 0.5);
      x.beginPath();
      x.ellipse(u * (W + 80), floor(u) + rnd(8, H * 0.09), rnd(1, 4), rnd(0.8, 2), 0, 0, TAU);
      x.fill();
    }
  });
}
const swim = (kind: string, anywhere?: boolean) => {
  const way = Math.random() < 0.5 ? 1 : -1,
    { W, H } = stage;
  return {
    kind,
    way,
    x: anywhere ? rnd(0, W) : way > 0 ? -80 : W + 80,
    y: rnd(0.16, 0.8) * H,
    v: rnd(24, 54),
    vx: 0,
    vy: 0,
    s: rnd(0.75, 1.3) * (kind === 'big' ? 1.7 : 1),
    c: one(look().coral.concat(['#f2c14e', '#ff8a4d', '#58c9e9'])),
    c2: one(['#ffffff', '#ffe9c2', '#1f3a66']),
    p: rnd(0, 9),
    hot: 0,
    turn: way,
    puff: 0,
  };
};
const bubble = (px: number, py: number, r = rnd(4, 15), load: string | null = null) => ({
  x: px,
  y: py,
  r,
  p: rnd(0, 9),
  load,
  v: rnd(26, 54) + r * 0.8,
});

export const sea = {
  ...({} as { aim: Point; shoal: Small[]; drops?: Drop[] }), // what it remembers between two pictures
  bright: true,
  start() {
    const { W, H, phone } = stage,
      k = unit();
    paint();
    rays = Array.from({ length: 7 }, (_, i) => ({ u: i / 6 + rnd(-0.06, 0.06), w: rnd(0.04, 0.11), p: rnd(0, 9) }));
    weeds = Array.from({ length: phone ? 13 : 34 }, (_, i) => ({
      u: (i + Math.random()) / (phone ? 13 : 34),
      h: rnd(60, 180) * k * (Math.random() < 0.25 ? 1.35 : 1),
      w: rnd(7, 13) * k,
      c: one(look().weed),
      p: rnd(0, 9),
      kick: 0,
      low: rnd(4, 15) * k,
      wide: Math.random() < 0.3,
    })).filter((w) => Math.abs(w.u - (phone ? 0.3 : 0.2)) > 0.055);
    corals = Array.from({ length: phone ? 6 : 13 }, (_, i) => ({
      u: (i + rnd(0.1, 0.9)) / (phone ? 6 : 13),
      s: rnd(0.8, 1.4) * k,
      kind: i % 4,
      c: look().coral[i % 3],
      low: rnd(16, 42) * k,
      glow: 0,
      p: rnd(0, 9),
    })).filter((c) => Math.abs(c.u - (phone ? 0.3 : 0.2)) > 0.05);
    chest = { u: phone ? 0.3 : 0.2, low: 24 * k, open: 0, goal: 0, hot: 0 };
    octopus = { u: phone ? 0.72 : 0.655, low: 20 * k, ink: 0, hot: 0, blush: 0 };
    crab = { u: 0.5, low: 44 * k, way: 1, claw: 0, hot: 0 };
    // Nothing grows in front of the octopus.
    for (const c of corals) if (Math.abs(c.u - octopus.u) * W < 60 * k + 30 * c.s) c.low = Math.min(c.low, 18 * k);
    corals.sort((a, b) => a.low - b.low);
    fish = [
      ...Array.from({ length: phone ? 6 : 13 }, () => swim('fish', true)),
      ...Array.from({ length: phone ? 1 : 3 }, () => swim('big', true)),
      ...Array.from({ length: phone ? 1 : 2 }, () => swim('puffer', true)),
      swim('angler', true),
    ];
    // A shoal that keeps together
    this.shoal = Array.from({ length: phone ? 12 : 26 }, () => ({
      x: rnd(0.1, 0.3) * W,
      y: rnd(0.3, 0.5) * H,
      vx: rnd(-20, 20),
      vy: 0,
      p: rnd(0, 9),
    }));
    this.aim = [W * 0.8, H * 0.4];
    jellies = Array.from({ length: phone ? 2 : 4 }, () => ({
      x: rnd(0.05, 0.95) * W,
      y: rnd(0.2, 0.7) * H,
      s: rnd(20, 34) * k,
      c: one(GLOW),
      p: rnd(0, 9),
      push: 0,
      glow: 0,
    }));
    bubbles = Array.from({ length: phone ? 9 : 20 }, () => bubble(rnd(0, W), rnd(0, H)));
    snow = Array.from({ length: look().drift ? (phone ? 18 : 42) : 0 }, () => ({
      x: rnd(0, W),
      y: rnd(0, H),
      a: rnd(0, TAU),
      p: rnd(0, 9),
      z: rnd(0.6, 1.3),
    }));
    sub = { x: -200, y: H * 0.3, way: 1, hot: 0, wait: rnd(3, 7), beam: 0, on: false };
  },
  paint,
  turned: paint,
  spot(u: number, low = 0): Point {
    return [u * stage.W - stage.view.x * 16, floor(u) + low * 1];
  },
  hit(): Hit | null | undefined {
    const { mouse } = stage,
      k = unit();
    if (sub.on && Math.hypot((mouse.x - sub.x) / 74, (mouse.y - sub.y) / 40) < k) return { sub };
    const b = bubbles.find((q) => near(q.x, q.y, q.r + 9));
    if (b) return { bubble: b };
    const f = fish.find((q) => near(q.x, q.y, 25 * q.s * k));
    if (f) return { fish: f };
    const j = jellies.find((q) => near(q.x, q.y, q.s * 1.4));
    if (j) return { jelly: j };
    let [a, b2] = this.spot(chest.u, chest.low);
    if (near(a, b2 - 26 * k, 48 * k)) return { chest };
    [a, b2] = this.spot(octopus.u, octopus.low);
    if (near(a, b2 - 38 * k, 46 * k)) return { octopus };
    [a, b2] = this.spot(crab.u, crab.low);
    if (near(a, b2 - 8 * k, 26 * k)) return { crab };
    const c = [...corals].reverse().find((q) => {
      const [m, n] = this.spot(q.u, q.low);
      return near(m, n - 26 * q.s, 34 * q.s);
    });
    if (c) return { coral: c };
    const w = weeds.find((q) => {
      const [m, n] = this.spot(q.u, q.low);
      return Math.abs(mouse.x - m) < 16 * k && mouse.y < n && mouse.y > n - q.h;
    });
    return w && { weed: w };
  },
  press() {
    const { mouse } = stage,
      hit: Hit = this.hit() || {},
      k = unit();
    if (hit.bubble) {
      const b = hit.bubble;
      ring(b.x, b.y, '#dff6ff', b.r * 2.4);
      burst(b.x, b.y, 9, ['#dff6ff', '#ffffff'], 0.4);
      if (b.load) prize(b.x, b.y, b.load, 14);
      bubbles.splice(bubbles.indexOf(b), 1);
    } else if (hit.fish) {
      const f = hit.fish;
      if (f.kind === 'puffer') f.puff = 2.6;
      else if (f.kind === 'angler') f.puff = f.puff > 0 ? 0 : 6;
      else {
        f.vx = (f.x < mouse.x ? -1 : 1) * 420;
        f.vy = rnd(-160, 160);
      }
      for (let i = 0; i < 4; i++) bubbles.push(bubble(f.x + rnd(-9, 9), f.y, rnd(3, 8)));
    } else if (hit.jelly) {
      hit.jelly.push = 1;
      hit.jelly.glow = 1;
      ring(hit.jelly.x, hit.jelly.y, hit.jelly.c, hit.jelly.s * 3);
    } else if (hit.chest) {
      chest.goal = chest.goal ? 0 : 1;
      const [a, b] = this.spot(chest.u, chest.low);
      if (chest.goal) {
        burst(a, b - 40 * k, 30, ['#f2c14e', '#ffe9a0', '#ffffff'], 0.8);
        for (let i = 0; i < 6; i++)
          bubbles.push(bubble(a + rnd(-22, 22) * k, b - 36 * k - i * 9, rnd(9, 17), one(Object.keys(PRIZES))));
      }
    } else if (hit.octopus) {
      const [a, b] = this.spot(octopus.u, octopus.low);
      octopus.ink = 1;
      octopus.blush = 1;
      octopus.c = one(['#e0708f', '#f0a03c', '#8f7fe0', '#4fb8a5', '#e0563f'].filter((c) => c !== octopus.c));
      this.scare(a, b - 40 * k, 300);
    } else if (hit.crab) crab.claw = 1.6;
    else if (hit.coral) {
      hit.coral.glow = 1;
      const [a, b] = this.spot(hit.coral.u, hit.coral.low);
      for (let i = 0; i < 5; i++) bubbles.push(bubble(a + rnd(-14, 14), b - 40 * k, rnd(3, 9)));
    } else if (hit.weed) hit.weed.kick = 1;
    else if (hit.sub) {
      sub.beam = 1;
      const g = one(stage.look.gifts);
      for (let i = 0; i < 3; i++) bubbles.push(bubble(sub.x + rnd(-20, 20), sub.y - 34 * k, rnd(6, 13)));
      this.drops = [...(this.drops || []), { x: sub.x, y: sub.y + 20 * k, c: g, a: 0, t: 0 }];
    } else {
      for (let i = 0; i < 7; i++) bubbles.push(bubble(mouse.x + rnd(-12, 12), mouse.y + rnd(-9, 9), rnd(3, 12)));
      this.scare(mouse.x, mouse.y, 240);
    }
    if (bubbles.length > 90) bubbles.splice(0, bubbles.length - 90);
  },
  scare(px: number, py: number, reach: number) {
    for (const f of [...fish, ...this.shoal]) {
      const dx = f.x - px,
        dy = f.y - py,
        d = Math.hypot(dx, dy) || 1;
      if (d > reach) continue;
      f.vx += (dx / d) * (1 - d / reach) * 460;
      f.vy += (dy / d) * (1 - d / reach) * 300;
    }
  },
  draw(dt: number) {
    const { x, W, H, now, view } = stage,
      hit: Hit = this.hit() || {},
      w = water(),
      k = unit();
    x.drawImage(back.c, -40 - view.x * 16, 0, back.w, back.h);
    // Light from above, and the surface
    x.save();
    x.globalCompositeOperation = 'lighter';
    for (const r of rays) {
      const a = (r.u + Math.sin(now * 0.12 + r.p) * 0.05) * W,
        o = (0.05 + 0.13 * w.light) * (0.6 + 0.4 * Math.sin(now * 0.6 + r.p)),
        g = x.createLinearGradient(0, 0, 0, H * 0.85);
      g.addColorStop(0, `rgba(${w.ray},${o})`);
      g.addColorStop(1, `rgba(${w.ray},0)`);
      shape(x, g, [a, 0], [a + r.w * W, 0], [a + r.w * W * 2 + W * 0.12, H * 0.85], [a + W * 0.05, H * 0.85]);
    }
    x.restore();
    this.surface();
    this.drift(dt);
    this.submarine(dt, hit.sub);
    for (const q of weeds) if (q.low < 9 * k) this.weed(q, dt, hit.weed === q);
    for (const j of jellies) this.jelly(j, dt, hit.jelly === j);
    this.swarm(dt);
    for (const f of fish) this.fish(f, dt, hit.fish === f);
    // The weeds grow behind everything that lies on the sand, and in front of the wreck.
    for (const q of weeds) if (q.low >= 9 * k) this.weed(q, dt, hit.weed === q);
    this.drops = (this.drops || []).filter((g) => (g.t += dt) < 9);
    // On the sand, whatever is closer covers what is further back.
    const sand: [number, () => void][] = [
      [octopus.low, () => this.octopus(dt, hit.octopus)],
      [chest.low, () => this.chest(dt, hit.chest)],
      [crab.low, () => this.crab(dt, hit.crab)],
      ...corals.map((c): [number, () => void] => [c.low, () => this.coral(c, dt, hit.coral === c)]),
      ...this.drops.map((g): [number, () => void] => [26 * k, () => this.drop(g, dt)]),
    ];
    for (const [, draw] of sand.sort((a, b) => a[0] - b[0])) draw();
    this.bubbles(dt, hit.bubble);
  },
  // A present that the submarine let go
  drop(g: Drop, dt: number) {
    const { x, W } = stage,
      k = unit(),
      low = floor(g.x / W) + 26 * k;
    g.y = Math.min(low, g.y + 60 * dt);
    x.save();
    x.globalAlpha = Math.min(1, 9 - g.t);
    x.translate(g.x + (g.y < low ? Math.sin(g.t * 2) * 9 : 0), g.y);
    x.rotate(g.y < low ? Math.sin(g.t * 2) * 0.2 : 0);
    gift(x, 32 * k, deep(g.c));
    x.restore();
  },
  surface() {
    const { x, W, H, now } = stage,
      { ice, fizz } = look(),
      w = water();
    if (ice) {
      // Ice floes, seen from below
      x.fillStyle = blend('#eaf6ff', w.c[0], 0.25 + 0.4 * (1 - w.light));
      for (let i = 0; i < 7; i++) {
        const a = ((i * 0.171 + now * 0.002) % 1.15) * W - W * 0.08,
          l = W * (0.09 + ((i * 37) % 11) / 160);
        x.beginPath();
        x.moveTo(a, -2);
        x.lineTo(a + l, -2);
        x.lineTo(a + l * 0.93, H * 0.018);
        x.lineTo(a + l * 0.6, H * (0.03 + (i % 3) * 0.008));
        x.lineTo(a + l * 0.24, H * 0.024);
        x.lineTo(a + l * 0.05, H * 0.012);
        x.fill();
      }
      return;
    }
    x.fillStyle = `rgba(255,255,255,${0.07 + 0.16 * w.light})`;
    for (const [s, h, v] of [
      [0.9, 0.026, 0.5],
      [1.7, 0.017, -0.8],
    ]) {
      x.beginPath();
      x.moveTo(0, 0);
      for (let i = 0; i <= W + 20; i += 20)
        x.lineTo(i, H * h * (1 + 0.5 * Math.sin((i / 90) * s + now * v * 2) + 0.3 * Math.sin((i / 37) * s - now * v)));
      x.lineTo(W, 0);
      x.fill();
    }
    if (fizz && bubbles.length < 60 && Math.random() < 0.03 * fizz) bubbles.push(bubble(rnd(0, W), H + 10));
  },
  drift(dt: number) {
    const { x, W, H, now, mouse } = stage,
      kind = look().drift;
    for (const f of snow) {
      const up = kind === 'heart' ? -1 : 1;
      f.y += up * 16 * f.z * dt;
      f.x += (Math.sin(now * 0.5 + f.p) * 9 + (near(f.x, f.y, 110) ? mouse.vx * 0.3 : 0)) * dt;
      f.a += dt * 0.4;
      if (f.y > H * 0.93) f.y = -8;
      if (f.y < -10) f.y = H * 0.93;
      x.save();
      x.translate(f.x, f.y);
      x.globalAlpha = 0.55;
      if (kind === 'snow') {
        x.fillStyle = '#eaf4ff';
        disc(x, 0, 0, 1.7 * f.z);
      } else if (kind === 'bone') {
        x.rotate(f.a);
        x.scale(f.z * 0.8, f.z * 0.8);
        box(x, '#e8e0d0', -6, -1.3, 12, 2.6);
        for (const [a, b] of [
          [-6, -2],
          [-6, 2],
          [6, -2],
          [6, 2],
        ])
          disc(x, a, b, 2.1);
      } else {
        if (kind !== 'heart') x.rotate(f.a);
        const c = ({ heart: '#ff8fae', petal: '#fbd0de', leaf: '#d9902e' } as Record<string, string>)[kind!];
        piece(x, kind!, 3.6 * f.z, blend(c, water().c[1], 0.2));
      }
      x.restore();
    }
  },
  weed(q: Weed, dt: number, hot: boolean) {
    const { x, now, mouse } = stage,
      [a, b] = this.spot(q.u, q.low),
      pull = near(a, b - q.h * 0.6, 120) ? clamp(mouse.vx * 0.04, -34, 34) : 0;
    q.lean = mix(q.lean || 0, pull, Math.min(1, dt * 4));
    q.kick = Math.max(0, q.kick - dt * 0.7);
    const c = deep(blend(q.c, '#ffffff', hot ? 0.2 : 0)),
      s = (t: number) =>
        (Math.sin(now * 1.1 + q.p + t * 3) * 13 + Math.sin(now * 13 + t * 5) * q.kick * 17) * t + q.lean! * t * t * 2.4;
    const N = 9,
      side = (f: number) =>
        Array.from({ length: N + 1 }, (_, i): Point => {
          const t = i / N;
          return [
            a + s(t) + f * q.w * 0.5 * (1 - t) * (q.wide ? 1.7 : 1) * (1 + 0.35 * Math.sin(i * 2.1)),
            b - q.h * t,
          ];
        });
    shape(x, c, ...side(-1), ...side(1).reverse());
    if (look().lights)
      for (let i = 2; i < N; i += 2) {
        const t = i / N,
          l = 0.5 + 0.5 * Math.sin(now * 2.4 + i + q.p),
          col = ['#ff8a7a', '#ffe08a', '#8fe8a5', '#8fc8ff'][(i / 2 + Math.floor(q.p)) % 4];
        x.fillStyle = alpha(col, 0.3 * l);
        disc(x, a + s(t), b - q.h * t, 8);
        x.fillStyle = blend(col, '#ffffff', 0.3 * l);
        disc(x, a + s(t), b - q.h * t, 2.7);
      }
  },
  coral(c: Coral, dt: number, hot: boolean) {
    const { x, now, season } = stage,
      [a, b] = this.spot(c.u, c.low);
    c.glow = Math.max(0, c.glow - dt * 0.4);
    const shine = Math.max(c.glow, dark() ? 0.3 + 0.2 * Math.sin(now + c.p) : 0, hot ? 0.5 : 0),
      col = blend(deep(c.c), c.c, shine);
    if (shine > 0.05) halo(a, b - 26 * c.s, 70 * c.s, blend(c.c, '#ffffff', 0.2).slice(4, -1), 0.3 * shine);
    x.save();
    x.translate(a, b);
    x.scale(c.s, c.s);
    if (season === 'easter' && c.kind === 1) {
      // Somebody hid eggs in the sand.
      x.translate(0, -14);
      x.rotate(-0.12);
      egg(x, 19, col, blend(deep('#ffffff'), '#ffffff', shine));
    } else if (season === 'halloween' && c.kind === 1) {
      x.translate(0, -15);
      pumpkin(x, 20, dark() || c.glow ? 0.7 + shine * 0.3 : 0.15);
    } else if (c.kind === 0) {
      x.strokeStyle = col;
      x.lineCap = 'round';
      const arm = (l: number, w: number, t: number, n: number) => {
        x.save();
        x.rotate(t);
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(0, -l);
        x.stroke();
        x.translate(0, -l);
        if (n) for (const f of [-0.55, 0.5]) arm(l * 0.72, w * 0.76, f, n - 1);
        x.restore();
      };
      arm(23, 10, Math.sin(now * 0.6 + c.p) * 0.03, 2);
    } else if (c.kind === 1) {
      x.fillStyle = col;
      x.beginPath();
      x.arc(0, 0, 27, Math.PI, 0);
      x.fill();
      x.strokeStyle = blend(col, '#1a1030', 0.25);
      x.lineWidth = 2;
      for (const r of [20, 13, 6]) {
        x.beginPath();
        x.arc(0, 0, r, Math.PI, 0);
        x.stroke();
      }
    } else if (c.kind === 2) {
      for (let i = -3; i < 4; i++) {
        const t = i * 0.24 + Math.sin(now * 1.4 + c.p + i) * 0.09;
        x.save();
        x.rotate(t);
        box(x, i % 2 ? col : blend(col, '#ffffff', 0.18), -4.5, -34 + Math.abs(i) * 3, 9, 36, 4.5);
        x.restore();
      }
    } else {
      for (const [u, h] of [
        [-15, 26],
        [0, 42],
        [14, 31],
      ]) {
        box(x, col, u - 7, -h, 14, h + 2, [7, 7, 0, 0]);
        x.fillStyle = blend(col, '#0a1430', 0.5);
        x.beginPath();
        x.ellipse(u, -h + 3, 4.6, 2.4, 0, 0, TAU);
        x.fill();
      }
    }
    x.restore();
  },
  jelly(j: Jelly, dt: number, hot: boolean) {
    const { x, now, H, W } = stage,
      beat = Math.sin(now * 2 + j.p),
      w = water();
    j.push = Math.max(0, j.push - dt * 0.6);
    j.glow = Math.max(0, j.glow - dt * 0.4);
    j.y -= (Math.max(0, beat) * 24 + j.push * 150 - 9) * dt;
    j.x += Math.sin(now * 0.3 + j.p) * 9 * dt;
    if (j.y < -60) Object.assign(j, { y: H * 0.85, x: rnd(0.04, 0.96) * W });
    if (j.y > H * 0.82) j.y = H * 0.82;
    const s = j.s,
      o = Math.max(1 - w.light, j.glow, hot ? 0.5 : 0.15),
      wide = 1 - 0.12 * beat;
    halo(j.x, j.y, s * 3, blend(j.c, '#ffffff', 0.1).slice(4, -1), 0.4 * o);
    x.save();
    x.globalAlpha = faint(j.x, j.y);
    x.translate(j.x, j.y);
    x.strokeStyle = alpha(j.c, 0.55);
    x.lineCap = 'round';
    for (let i = -3; i < 4; i++) {
      x.lineWidth = i % 2 ? 1.6 : 3;
      x.beginPath();
      x.moveTo(i * s * 0.25 * wide, 0);
      for (let t = 1; t < 6; t++)
        x.lineTo(
          i * s * 0.25 * wide + Math.sin(now * 2 - t * 0.8 + i + j.p) * s * 0.07 * t,
          t * s * 0.34 * (1 + 0.1 * beat),
        );
      x.stroke();
    }
    x.fillStyle = alpha(blend(j.c, '#ffffff', 0.2), 0.7);
    x.beginPath();
    x.moveTo(-s * wide, 0);
    x.bezierCurveTo(-s * wide, -s * 1.35, s * wide, -s * 1.35, s * wide, 0);
    for (let i = 3; i >= -3; i--)
      x.quadraticCurveTo((i + 0.5) * s * 0.286 * wide, s * 0.17, i * s * 0.286 * wide - s * 0.14, 0);
    x.fill();
    x.fillStyle = '#ffffff70';
    x.beginPath();
    x.ellipse(-s * 0.36, -s * 0.55, s * 0.12, s * 0.24, 0.6, 0, TAU);
    x.fill();
    if (stage.season === 'valentine') {
      x.fillStyle = '#ffffffa0';
      x.translate(s * 0.1, -s * 0.42);
      heart(x, s * 0.27);
    }
    x.restore();
  },
  swarm(dt: number) {
    const { x, W, H, now, mouse } = stage,
      all = this.shoal,
      k = unit(),
      cx = all.reduce((s, f) => s + f.x, 0) / all.length,
      cy = all.reduce((s, f) => s + f.y, 0) / all.length;
    if (Math.hypot(cx - this.aim[0], cy - this.aim[1]) < 90 || Math.random() < dt * 0.08)
      this.aim = [rnd(0.05, 0.95) * W, rnd(0.15, 0.75) * H];
    const c = blend(deep(look().coral[0]), look().coral[0], 0.4);
    for (const f of all) {
      f.vx += ((this.aim[0] - f.x) * 0.1 + (cx - f.x) * 0.5 + Math.sin(now * 2 + f.p) * 26) * dt;
      f.vy += ((this.aim[1] - f.y) * 0.1 + (cy - f.y) * 0.6 + Math.cos(now * 1.7 + f.p * 2) * 26) * dt;
      const d = Math.hypot(f.x - mouse.x, f.y - mouse.y);
      if (d < 100) {
        f.vx += ((f.x - mouse.x) / d) * 900 * dt;
        f.vy += ((f.y - mouse.y) / d) * 900 * dt;
      }
      const v = Math.hypot(f.vx, f.vy) || 1,
        top = 120;
      if (v > top) {
        f.vx *= 1 - (1 - top / v) * Math.min(1, dt * 3);
        f.vy *= 1 - (1 - top / v) * Math.min(1, dt * 3);
      }
      f.x += f.vx * dt;
      f.y = clamp(f.y + f.vy * dt, H * 0.05, H * 0.86);
      x.save();
      x.translate(f.x, f.y);
      x.scale(f.vx < 0 ? -k : k, k);
      x.rotate(clamp(f.vy / 160, -0.6, 0.6));
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(9, 0);
      x.quadraticCurveTo(1, -5.5, -6, 0);
      x.lineTo(-11, -4 + Math.sin(now * 12 + f.p) * 1.5);
      x.lineTo(-11, 4 + Math.sin(now * 12 + f.p) * 1.5);
      x.lineTo(-6, 0);
      x.quadraticCurveTo(1, 5.5, 9, 0);
      x.fill();
      x.fillStyle = '#101a30';
      disc(x, 5, -0.8, 0.9);
      x.restore();
    }
  },
  fish(f: Fish, dt: number, hot: boolean) {
    const { x, W, H, now, season } = stage,
      k = unit() * f.s;
    f.hot = mix(f.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    f.vx *= 1 - Math.min(1, dt * 1.5);
    f.vy *= 1 - Math.min(1, dt * 1.5);
    if (Math.abs(f.vx) > 90) f.way = Math.sign(f.vx);
    f.turn = mix(f.turn, f.way, Math.min(1, dt * 6));
    f.x += (f.v * f.way * (f.puff > 0 && f.kind === 'puffer' ? 0.2 : 1) + f.vx) * dt;
    f.y = clamp(f.y + (Math.sin(now * 0.9 + f.p) * 9 + f.vy) * dt, H * 0.07, H * 0.85);
    f.puff -= dt;
    if (f.x < -90 || f.x > W + 90) Object.assign(f, swim(f.kind));
    const c = blend(deep(f.c), f.c, 0.35 + f.hot * 0.4),
      c2 = deep(f.c2),
      wag = Math.sin(now * 8 * (1 + Math.abs(f.vx) / 200) + f.p);
    x.save();
    x.globalAlpha = faint(f.x, f.y);
    x.translate(f.x, f.y);
    x.scale(f.turn * k, k);
    if (f.kind === 'angler') {
      // It brings its own lamp.
      const lamp = dark() || f.puff > 0 ? 1 : 0.25,
        l = lamp * (0.8 + 0.2 * Math.sin(now * 5));
      halo(33, -25, 70, season === 'halloween' ? '255,150,50' : '160,255,220', 0.6 * l);
      x.strokeStyle = deep('#5a5078');
      x.lineWidth = 2.4;
      x.beginPath();
      x.moveTo(4, -16);
      x.quadraticCurveTo(20, -42, 33, -26);
      x.stroke();
      x.fillStyle = season === 'halloween' ? '#ffb45a' : '#d4fff0';
      disc(x, 33, -25, 4.4);
      const body = deep('#6a5a8f');
      shape(x, body, [-22, 0], [-38, -12 + wag * 4], [-34, 0], [-38, 12 + wag * 4]);
      x.fillStyle = body;
      x.beginPath();
      x.ellipse(0, 0, 26, 19, 0, 0, TAU);
      x.fill();
      x.fillStyle = '#0a0f22';
      x.beginPath();
      x.moveTo(26, -3);
      x.quadraticCurveTo(12, 3, 7, 11);
      x.quadraticCurveTo(18, 17, 25, 6);
      x.fill();
      for (const [a, b] of [
        [21, -1],
        [16, 1.5],
        [11, 5],
      ])
        shape(x, '#f4f1ea', [a, b], [a + 3.4, b - 1.4], [a + 2.6, b + 5]);
      x.fillStyle = '#ffffff';
      disc(x, 10, -8, 4.4);
      x.fillStyle = '#101a30';
      disc(x, 11.4, -8, 2.1);
    } else if (f.kind === 'puffer') {
      const s = f.puff > 0 ? Math.min(1, f.puff * 3, (2.6 - f.puff) * 6) : 0,
        r = 13 + s * 13;
      if (s > 0.1) {
        x.fillStyle = deep('#b98a3a');
        for (let i = 0; i < 14; i++) {
          x.save();
          x.rotate((i / 14) * TAU);
          shape(x, x.fillStyle, [-2.6, -r + 2], [0, -r - 7 * s], [2.6, -r + 2]);
          x.restore();
        }
      }
      shape(x, c, [-r + 2, 0], [-r - 9, -7 + wag * 3], [-r - 9, 7 + wag * 3]);
      x.fillStyle = blend(deep('#f2c14e'), '#f2c14e', 0.4);
      x.beginPath();
      x.ellipse(0, 0, r * 1.12, r, 0, 0, TAU);
      x.fill();
      x.fillStyle = deep('#fff6e0');
      x.beginPath();
      x.ellipse(1, r * 0.4, r * 0.85, r * 0.5, 0, 0, TAU);
      x.fill();
      x.fillStyle = '#ffffff';
      disc(x, r * 0.5, -r * 0.28, 3.7);
      x.fillStyle = '#101a30';
      disc(x, r * 0.58, -r * 0.28, 2);
    } else {
      const big = f.kind === 'big';
      shape(x, c, [-16, 0], [-31, -13 + wag * 4], [-26, wag * 2], [-31, 13 + wag * 4]);
      shape(x, blend(c, '#0a1430', 0.15), [-9, -9], [2, -21], [11, -9]);
      shape(x, blend(c, '#0a1430', 0.15), [-6, 9], [-2, 18], [6, 9]);
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(24, 1);
      x.bezierCurveTo(14, -17, -10, -16, -18, 0);
      x.bezierCurveTo(-10, 16, 14, 16, 24, 1);
      x.fill();
      x.save();
      x.clip();
      x.fillStyle = c2;
      if (season === 'halloween' && !big) {
        // Only the bones of it
        x.fillRect(-16, -1, 24, 2);
        for (let i = -12; i < 8; i += 5) x.fillRect(i, -8 + Math.abs(i) * 0.3, 1.8, 16 - Math.abs(i) * 0.6);
      } else {
        x.fillRect(5, -18, 4.4, 36);
        x.fillRect(-8, -18, 4.4, 36);
      }
      x.restore();
      x.fillStyle = blend(c, '#ffffff', 0.22);
      x.beginPath();
      x.ellipse(0, 4, 6, 3.4, 0.5 + wag * 0.3, 0, TAU);
      x.fill();
      x.fillStyle = '#ffffff';
      disc(x, 14, -3.4, 3.5);
      x.fillStyle = '#101a30';
      disc(x, 15, -3.4, 1.8);
      this.hat(f, big);
    }
    x.restore();
  },
  // The bigger fish dress up.
  hat(f: Fish, big: boolean) {
    if (!big) return;
    const { x, season } = stage;
    x.save();
    x.translate(9, -12);
    x.rotate(0.24);
    if (season === 'christmas') {
      shape(x, '#d9534a', [-9, 0], [-13, -16], [8, -1]);
      box(x, '#ffffff', -10, -3, 20, 5, 2.5);
      x.fillStyle = '#ffffff';
      disc(x, -13, -16, 3.2);
    } else if (season === 'halloween') {
      box(x, '#3a2358', -13, -2, 26, 3, 1.5);
      shape(x, '#3a2358', [-8, -1], [-2, -19], [8, -1]);
      box(x, '#f08a2c', -7, -5, 14, 3);
    } else if (season === 'newyear') {
      shape(x, '#f2c14e', [-8, 1], [0, -18], [8, 1]);
      x.fillStyle = '#ff7f9c';
      disc(x, 0, -18, 3);
    } else if (season === 'winter') {
      box(x, '#58a9c9', -10, -9, 20, 10, [9, 9, 2, 2]);
      box(x, '#ffffff', -11, -2, 22, 4, 2);
      x.fillStyle = '#ffffff';
      disc(x, 0, -11, 3.4);
    } else if (season === 'summer') {
      box(x, '#1c2033', -1, 5, 12, 6.4, 3);
      box(x, '#1c2033', -9, 6.4, 9, 1.8);
    } else if (season === 'easter') {
      for (const t of [-0.3, 0.2]) {
        x.fillStyle = '#ffffff';
        x.beginPath();
        x.ellipse(t * 14, -9, 3, 10, t, 0, TAU);
        x.fill();
        x.fillStyle = '#f7a8b8';
        x.beginPath();
        x.ellipse(t * 14, -8, 1.3, 7, t, 0, TAU);
        x.fill();
      }
    } else if (season === 'valentine') {
      x.fillStyle = '#ff5f86';
      x.translate(0, -8);
      heart(x, 6);
    } else if (season === 'spring') {
      x.fillStyle = '#ffffff';
      for (let i = 0; i < 6; i++) disc(x, Math.cos(i * 1.047) * 5, -4 + Math.sin(i * 1.047) * 5, 3.2);
      x.fillStyle = '#f2b33e';
      disc(x, 0, -4, 3);
    } else {
      box(x, '#c8553f', -20, 13, 13, 5, 2);
      box(x, '#e8a93a', -18, 13, 4, 15, 2);
    }
    x.restore();
  },
  chest(dt: number, hot: Chest | undefined) {
    const { x, now } = stage,
      k = unit(),
      [a, b] = this.spot(chest.u, chest.low);
    chest.hot = mix(chest.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    chest.open = mix(chest.open, chest.goal, Math.min(1, dt * 6));
    const o = Math.max(chest.open, chest.hot * 0.14),
      wood = deep('#9a6238'),
      gold = blend(deep('#f2c14e'), '#f2c14e', 0.4);
    halo(a, b - 40 * k, 120 * k, '255,214,110', 0.55 * chest.open);
    x.save();
    x.translate(a, b);
    x.scale(k, k);
    box(x, deep('#4a2f22'), -36, -42, 72, 20);
    if (o > 0.05) {
      for (let i = 0; i < 9; i++) {
        x.fillStyle = i % 3 ? '#ffd65a' : '#ff8fae';
        disc(x, -28 + i * 7, -36 - Math.sin((i / 8) * Math.PI) * 9 * o, 6);
      }
      x.fillStyle = '#ffffff';
      x.save();
      x.translate(-14, -46 * o);
      star(x, 3 + 2 * Math.sin(now * 5));
      x.restore();
    }
    box(x, wood, -40, -30, 80, 34, 4);
    for (const u of [-34, 26]) box(x, gold, u, -30, 8, 34);
    x.save();
    x.translate(-40, -30);
    x.rotate(-o * 1.05);
    x.fillStyle = blend(wood, '#ffffff', 0.08);
    x.beginPath();
    x.moveTo(0, 0);
    x.bezierCurveTo(0, -30, 80, -30, 80, 0);
    x.fill();
    x.fillStyle = gold;
    x.fillRect(6, -15, 8, 15);
    x.fillRect(66, -15, 8, 15);
    box(x, gold, 32, -7, 16, 13, 3);
    x.fillStyle = '#4a2f22';
    disc(x, 40, -2, 2.4);
    x.fillRect(39, -2, 2, 6);
    x.restore();
    x.restore();
  },
  octopus(dt: number, hot: Octopus | undefined) {
    const { x, now, mouse } = stage,
      o = octopus,
      k = unit() * (1 + o.hot * 0.05),
      [a, b] = this.spot(o.u, o.low);
    o.hot = mix(o.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    o.c ||= '#e0708f';
    o.now = blend(o.now || o.c, o.c, Math.min(1, dt * 4));
    o.ink = Math.max(0, o.ink - dt * 0.35);
    o.blush = Math.max(0, o.blush - dt * 0.6);
    const c = blend(deep(o.now), o.now, 0.35);
    if (o.ink) {
      x.fillStyle = `rgba(20,16,50,${0.5 * o.ink})`;
      for (let i = 0; i < 9; i++) {
        const t = 1 - o.ink,
          q = i * 0.7;
        disc(
          x,
          a + Math.cos(q) * (20 + 100 * t) * k,
          b - 40 * k + Math.sin(q * 1.3) * (12 + 60 * t) * k,
          (18 + 34 * t) * k,
        );
      }
    }
    x.save();
    x.translate(a, b - o.blush * 12 * Math.abs(Math.sin(now * 9)));
    x.scale(k, k);
    x.strokeStyle = c;
    x.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const f = i - 2.5,
        s = Math.sin(now * 1.6 + i * 1.3) * 6;
      x.lineWidth = 9 - Math.abs(f);
      x.beginPath();
      x.moveTo(f * 7, -22);
      x.bezierCurveTo(f * 13, -2, f * 19 + s, 7, f * 22 + s, -5 - Math.abs(s));
      x.stroke();
    }
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(-23, -20);
    x.bezierCurveTo(-32, -76, 32, -76, 23, -20);
    x.quadraticCurveTo(0, -8, -23, -20);
    x.fill();
    x.fillStyle = alpha('#ffffff', 0.2);
    disc(x, -13, -56, 5);
    const lx = clamp((mouse.x - a) / 160, -1, 1) * 2.6,
      ly = clamp((mouse.y - b) / 160, -1, 1) * 2;
    for (const f of [-1, 1]) {
      x.fillStyle = '#ffffff';
      disc(x, f * 9, -36, 6.6);
      x.fillStyle = '#101a30';
      disc(x, f * 9 + (mouse.x > -900 ? lx : 0), -36 + (mouse.x > -900 ? ly : 0), 3.2);
      x.fillStyle = alpha('#ff7f9c', 0.3 + 0.5 * o.blush);
      disc(x, f * 16, -27, 3.6);
    }
    x.strokeStyle = '#101a30';
    x.lineWidth = 2;
    x.beginPath();
    x.arc(0, -29, 4.6, 0.3, Math.PI - 0.3);
    x.stroke();
    x.restore();
  },
  crab(dt: number, hot: Crab | undefined) {
    const { x, W, now } = stage,
      k = unit() * 0.95;
    crab.claw = Math.max(0, crab.claw - dt);
    const fast = crab.claw ? 4 : near(...this.spot(crab.u, crab.low), 90) ? 2.4 : 1;
    crab.u += (crab.way * 15 * fast * dt) / W;
    if (crab.u > 0.58) crab.way = -1;
    if (crab.u < 0.36) crab.way = 1;
    const [a, b] = this.spot(crab.u, crab.low),
      c = blend(deep('#e8593f'), '#e8593f', hot ? 0.7 : 0.35),
      s = Math.sin(now * 9 * fast);
    x.save();
    x.translate(a, b - Math.abs(s) * 1.5);
    x.scale(k, k);
    x.strokeStyle = c;
    x.lineWidth = 3;
    x.lineCap = 'round';
    x.beginPath();
    for (const f of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        x.moveTo(f * 11, -5);
        x.lineTo(f * (19 + i * 3), -7 + i * 2);
        x.lineTo(f * (21 + i * 3) + s * (i % 2 ? 2 : -2), 3);
      }
      x.moveTo(f * 12, -11);
      x.lineTo(f * 21, -18 - crab.claw * 7);
    }
    x.moveTo(-5, -14);
    x.lineTo(-6, -21);
    x.moveTo(5, -14);
    x.lineTo(6, -21);
    x.stroke();
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(0, -8, 16, 9.5, 0, 0, TAU);
    x.fill();
    for (const f of [-1, 1]) {
      const o = 0.3 + 0.35 * Math.abs(Math.sin(now * (crab.claw ? 14 : 2)));
      x.beginPath();
      x.moveTo(f * 22, -20 - crab.claw * 7);
      x.arc(f * 22, -22 - crab.claw * 7, 7.5, -TAU / 4 + o, -TAU / 4 - o + TAU);
      x.fill();
      x.fillStyle = '#ffffff';
      disc(x, f * 6, -22, 3);
      x.fillStyle = '#101a30';
      disc(x, f * 6 + crab.way, -22, 1.5);
      x.fillStyle = c;
    }
    x.restore();
  },
  submarine(dt: number, hot: Sub | undefined) {
    const { x, W, H, now, look: l } = stage,
      k = unit();
    if (!sub.on) {
      if ((sub.wait -= dt) > 0) return;
      const way = Math.random() < 0.5 ? 1 : -1;
      Object.assign(sub, { on: true, way, x: way > 0 ? -120 : W + 120, y: rnd(0.12, 0.62) * H, c: one(l.gifts) });
    }
    sub.hot = mix(sub.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    sub.beam = Math.max(0, sub.beam - dt * 0.4);
    sub.x += sub.way * 44 * (1 - 0.5 * sub.hot) * dt;
    if (sub.x < -140 || sub.x > W + 140) Object.assign(sub, { on: false, wait: rnd(8, 18) });
    if (Math.random() < dt * 5) bubbles.push(bubble(sub.x - sub.way * 74 * k, sub.y + 4, rnd(2, 6)));
    x.save();
    x.translate(sub.x, sub.y + Math.sin(now) * 6);
    x.scale(sub.way * k * (1 + sub.hot * 0.06), k * (1 + sub.hot * 0.06));
    if (dark() || sub.beam) {
      const g = x.createLinearGradient(60, 0, 250, 0);
      g.addColorStop(0, `rgba(255,240,180,${0.4 + 0.3 * sub.beam})`);
      g.addColorStop(1, 'rgba(255,240,180,0)');
      shape(x, g, [58, 4], [250, -44], [250, 66], [58, 14]);
    }
    const c = blend(deep(sub.c!), sub.c!, 0.45);
    for (const f of [-1, 1]) {
      x.save();
      x.translate(-66, 4);
      x.scale(1, Math.sin(now * 16) * f);
      x.fillStyle = deep('#c9cfdf');
      x.beginPath();
      x.ellipse(0, 9, 3.4, 11, 0, 0, TAU);
      x.fill();
      x.restore();
    }
    box(x, blend(c, '#0a1430', 0.2), -14, -40, 32, 22, 6);
    x.strokeStyle = blend(c, '#0a1430', 0.2);
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(4, -38);
    x.lineTo(4, -56);
    x.lineTo(16, -56);
    x.stroke();
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(0, 4, 64, 26, 0, 0, TAU);
    x.fill();
    // Wrapped with a ribbon, like a present
    const r = deep('#fff4d6');
    x.save();
    x.clip();
    box(x, r, -30, -30, 9, 70);
    x.fillStyle = '#ffffff26';
    x.fillRect(-64, -24, 128, 12);
    x.restore();
    for (const u of [-4, 20, 44]) {
      x.fillStyle = deep('#c9cfdf');
      disc(x, u, 2, 9.4);
      x.fillStyle = dark() ? '#ffe2a0' : '#bfe9f7';
      disc(x, u, 2, 6.8);
    }
    x.restore();
  },
  bubbles(dt: number, hot: Bubble | undefined) {
    const { x, H, W, now, season } = stage;
    if (bubbles.length < (stage.phone ? 9 : 20)) bubbles.push(bubble(rnd(0, W), H + 14));
    bubbles = bubbles.filter((b) => (b.y -= b.v * dt) > -20);
    for (const b of bubbles) {
      b.x += Math.sin(now * 1.8 + b.p) * 13 * dt;
      const r = b.r * (hot === b ? 1.18 : 1);
      x.fillStyle = 'rgba(210,240,255,.13)';
      x.strokeStyle = 'rgba(225,246,255,.6)';
      x.lineWidth = 1.3;
      if (b.load || (season === 'valentine' && b.r > 9)) {
        x.save();
        x.translate(b.x, b.y);
        x.fillStyle = b.load ? '#ffe08a' : '#ff8faea0';
        b.load ? PRIZES[b.load](x, r * 0.55) : heart(x, r * 0.5);
        x.restore();
        x.fillStyle = 'rgba(210,240,255,.13)';
      }
      x.beginPath();
      x.arc(b.x, b.y, r, 0, TAU);
      x.fill();
      x.stroke();
      x.fillStyle = 'rgba(255,255,255,.75)';
      disc(x, b.x - r * 0.36, b.y - r * 0.38, r * 0.17);
    }
  },
};
