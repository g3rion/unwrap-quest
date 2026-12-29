// The place where presents come from. Toys drop onto a belt, a machine wraps them, and at the other end they fly away.
import { stage, burst, prize, puff, spark, ring, layer, near } from './stage.ts';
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
  chick,
  snowman,
  piece,
  TOYS,
  CARRIERS,
  COLOURS,
} from './paint.ts';
import type { Ctx } from './paint.ts';
import { beam, cone, dark, halo, lit, pale, time } from './light.ts';
import type { Layer } from './stage.ts';
// What the pointer is over
type Hit = {
  thing?: Thing;
  bot?: Bot;
  fly?: Flying;
  lever?: boolean;
  box?: boolean;
  gear?: Gear;
  lamp?: Lamp;
  valve?: boolean;
  window?: boolean;
};
type Place = { x: number; y: number; s: number };
type Win = {
  x: number;
  y: number;
  w: number;
  h: number;
};
type Fall = {
  x: number;
  y: number;
  z: number;
  a: number;
};
type Thing = {
  x: number;
  h: number;
  vh: number;
  kind: string;
  c: string;
  done: boolean;
  a: number;
  hot: number;
  lid: number;
  s: number;
  spin?: number;
  gone?: boolean;
};
type Gear = {
  x: number;
  y: number;
  r: number;
  n: number;
  way: number;
  hot: number;
  i: number;
};
type Bot = {
  i: number;
  x: number;
  way: number;
  hot: number;
  jump: number;
  hi: number;
  hat: number;
  v: number;
  p: number;
  wait: number;
};
type Lamp = {
  x: number;
  y: number;
  on: boolean;
  l: number;
  a: number;
  v: number;
  s: number;
};
type Flying = {
  x: number;
  y: number;
  c: string;
  by: string;
  t: number;
  p: number;
};
let back: Layer,
  view: Layer,
  win: Win,
  falls: Fall[],
  things: Thing[],
  gears: Gear[],
  bots: Bot[],
  u: number,
  belt: number,
  ground: number,
  speed: number,
  lever: number,
  run: number,
  next: number,
  wrap: number,
  lamps: Lamp[],
  steam: number,
  flying: Flying[];
let veil: HTMLCanvasElement, veiled: Ctx | null, press: number;
const HALL = {
  winter: { wall: '#4d6f8c', paint: '#58a9c9', trim: '#e8f2fa', sign: 'snow' },
  christmas: { wall: '#6b3a40', paint: '#2f7f5a', trim: '#f4ead6', sign: 'tree' },
  newyear: { wall: '#3c3f6d', paint: '#8f7fe0', trim: '#f2c14e', sign: 'star' },
  valentine: { wall: '#9a5470', paint: '#e8607f', trim: '#ffe0e6', sign: 'heart' },
  spring: { wall: '#5f8f78', paint: '#f29ab2', trim: '#fff3d8', sign: 'flower' },
  easter: { wall: '#7e8fb8', paint: '#c3a6f0', trim: '#fff3cf', sign: 'egg' },
  summer: { wall: '#3d8698', paint: '#f2a03c', trim: '#fff6e0', sign: 'sun' },
  autumn: { wall: '#7d553e', paint: '#c8693f', trim: '#f0d3a0', sign: 'leaf' },
  halloween: { wall: '#453861', paint: '#6f4fb0', trim: '#f08a2c', sign: 'pumpkin' },
};
// What goes into the presents
const GOODS = {
  winter: ['snowball', 'man', 'rocket'],
  christmas: ['bauble', 'bear', 'ball'],
  newyear: ['rocket', 'bauble', 'ball'],
  valentine: ['heart', 'bear', 'heart'],
  spring: ['duck', 'ball', 'flower'],
  easter: ['egg', 'duck', 'egg'],
  summer: ['beachball', 'duck', 'ball'],
  autumn: ['apple', 'pumpkin', 'bear'],
  halloween: ['pumpkin', 'ghost', 'pumpkin'],
};
const hall = () => HALL[stage.season];
const SPEEDS = [1, 2.4, -1, 0];

function good(x: Ctx, kind: string, r: number, c: string) {
  if (kind === 'man') return (x.translate(0, r), snowman(x, r * 1.3));
  if (kind === 'duck') return (x.translate(0, r * 0.1), chick(x, r * 1.15));
  if (kind === 'flower') return sign(x, 'flower', r);
  if (kind === 'ghost') {
    x.fillStyle = '#efeaff';
    x.beginPath();
    x.moveTo(-r * 0.8, r);
    x.bezierCurveTo(-r, -r * 1.6, r, -r * 1.6, r * 0.8, r);
    x.lineTo(r * 0.4, r * 0.7);
    x.lineTo(0, r);
    x.lineTo(-r * 0.4, r * 0.7);
    x.fill();
    x.fillStyle = '#2a1c40';
    disc(x, -r * 0.28, -r * 0.2, r * 0.14);
    disc(x, r * 0.28, -r * 0.2, r * 0.14);
    return;
  }
  if (kind === 'bear') {
    x.fillStyle = '#b07a50';
    for (const f of [-1, 1]) {
      disc(x, f * r * 0.42, -r * 0.8, r * 0.26);
      disc(x, f * r * 0.55, r * 0.8, r * 0.3);
      disc(x, f * r * 0.68, r * 0.15, r * 0.24);
    }
    disc(x, 0, -r * 0.4, r * 0.58);
    disc(x, 0, r * 0.4, r * 0.64);
    x.fillStyle = '#e6c09a';
    disc(x, 0, -r * 0.22, r * 0.26);
    disc(x, 0, r * 0.45, r * 0.36);
    x.fillStyle = '#2a1a20';
    disc(x, -r * 0.22, -r * 0.5, r * 0.07);
    disc(x, r * 0.22, -r * 0.5, r * 0.07);
    disc(x, 0, -r * 0.3, r * 0.09);
    return;
  }
  TOYS[kind](x, r, c, 1, stage.now);
}
function sign(x: Ctx, kind: string, s: number) {
  if (kind === 'snow') {
    x.fillStyle = '#f4faff';
    for (let i = 0; i < 6; i++) {
      x.save();
      x.rotate((i * TAU) / 6);
      x.fillRect(-s * 0.07, 0, s * 0.14, s);
      for (const f of [-1, 1]) {
        x.save();
        x.translate(0, s * 0.62);
        x.rotate(f * 0.8);
        x.fillRect(-s * 0.05, 0, s * 0.1, s * 0.34);
        x.restore();
      }
      x.restore();
    }
  } else if (kind === 'tree') {
    for (const [y, w] of [
      [0.7, 0.72],
      [0.25, 0.56],
      [-0.2, 0.4],
    ])
      shape(x, '#4fae72', [-w * s, y * s], [0, (y - 0.85) * s], [w * s, y * s]);
    x.fillStyle = '#ffdf7a';
    x.save();
    x.translate(0, -s);
    star(x, s * 0.26);
    x.restore();
  } else if (kind === 'star') ((x.fillStyle = '#ffdf7a'), star(x, s));
  else if (kind === 'heart') ((x.fillStyle = '#ff5f86'), heart(x, s));
  else if (kind === 'flower') {
    x.fillStyle = '#fbd3df';
    for (let i = 0; i < 6; i++) disc(x, Math.cos(i * 1.047) * s * 0.58, Math.sin(i * 1.047) * s * 0.58, s * 0.4);
    x.fillStyle = '#f2b33e';
    disc(x, 0, 0, s * 0.36);
  } else if (kind === 'egg') egg(x, s, '#f7a8b8');
  else if (kind === 'sun') {
    x.fillStyle = '#ffd65a';
    for (let i = 0; i < 10; i++) {
      x.rotate(TAU / 10);
      shape(x, '#ffd65a', [-s * 0.16, -s * 0.66], [0, -s * 1.05], [s * 0.16, -s * 0.66]);
    }
    x.fillStyle = '#ffb84d';
    disc(x, 0, 0, s * 0.56);
  } else if (kind === 'leaf') (x.rotate(-0.7), piece(x, 'leaf', s * 0.52, '#e8953a'));
  else pumpkin(x, s * 0.95, 1);
}
function hat(x: Ctx, season: string) {
  // Sits at 0,0 and is about 30 wide
  if (season === 'christmas') {
    shape(x, '#d9534a', [-13, 0], [15, -23], [12, 0]);
    box(x, '#ffffff', -15, -4, 30, 7, 3.5);
    x.fillStyle = '#ffffff';
    disc(x, 15, -23, 4);
  } else if (season === 'halloween') {
    box(x, '#221833', -20, -3, 40, 4.4, 2);
    shape(x, '#221833', [-12, -2], [4, -30], [12, -2]);
    box(x, '#f08a2c', -11, -7, 22, 4.4);
  } else if (season === 'newyear') {
    shape(x, '#f2c14e', [-11, 0], [0, -27], [11, 0]);
    x.fillStyle = '#ff7f9c';
    disc(x, 0, -27, 4);
  } else if (season === 'winter') {
    box(x, '#d9534a', -14, -15, 28, 16, [13, 13, 2, 2]);
    box(x, '#ffffff', -16, -5, 32, 7, 3.5);
    x.fillStyle = '#ffffff';
    disc(x, 0, -17, 4.6);
  } else if (season === 'valentine') {
    x.translate(0, -9);
    x.fillStyle = '#ff5f86';
    heart(x, 9);
  } else if (season === 'easter') {
    for (const f of [-1, 1]) {
      x.save();
      x.translate(f * 7, 0);
      x.rotate(f * 0.16);
      box(x, '#ffffff', -4.5, -27, 9, 28, 4.5);
      box(x, '#f5b5c2', -2, -23, 4, 20, 2);
      x.restore();
    }
  } else if (season === 'spring') {
    x.translate(0, -8);
    sign(x, 'flower', 9);
  } else if (season === 'summer') {
    box(x, '#f2d58a', -21, -3, 42, 5, 2.5);
    box(x, '#f2d58a', -12, -13, 24, 12, [9, 9, 0, 0]);
    box(x, '#d9534a', -12, -6, 24, 4);
  } else {
    box(x, '#8a5a3a', -17, -3, 34, 5, 2.5);
    box(x, '#8a5a3a', -11, -14, 22, 12, [5, 5, 0, 0]);
    x.translate(9, -10);
    piece(x, 'leaf', 4, '#e8953a');
  }
}
const steel = (k = 0) => blend('#8f9ab5', '#1d2236', k);

function paint() {
  const { W, H, phone } = stage,
    h = hall();
  back = layer(W + 60, H, (x) => {
    let g = x.createLinearGradient(0, 0, 0, ground);
    g.addColorStop(0, blend(h.wall, '#10142a', 0.45));
    g.addColorStop(1, h.wall);
    x.fillStyle = g;
    x.fillRect(0, 0, W + 60, H);
    // Bricks here and there, and iron beams
    x.fillStyle = blend(h.wall, '#ffffff', 0.09);
    for (let i = 0; i < W / 26; i++) {
      const a = Math.floor(rnd(0, W / 44)) * 44,
        b = Math.floor(rnd(0, ground / 22)) * 22;
      x.fillRect(a + ((b / 22) % 2) * 22, b, 40, 18);
    }
    const beam = blend(h.wall, '#10142a', 0.42);
    box(x, beam, 0, H * 0.055, W + 60, 13 * u);
    for (let i = 0; i <= W / (210 * u) + 1; i++) {
      const a = i * 210 * u;
      box(x, beam, a, 0, 13 * u, ground);
      shape(
        x,
        beam,
        [a - 44 * u, H * 0.055],
        [a, H * 0.055 + 56 * u],
        [a, H * 0.055 + 38 * u],
        [a - 28 * u, H * 0.055],
      );
      shape(
        x,
        beam,
        [a + 57 * u, H * 0.055],
        [a + 13 * u, H * 0.055 + 56 * u],
        [a + 13 * u, H * 0.055 + 38 * u],
        [a + 41 * u, H * 0.055],
      );
      x.fillStyle = blend(beam, '#ffffff', 0.2);
      for (let j = 1; j < 9; j++) disc(x, a + 6.5 * u, (ground * j) / 9, 2 * u);
    }
    // Pipes
    if (!phone)
      for (const [y, c] of [
        [0.5, h.paint],
        [0.545, blend(h.paint, h.trim, 0.55)],
      ] as const) {
        box(x, blend(c, '#10142a', 0.3), 0, H * y, W + 60, 13 * u);
        box(x, blend(c, '#ffffff', 0.12), 0, H * y + 2 * u, W + 60, 3 * u);
        for (let i = 0; i < 8; i++)
          box(x, blend(c, '#10142a', 0.45), (W * (i + 0.4)) / 7, H * y - 3 * u, 13 * u, 19 * u, 2);
      }
    // The floor, with a striped edge
    g = x.createLinearGradient(0, ground, 0, H);
    g.addColorStop(0, blend(h.wall, '#5c5f70', 0.65));
    g.addColorStop(1, blend(h.wall, '#23263a', 0.7));
    x.fillStyle = g;
    x.fillRect(0, ground, W + 60, H - ground);
    for (let i = 0; i < W / (26 * u) + 4; i++)
      shape(
        x,
        i % 2 ? blend(h.trim, '#10142a', 0.25) : blend('#2a2d40', h.wall, 0.2),
        [i * 26 * u, ground],
        [(i + 1) * 26 * u, ground],
        [(i + 0.6) * 26 * u, ground + 9 * u],
        [(i - 0.4) * 26 * u, ground + 9 * u],
      );
  });
  outside();
}
function outside() {
  const l = stage.look,
    t = time(),
    { w, h } = win;
  view = layer(w, h, (x) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    t.sky.forEach((c, i) => g.addColorStop(i / (t.sky.length - 1), c));
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 30 * t.stars; i++) {
      x.fillStyle = `rgba(255,255,255,${rnd(0.3, 0.9)})`;
      disc(x, rnd(0, w), rnd(0, h * 0.7), rnd(0.6, 1.5));
    }
    const [mx, my] = { night: [0.68, 0.26], dawn: [0.75, 0.62], day: [0.66, 0.24], dusk: [0.28, 0.6] }[stage.time];
    x.fillStyle = '#fff1c840';
    disc(x, mx * w, my * h, w * 0.17);
    x.fillStyle = ({ night: '#fff6dc', day: '#fff0b0' } as Record<string, string>)[stage.time] || '#ffcf8a';
    disc(x, mx * w, my * h, w * 0.095);
    for (const [c, y, k] of [
      [lit(l.far, 0.35), 0.74, 5],
      [lit(l.near, 0.12), 0.83, 7],
      [l.white ? pale('#ffffff') : lit(l.hill), 0.93, 4],
    ] as const) {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0, h);
      for (let i = 0; i <= 20; i++) x.lineTo((i / 20) * w, h * (y - 0.05 * Math.sin(i / k + y * 20)));
      x.lineTo(w, h);
      x.fill();
    }
  });
}
const newBot = (i: number) => ({
  i,
  x: 0,
  way: i % 2 ? 1 : -1,
  hot: 0,
  jump: 0,
  hi: 0,
  hat: 0,
  v: 0,
  p: rnd(0, 9),
  wait: 0,
});

// The light below a lamp, that swings with it
function under(q: Ctx, l: Lamp, r: number, colour: string, o: number) {
  if (l.l < 0.02) return;
  q.save();
  q.translate(l.x, 0);
  q.rotate(-l.a);
  q.translate(0, l.y + 9 * u);
  cone(q, 37 * u, r, (g) => {
    g.addColorStop(0, `rgba(${colour},${o})`);
    g.addColorStop(1, `rgba(${colour},0)`);
  });
  q.restore();
}
export const factory = {
  ...({} as {
    from: number;
    to: number;
    box: Place;
    lever: Place;
    valve: (Place & { a: number; v: number; hot: number }) | null;
    n?: number;
    wild?: number;
    off?: number;
    kick?: number;
    warm?: number;
    tilt?: number;
  }), // what it remembers between two pictures
  start() {
    things = [];
    flying = [];
    next = wrap = steam = press = 0;
    lever = 0;
    speed = 1;
    run = 0;
    bots = Array.from({ length: stage.phone ? 1 : 3 }, (_, i) => newBot(i));
    falls = Array.from({ length: 22 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(0.6, 1.2), a: rnd(0, 6) }));
    lamps = [];
    this.size(true);
    bots.forEach((b, i) => (b.x = stage.W * (stage.phone ? 0.42 : [0.31, 0.5, 0.7][i])));
    // The belt is already full when somebody comes in.
    for (let a = this.from; a < this.to - 30 * u; a += 118 * u) this.add(a);
  },
  size(first: boolean) {
    const { W, H, phone } = stage;
    u = phone ? clamp(W / 600, 0.56, 0.85) : clamp(Math.min(W / 1440, H / 860), 0.62, 1.7);
    ground = H * (phone ? 0.93 : 0.905);
    belt = ground - (phone ? 46 : 62) * u;
    win = phone
      ? { x: W * 0.7, y: H * 0.725, w: W * 0.27, h: H * 0.09 }
      : { x: W * 0.785, y: H * 0.13, w: 268 * u, h: 268 * u };
    this.from = phone ? W * 0.05 : W * 0.045;
    this.to = W * (phone ? 0.86 : 0.915);
    this.box = { x: W * (phone ? 0.31 : 0.175), y: belt, s: u * (phone ? 0.72 : 1) };
    this.lever = phone ? { x: W * 0.55, y: belt - 6 * u, s: u } : { x: W * 0.785, y: belt - 6 * u, s: u * 1.25 };
    gears = phone
      ? []
      : [
          [0.055, 0.2, 74, 16, 1],
          [0.055, 0.2, 0, 0, 1],
          [0.144, 0.135, 48, 11, -1],
          [0.152, 0.315, 60, 13, -1],
          [0.213, 0.215, 33, 8, 1],
        ]
          .filter((g) => g[2])
          .map(([a, b, r, n, way], i) => ({ x: W * a, y: H * b, r: r * u, n, way, hot: 0, i }));
    // Each gear touches the one before it.
    if (gears.length) {
      const [a, b, c, d] = gears,
        meet = (g: Gear, to: Gear, t: number) => {
          g.x = to.x + Math.cos(t) * (g.r + to.r + 3 * u);
          g.y = to.y + Math.sin(t) * (g.r + to.r + 3 * u);
        };
      meet(b, a, -0.52);
      meet(c, a, 0.62);
      meet(d, b, 0.45);
    }
    const old = lamps;
    lamps = (phone ? [0.5] : [0.04, 0.256, 0.744]).map((a, i) => ({
      x: W * a,
      y: H * (phone ? 0.03 : 0.17),
      on: old[i] ? old[i].on : dark(),
      l: old[i] ? old[i].l : +dark(),
      a: 0,
      v: 0,
      s: u,
    }));
    if (!phone) lamps.shift();
    this.valve = phone ? null : { x: W * 0.9, y: H * 0.522, s: u, a: 0, v: 0, hot: 0 };
    veil = document.createElement('canvas');
    veil.width = Math.ceil(W / 5);
    veil.height = Math.ceil(H / 5);
    veiled = veil.getContext('2d');
    if (!first) things = things.filter((t) => t.x < this.to);
    paint();
  },
  turned() {
    outside();
    for (const l of lamps) l.on = dark();
  },
  add(at: number) {
    const kinds = GOODS[stage.season];
    things.push({
      x: at,
      h: 0,
      vh: 0,
      kind: kinds[(this.n = (this.n || 0) + 1) % 3],
      c: one(stage.look.gifts),
      done: at > this.box.x,
      a: 0,
      hot: 0,
      lid: 0,
      s: rnd(0.9, 1.12),
    });
  },
  hit(): Hit | null | undefined {
    const { mouse } = stage;
    const t = things.find((q) => near(q.x, belt - 22 * u - q.h, 26 * u) && Math.abs(q.x - this.box.x) > 58 * u);
    if (t) return { thing: t };
    const b = bots.find((q) => near(q.x, this.bot(q) - 40 * u, 40 * u));
    if (b) return { bot: b };
    const f = flying.find((q) => near(q.x, q.y - 30 * u, 50 * u));
    if (f) return { fly: f };
    if (near(this.lever.x, this.lever.y - 32 * this.lever.s, 36 * this.lever.s)) return { lever: true };
    const m = this.box;
    if (Math.abs(mouse.x - m.x) < 82 * m.s && mouse.y < belt + 8 && mouse.y > belt - 210 * m.s) return { box: true };
    const g = gears.find((q) => near(q.x, q.y, q.r + 9));
    if (g) return { gear: g };
    const l = lamps.find((q) => near(q.x, q.y, 42 * u));
    if (l) return { lamp: l };
    if (this.valve && near(this.valve.x, this.valve.y, 32 * u)) return { valve: true };
    if (mouse.x > win.x && mouse.x < win.x + win.w && mouse.y > win.y && mouse.y < win.y + win.h)
      return { window: true };
    return null;
  },
  bot: (b: Bot) => ground + (stage.phone ? 34 : 44) * u + (b.i % 2) * 14 * u,
  press() {
    const { mouse } = stage,
      hit = this.hit();
    if (!hit) {
      for (let i = 0; i < 9; i++) spark(mouse.x, mouse.y, one(['#ffe08a', '#ffffff', hall().paint]), 5);
      return ring(mouse.x, mouse.y, hall().trim, 34);
    }
    if (hit.thing) {
      const t = hit.thing;
      t.vh = 330 * u;
      if (t.done) {
        t.lid = 1;
        t.c = one(stage.look.gifts.filter((c) => c !== t.c));
        prize(t.x, belt - 60 * u);
        burst(t.x, belt - 40 * u, 14, [t.c, '#ffffff', '#ffe08a'], 0.6);
      } else t.spin = 1;
    } else if (hit.bot) {
      const b = hit.bot;
      b.jump = b.hi = 1;
      b.v = 260;
      b.hat = 1;
      b.wait = 1.6;
    } else if (hit.fly) {
      const f = hit.fly;
      burst(f.x, f.y - 20, 36, [f.c, '#ffe08a', '#ffffff'], 1);
      prize(f.x, f.y - 20);
      flying.splice(flying.indexOf(f), 1);
    } else if (hit.lever) lever = (lever + 1) % SPEEDS.length;
    else if (hit.box) press = 1;
    else if (hit.gear) this.wild = 2.4;
    else if (hit.lamp) {
      hit.lamp.on = !hit.lamp.on;
      hit.lamp.v = (mouse.x < hit.lamp.x ? 1 : -1) * 2.4;
    } else if (hit.valve) {
      steam = 1.8;
      this.valve!.v = 9;
    } else if (hit.window) stage.turn();
  },
  draw(dt: number) {
    const { x, now, view: v } = stage,
      hit: Hit = this.hit() || {};
    speed = mix(speed, SPEEDS[lever], Math.min(1, dt * 2.5));
    this.wild = Math.max(0, (this.wild || 0) - dt);
    run += dt * (speed * 0.55 + (this.wild > 0 ? 5 : 0));
    press = Math.max(0, press - dt * 0.8);
    steam = Math.max(0, steam - dt);
    x.drawImage(back.c, -30 - v.x * 5, 0, back.w, back.h);
    beam(win.x, win.y, win.w, win.h, stage.H, -1, ground, true);
    this.window(dt, hit.window);
    for (const g of gears) this.gear(g, dt, hit.gear === g);
    this.pipe(dt, hit.valve);
    this.garland();
    for (const l of lamps) this.lamp(l, dt, hit.lamp === l);
    this.end();
    this.move(dt, hit.thing);
    this.machine(dt, hit.box);
    this.stick(hit.lever);
    for (const f of flying) {
      f.t += dt;
      f.y -= (40 + 46 * Math.min(2, f.t)) * u * dt;
      f.x += Math.sin(now * 1.1 + f.p) * 16 * u * dt;
      x.save();
      x.translate(f.x, f.y);
      x.rotate(Math.sin(now * 1.4 + f.p) * 0.06);
      const s = 42 * u,
        o = Math.min(1, f.t * 2);
      x.save();
      x.globalAlpha = o;
      x.translate(0, (1 - o) * s);
      CARRIERS[f.by](x, s * (0.5 + 0.5 * o), f.c, now);
      x.restore();
      gift(x, s, f.c, hit.fly === f ? 0.7 : 0);
      x.restore();
    }
    flying = flying.filter((f) => f.y > -60 * u);
    this.shade();
    for (const b of bots) this.robot(b, dt, hit.bot === b);
    beam(win.x, win.y, win.w, win.h, stage.H, -1, ground, false);
    x.save();
    x.globalCompositeOperation = 'lighter';
    for (const l of lamps) under(x, l, 560 * u, '255,215,140', 0.031 * l.l);
    x.restore();
  },
  shade() {
    const { x, W, H } = stage,
      day = 1 - time().dark / 0.74,
      on = lamps.reduce((s, l) => s + l.l, 0) / lamps.length,
      deep = clamp((1 - day) * 0.78 - 0.18 * on, 0, 1),
      c = veiled;
    if (deep < 0.02) return;
    c!.setTransform(0.2, 0, 0, 0.2, 0, 0);
    c!.globalCompositeOperation = 'source-over';
    c!.clearRect(0, 0, W, H);
    c!.fillStyle = `rgba(9,11,34,${deep})`;
    c!.fillRect(0, 0, W, H);
    c!.globalCompositeOperation = 'destination-out';
    const hole = (a: number, b: number, r: number, o: number) => {
      const g = c!.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, `rgba(0,0,0,${o})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c!.fillStyle = g;
      c!.fillRect(a - r, b - r, r * 2, r * 2);
    };
    for (const l of lamps) {
      hole(l.x + Math.sin(l.a) * l.y, l.y - 6 * u, 90 * u, 0.55 * l.l);
      under(c!, l, 640 * u, '0,0,0', 0.2 * l.l);
    }
    hole(this.box.x, belt - 110 * this.box.s, 210 * this.box.s, 0.85);
    hole(this.to, belt - 30 * u, 170 * u, 0.7);
    c!.fillStyle = 'rgba(0,0,0,.9)';
    c!.fillRect(win.x, win.y, win.w, win.h);
    x.drawImage(veil, 0, 0, W, H);
  },
  window(dt: number, hot: boolean | undefined) {
    const { x, look: l, now } = stage,
      { w, h } = win,
      kind = l.falls,
      frame = blend(hall().trim, '#2a2438', 0.25);
    x.save();
    x.translate(win.x, win.y);
    box(x, frame, -10 * u, -10 * u, w + 20 * u, h + 20 * u, [stage.phone ? 6 : 90 * u, stage.phone ? 6 : 90 * u, 4, 4]);
    x.save();
    x.beginPath();
    x.roundRect(0, 0, w, h, [stage.phone ? 4 : 80 * u, stage.phone ? 4 : 80 * u, 0, 0]);
    x.clip();
    x.drawImage(view.c, 0, 0, w, h);
    if (kind !== 'firefly' || dark())
      for (const f of falls) {
        const rise =
          kind === 'heart' || kind === 'firefly'
            ? -0.05
            : ({ snow: 0.17, bat: 0.01 } as Record<string, number>)[kind] || 0.12;
        f.y = (f.y + rise * f.z * dt + 1) % 1;
        f.x = (f.x + Math.sin(now * 0.7 + f.a) * 0.02 * dt + (kind === 'bat' ? 0.09 * f.z * dt : 0) + 1) % 1;
        if (kind === 'bat' && f.a > 2) continue;
        x.save();
        x.translate(f.x * w, f.y * h);
        if (kind === 'firefly') {
          x.fillStyle = `rgba(255,238,150,${Math.max(0, Math.sin(now * 1.6 + f.a * 3))})`;
          disc(x, 0, 0, 2);
        } else {
          if (kind !== 'bat' && kind !== 'heart') x.rotate(f.a + now * 0.6);
          piece(
            x,
            kind,
            (({ snow: 2, bat: 6 } as Record<string, number>)[kind] || 3) * f.z,
            COLOURS[kind][0],
            now + f.a,
          );
        }
        x.restore();
      }
    x.fillStyle = `rgba(255,255,255,${hot ? 0.16 : 0.07})`;
    shape(x, x.fillStyle, [w * 0.12, 0], [w * 0.4, 0], [w * 0.16, h], [-w * 0.12, h]);
    x.restore();
    for (let i = 1; i < 4; i++) box(x, frame, (w * i) / 4 - 2.5 * u, 0, 5 * u, h);
    for (let i = 1; i < 3; i++) box(x, frame, 0, (h * i) / 3 - 2.5 * u, w, 5 * u);
    x.restore();
  },
  gear(g: Gear, dt: number, hot: boolean) {
    const { x } = stage,
      big = gears[0],
      h = hall();
    g.hot = mix(g.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    const c = [blend('#d9a84a', h.wall, 0.12), h.paint, blend(h.trim, h.wall, 0.3), '#9aa6c0'][g.i];
    x.save();
    x.translate(g.x, g.y);
    x.scale(1 + g.hot * 0.03, 1 + g.hot * 0.03);
    x.rotate((run * g.way * big.n) / g.n + (g.way < 0 ? Math.PI / g.n : 0));
    x.fillStyle = '#0000002e';
    disc(x, 3, 5, g.r * 1.02);
    x.fillStyle = c;
    for (let i = 0; i < g.n; i++) {
      x.save();
      x.rotate((i * TAU) / g.n);
      const w = (g.r * 2.4) / g.n;
      shape(x, c, [-w, -g.r * 0.9], [-w * 0.6, -g.r - 8 * u], [w * 0.6, -g.r - 8 * u], [w, -g.r * 0.9]);
      x.restore();
    }
    disc(x, 0, 0, g.r * 0.95);
    x.fillStyle = blend(c, '#10142a', 0.28);
    disc(x, 0, 0, g.r * 0.7);
    x.fillStyle = c;
    for (let i = 0; i < 5; i++) {
      x.rotate(TAU / 5);
      x.fillRect(-g.r * 0.09, 0, g.r * 0.18, g.r * 0.78);
    }
    disc(x, 0, 0, g.r * 0.28);
    x.fillStyle = blend(c, '#10142a', 0.5);
    disc(x, 0, 0, g.r * 0.11);
    x.restore();
  },
  pipe(dt: number, hot: boolean | undefined) {
    const { x } = stage,
      v = this.valve;
    if (!v) return;
    v.v *= 1 - Math.min(1, dt * 1.6);
    v.a += v.v * dt;
    v.hot = mix(v.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    if (steam > 0)
      for (const a of [0.03, 0.225, 0.775, 0.975])
        if (Math.random() < dt * 26) puff(stage.W * a, v.y - 9 * u, rnd(12, 24) * u);
    x.save();
    x.translate(v.x, v.y);
    x.scale(u * (1 + v.hot * 0.08), u * (1 + v.hot * 0.08));
    x.rotate(v.a);
    x.strokeStyle = '#d9534a';
    x.lineWidth = 6;
    x.beginPath();
    x.arc(0, 0, 23, 0, TAU);
    for (let i = 0; i < 3; i++) {
      x.moveTo(0, 0);
      x.lineTo(Math.cos(i * 2.094) * 23, Math.sin(i * 2.094) * 23);
    }
    x.stroke();
    x.fillStyle = '#f4ead6';
    disc(x, 0, 0, 6.5);
    x.restore();
    // The gauge beside it
    x.save();
    x.translate(v.x - 66 * u, v.y);
    x.scale(u, u);
    x.fillStyle = '#2a2438';
    disc(x, 0, 0, 22);
    x.fillStyle = '#f7f1e4';
    disc(x, 0, 0, 18);
    x.strokeStyle = '#d9534a';
    x.lineWidth = 4;
    x.beginPath();
    x.arc(0, 0, 13, -0.6, 0.6);
    x.stroke();
    x.rotate(-2.4 + clamp(1.2 + speed * 0.5 + (steam > 0 ? 2.2 : 0), 0, 4.2) + Math.sin(stage.now * 13) * 0.05);
    box(x, '#2a2438', -2, -1.5, 17, 3, 1.5);
    x.restore();
  },
  lamp(l: Lamp, dt: number, hot: boolean) {
    const { x } = stage;
    l.v += (-l.a * 9 - l.v * 0.8) * dt;
    l.a += l.v * dt * 0.5;
    l.l = mix(l.l, l.on ? 1 : 0, Math.min(1, dt * 9));
    x.save();
    x.translate(l.x, 0);
    x.rotate(-l.a);
    box(x, '#1d1a2c', -1.5 * u, 0, 3 * u, l.y - 16 * u);
    x.translate(0, l.y);
    x.scale(u, u);
    box(x, '#2a2438', -9, -28, 18, 15, 3);
    x.fillStyle = blend(hall().paint, '#ffffff', hot ? 0.2 : 0);
    x.beginPath();
    x.moveTo(-38, 8);
    x.quadraticCurveTo(-32, -20, 0, -20);
    x.quadraticCurveTo(32, -20, 38, 8);
    x.fill();
    x.fillStyle = blend('#85829a', '#fff3c4', l.l);
    x.beginPath();
    x.arc(0, 8, 14, 0, Math.PI);
    x.fill();
    x.restore();
  },
  // The season's decoration under the beam
  garland() {
    const { x, W, H, now, look: l, season } = stage,
      y = H * 0.055 + 13 * u,
      n = Math.max(4, Math.round(W / (105 * u)));
    x.strokeStyle = season === 'christmas' ? '#3f8a5a' : '#ead9b880';
    x.lineWidth = season === 'christmas' ? 5 * u : 1.6;
    x.beginPath();
    for (let i = 0; i < n; i++) {
      x.moveTo((i / n) * W, y);
      x.quadraticCurveTo(((i + 0.5) / n) * W, y + 34 * u, ((i + 1) / n) * W, y);
    }
    x.stroke();
    for (let i = 0; i < n * 2; i++) {
      const t = (i + 0.5) / 2 - Math.floor(i / 2),
        a = ((Math.floor(i / 2) + t) / n) * W,
        b = y + 34 * u * 2 * t * (1 - t),
        kind = hall().sign;
      x.save();
      x.translate(a, b);
      x.rotate(Math.sin(now * 1.2 + i) * 0.09);
      if (l.lights) {
        const c = ['#ff8a7a', '#ffe08a', '#8fe8a5', '#8fc8ff', '#e0a5ff'][i % 5],
          o = 0.5 + 0.5 * Math.sin(now * 2.6 + i * 1.7);
        x.fillStyle = alpha(c, 0.28 * o);
        disc(x, 0, 6 * u, 13 * u);
        x.fillStyle = blend('#4a4252', c, 0.4 + 0.6 * o);
        disc(x, 0, 6 * u, 4.8 * u);
      } else if (kind === 'sun' || kind === 'flower') {
        const c = l.gifts[i % l.gifts.length];
        shape(x, c, [-11 * u, 0], [11 * u, 0], [0, 20 * u]);
      } else if (kind === 'pumpkin') {
        x.translate(0, 9 * u);
        i % 2 ? pumpkin(x, 8 * u, 0.4 + 0.6 * Math.abs(Math.sin(now * 2 + i))) : piece(x, 'bat', 5 * u, '#1c1128', 0);
      } else {
        x.translate(0, 9 * u);
        if (kind === 'egg') egg(x, 9 * u, l.gifts[i % 5]);
        else sign(x, kind, (kind === 'leaf' ? 13 : 9) * u);
      }
      x.restore();
    }
  },
  move(dt: number, hot: Thing | undefined) {
    const { x, now } = stage,
      v = 62 * speed * (stage.phone ? 0.7 : 1) * u,
      m = this.box;
    if (speed > 0.05 && (next -= dt * speed) < 0 && !things.some((t) => t.x < this.from + 74 * u)) {
      next = 1.7;
      this.add(this.from);
      things[things.length - 1].h = 150 * u;
    }
    // The belt
    const l = -20,
      r = this.to + 26 * u;
    box(x, '#23202f', l, belt, r - l, 21 * u, 10 * u);
    box(x, '#3a3548', l, belt, r - l, 6 * u, 3 * u);
    x.fillStyle = '#55506a';
    const step = 34 * u,
      off = (((run / 0.55) * 62 * u * (stage.phone ? 0.7 : 1)) % step) + step;
    if (this.wild! <= 0) this.off = off;
    for (let a = l + ((this.off || 0) % step); a < r - 8; a += step) box(x, '#6a6484', a, belt, 4 * u, 6 * u);
    for (let a = 22 * u; a < r; a += 62 * u) {
      x.save();
      x.translate(a, belt + 11.5 * u);
      x.fillStyle = steel(0.15);
      disc(x, 0, 0, 7.5 * u);
      x.rotate(run * 6);
      box(x, steel(0.6), -5 * u, -1 * u, 10 * u, 2 * u);
      x.restore();
    }
    for (let a = 60 * u; a < r; a += 250 * u) box(x, steel(0.5), a, belt + 21 * u, 11 * u, ground - belt - 15 * u);
    for (const t of things) {
      t.x += v * dt;
      t.vh -= 900 * u * dt;
      t.h += t.vh * dt;
      if (t.h < 0) {
        t.h = 0;
        t.vh = t.vh < -160 * u ? -t.vh * 0.3 : 0;
      }
      t.spin = Math.max(0, (t.spin || 0) - dt * 1.4);
      t.lid = Math.max(0, t.lid - dt);
      t.hot = mix(t.hot, hot === t ? 1 : 0, Math.min(1, dt * 9));
      const inside = Math.abs(t.x - m.x) < 34 * m.s;
      if (speed > 0 && !t.done && t.x > m.x) {
        t.done = true;
        wrap = 1;
        for (let i = 0; i < 3; i++) puff(m.x + rnd(-20, 20) * m.s, belt - 215 * m.s, 10 * m.s);
      }
      if (speed < 0 && t.done && t.x < m.x) t.done = false;
      if (inside) continue;
      const s = 40 * u * t.s;
      x.save();
      x.translate(t.x, belt - s * 0.47 - t.h);
      x.rotate((t.spin || 0) * TAU + Math.sin(now * 9 + t.x) * 0.012 * speed);
      x.scale(1 + t.hot * 0.09, 1 + t.hot * 0.09);
      t.done ? gift(x, s, t.c, Math.max(t.lid, t.hot * 0.6)) : good(x, t.kind, s * 0.46, t.c);
      x.restore();
    }
    for (const t of things)
      if (t.x > this.to && speed > 0) {
        t.gone = true;
        this.kick = 1;
        flying.push({ x: this.to + 34 * u, y: belt - 34 * u, c: t.c, by: stage.look.carrier, t: 0, p: rnd(0, 9) });
        if (flying.length > 5) flying.shift();
      }
    things = things.filter((t) => !t.gone && t.x > -60 * u);
  },
  // Where the finished ones take off
  end() {
    const { x } = stage,
      a = this.to + 34 * u;
    this.kick = Math.max(0, (this.kick || 0) - 0.05);
    const k = Math.sin(this.kick * Math.PI) * 26 * u;
    x.strokeStyle = steel(0.2);
    x.lineWidth = 4 * u;
    x.beginPath();
    for (let i = 0; i < 7; i++)
      x.lineTo(a + (i % 2 ? 11 : -11) * u, ground - 6 * u - (i / 6) * (ground - belt - 14 * u + k));
    x.stroke();
    box(x, hall().paint, a - 30 * u, belt + 4 * u - k, 60 * u, 9 * u, 4 * u);
    box(x, steel(0.45), a - 26 * u, ground - 9 * u, 52 * u, 13 * u, 3 * u);
  },
  machine(dt: number, hot: boolean | undefined) {
    const { x, now } = stage,
      h = hall(),
      m = this.box;
    wrap = Math.max(0, wrap - dt * 1.6);
    this.warm = mix(this.warm || 0, hot ? 1 : 0, Math.min(1, dt * 8));
    const go = Math.max(wrap, press),
      wob = Math.sin(now * 42) * go * 2.6;
    if (press > 0.94) {
      burst(m.x, belt - 215 * m.s, 34, stage.look.gifts, 0.9);
      for (const t of things) if (!t.done && Math.random() < 0.6) ((t.vh = 260 * u), (t.done = t.x > m.x));
      press = 0.93;
    }
    x.save();
    x.translate(m.x + wob * 0.4, belt + 21 * u);
    x.scale(m.s, m.s * (1 + 0.03 * go * Math.sin(now * 26)));
    // Funnel and chimney
    box(x, steel(0.35), 34, -238, 20, 60);
    box(x, steel(0.2), 30, -244, 28, 9, 2);
    box(x, blend(h.paint, '#10142a', 0.18), -80, -190, 160, 190, [22, 22, 4, 4]);
    box(x, h.paint, -80, -190, 148, 190, [22, 22, 4, 4]);
    box(x, h.trim, -80, -104, 160, 7);
    // The opening on both sides
    box(x, '#1a1626', -80, -88, 11, 67, 3);
    box(x, '#1a1626', 69, -88, 11, 67, 3);
    // The window in the middle, where the paper turns
    box(x, '#1a1626', -56, -90, 112, 66, 9);
    x.save();
    x.beginPath();
    x.roundRect(-52, -86, 104, 58, 7);
    x.clip();
    for (let i = 0; i < 9; i++) {
      const a = ((((i * 16 + run * 90) % 144) + 144) % 144) - 72;
      shape(x, i % 2 ? h.trim : blend(h.paint, '#ffffff', 0.25), [a, -86], [a + 16, -86], [a, -28], [a - 16, -28]);
    }
    x.fillStyle = '#ffffff30';
    shape(x, x.fillStyle, [-44, -86], [-18, -86], [-40, -28], [-66, -28]);
    x.restore();
    // The sign of the season
    x.save();
    x.translate(-24, -146);
    x.fillStyle = blend('#1a1626', h.paint, 0.2);
    disc(x, 0, 0, 33);
    x.fillStyle = `rgba(255,240,190,${0.14 + 0.1 * Math.sin(now * 3) + 0.3 * this.warm})`;
    disc(x, 0, 0, 30);
    x.rotate(h.sign === 'snow' || h.sign === 'sun' ? now * 0.4 : Math.sin(now * 2) * 0.06);
    sign(x, h.sign, 19);
    x.restore();
    for (let i = 0; i < 3; i++) {
      const c = ['#ff6a5a', '#ffd34d', '#7fe08a'][i],
        on = Math.floor(now * (2 + go * 9)) % 3 === i;
      if (on) {
        x.fillStyle = alpha(c, 0.35);
        disc(x, 34, -166 + i * 20, 12);
      }
      x.fillStyle = blend(c, '#1a1626', on ? 0 : 0.55);
      disc(x, 34, -166 + i * 20, 6);
    }
    x.restore();
    if (Math.random() < dt * 1.4) puff(m.x + 44 * m.s, belt - 226 * m.s, 9 * m.s);
  },
  stick(hot: boolean | undefined) {
    const { x } = stage,
      { x: a, y: b, s } = this.lever,
      h = hall();
    this.tilt = mix(this.tilt ?? 0, [-0.25, 0.75, -0.8, 0.2][lever], 0.14);
    x.save();
    x.translate(a, b);
    x.scale(s, s);
    x.save();
    x.translate(0, -8);
    x.rotate(this.tilt);
    box(x, steel(0.1), -3, -46, 6, 46, 3);
    x.fillStyle = hot ? '#ff7a6a' : '#d9534a';
    disc(x, 0, -48, 9.5);
    x.fillStyle = '#ffffff70';
    disc(x, -3, -51, 2.6);
    x.restore();
    box(x, blend(h.paint, '#1a1626', 0.35), -25, -13, 50, 19, 6);
    for (let i = 0; i < 4; i++) {
      x.fillStyle = i === [1, 2, 0, 3][lever] ? ['#8fc8ff', '#7fe08a', '#ffd34d', '#ff6a5a'][i] : '#1a1626';
      disc(x, -16 + i * 10.6, -3, 3.4);
    }
    x.restore();
  },
  robot(b: Bot, dt: number, hot: boolean) {
    const { x, W, now, mouse, season, look: l } = stage,
      phone = stage.phone,
      span = phone
        ? [0.1, 0.8]
        : [
            [0.27, 0.4],
            [0.42, 0.58],
            [0.6, 0.76],
          ][b.i],
      c = [l.gifts[0], l.gifts[2], l.gifts[3 % l.gifts.length]][b.i];
    b.hot = mix(b.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    b.hi = Math.max(0, b.hi - dt * 0.55);
    b.wait -= dt;
    b.hat = Math.max(0, b.hat - dt * 1.1);
    b.v -= 900 * dt;
    b.jump = Math.max(0, b.jump + b.v * dt);
    const go = b.wait <= 0 && b.hot < 0.4;
    if (go) {
      b.x += b.way * 24 * u * dt;
      if (b.x < W * span[0]) b.way = 1;
      if (b.x > W * span[1]) b.way = -1;
      if (Math.random() < dt * 0.1) b.wait = rnd(1, 3);
    }
    const y = this.bot(b),
      s = u * (phone ? 0.86 : 1),
      step = go ? Math.sin(now * 8 + b.p) : 0;
    x.save();
    x.translate(b.x, y);
    x.scale(s, s);
    x.fillStyle = '#00000038';
    x.beginPath();
    x.ellipse(0, 1, 25, 5, 0, 0, TAU);
    x.fill();
    x.translate(0, -b.jump * 0.8);
    for (const f of [-1, 1]) {
      const k = Math.max(0, f * step) * 5;
      box(x, steel(0.45), f * 10 - 4, -16 - k, 8, 13);
      box(x, steel(0.15), f * 10 - 8, -6 - k, 16, 7, 3);
    }
    x.translate(0, -Math.abs(step) * 1.6);
    // Arms: they carry a small present, and wave with the free one.
    x.strokeStyle = steel(0.25);
    x.lineWidth = 6;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-19, -40);
    x.lineTo(-29, -28 - b.hi * 26);
    x.lineTo(-29 - b.hi * 5 + Math.sin(now * 12) * 6 * b.hi, -18 - b.hi * 48);
    x.moveTo(19, -40);
    x.lineTo(29, -31);
    x.lineTo(34, -37);
    x.stroke();
    x.save();
    x.translate(35, -50);
    gift(x, 21, l.gifts[(b.i + 1) % l.gifts.length], Math.max(b.hot, b.hi) * 0.8);
    x.restore();
    box(x, blend(c, '#10142a', 0.16), -20, -47, 40, 34, 8);
    box(x, c, -20, -47, 35, 34, 8);
    x.save();
    x.translate(-1, -30);
    x.fillStyle = blend(c, '#10142a', 0.45);
    disc(x, 0, 0, 9);
    x.fillStyle = '#ffe9a8';
    b.i % 2 ? star(x, 6) : heart(x, 5.4);
    x.restore();
    box(x, steel(0.35), -5, -53, 10, 7);
    // The head turns to the pointer.
    x.translate(0, -52);
    x.rotate(b.hi * Math.sin(now * 9) * 0.1);
    box(x, blend('#dfe5f2', '#10142a', 0.1), -19, -30, 38, 30, 9);
    box(x, '#1a1d30', -15, -25, 30, 19, 7);
    const lx = mouse.x > -900 ? clamp((mouse.x - b.x) / 130, -1, 1) * 3.4 : b.way * 2,
      ly = mouse.x > -900 ? clamp((mouse.y - y) / 200, -1, 1) * 2 : 0,
      blink = Math.sin(now * 1.1 + b.p) > 0.985 ? 0.12 : 1;
    x.fillStyle = '#7ff0ff';
    for (const f of [-1, 1]) {
      x.beginPath();
      if (b.hi > 0.1) {
        x.lineWidth = 2.6;
        x.strokeStyle = '#7ff0ff';
        x.arc(f * 6.6, -14, 3.6, Math.PI, 0);
        x.stroke();
      } else {
        x.ellipse(f * 6.6 + lx, -16 + ly, 3, 3.9 * blink, 0, 0, TAU);
        x.fill();
      }
    }
    x.translate(0, -30 - Math.sin(b.hat * Math.PI) * 24);
    x.rotate(b.hat * TAU * (b.hat < 1 ? 1 : 0));
    hat(x, season);
    x.restore();
  },
};
