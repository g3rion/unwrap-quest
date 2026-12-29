// A room with a fireplace. Outside the window it's whatever hour and season it is, and in here somebody has decorated.
import { stage, burst, prize, ring, puff, spark, shed, layer, firework } from './stage.ts';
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
  PRIZES,
  COLOURS,
  TOYS,
} from './paint.ts';
import type { Look, Season } from './season.ts';
import type { Ctx, Point } from './paint.ts';
import { beam, cone, dark, halo, lit, pale, time } from './light.ts';
import type { Layer } from './stage.ts';
type Part = {
  id: string;
  x: number;
  y: number;
  s: number;
  area: number[];
  hot: number;
  go: number;
  shut?: boolean;
  swing?: number;
  on?: boolean;
  fast?: number;
  w?: number;
  h?: number;
  v?: number;
  n?: number;
  o?: number;
  up?: number;
  a?: number;
  turn?: number;
  list?: { t: number; x: number; c: string; d: boolean }[];
};
type Fall = {
  x: number;
  y: number;
  z: number;
  a: number;
};
type Train = {
  a: number;
  v: number;
  boost: number;
};
type Lamp = {
  on: boolean;
  l: number;
  a: number;
  v: number;
};
let back: Layer,
  view: Layer,
  parts: Part[],
  falls: Fall[],
  train: Train,
  lamp: Lamp,
  fire: number,
  glow: number,
  notes: number,
  u: number,
  base: number,
  veil: HTMLCanvasElement,
  veiled: Ctx | null;
const ROOM: Record<Season, { wall: string; print: string; rug: string[]; hang: string; fire?: boolean }> = {
  winter: { wall: '#58798f', print: 'snow', rug: ['#3d6c88', '#e6eef6', '#8fb8d2'], hang: 'snow', fire: true },
  christmas: { wall: '#74383f', print: 'tree', rug: ['#2f6b4a', '#f4ead6', '#c8443f'], hang: 'sock', fire: true },
  newyear: { wall: '#40406e', print: 'star', rug: ['#2c2c55', '#f2c14e', '#8f7fe0'], hang: 'star', fire: true },
  valentine: { wall: '#a85c76', print: 'heart', rug: ['#c8486a', '#ffe0e6', '#ff8fae'], hang: 'heart', fire: true },
  spring: { wall: '#6f9a80', print: 'petal', rug: ['#5f8f6a', '#fbe3ea', '#f7a8b8'], hang: 'petal' },
  easter: { wall: '#7d9fae', print: 'dot', rug: ['#8f78c0', '#fff3cf', '#f7d774'], hang: 'egg' },
  summer: { wall: '#3f8b9c', print: 'line', rug: ['#e8895a', '#fff1d6', '#f2c14e'], hang: 'flag' },
  autumn: { wall: '#84583f', print: 'leaf', rug: ['#8f4a34', '#f0d3a0', '#d9902e'], hang: 'leaf', fire: true },
  halloween: { wall: '#4b3b67', print: 'bat', rug: ['#2f2445', '#f08a2c', '#8b5fd0'], hang: 'bat', fire: true },
};
const LAMPS = ['#ff8a7a', '#ffe08a', '#8fe8a5', '#8fc8ff', '#e0a5ff'];
const room = () => ROOM[stage.season];
// How much light there is without the fire: from the window and from the lamp
const daylight = () => 1 - time().dark / 0.74;

function paint() {
  const { W, H } = stage,
    r = room();
  back = layer(W + 60, H, (x) => {
    let g = x.createLinearGradient(0, 0, 0, base);
    g.addColorStop(0, blend(r.wall, '#10142a', 0.34));
    g.addColorStop(1, r.wall);
    x.fillStyle = g;
    x.fillRect(0, 0, W + 60, base);
    // Wallpaper
    const step = 74 * u;
    for (let j = 0; j * step < base; j++)
      for (let i = 0; i * step < W + 90; i++) {
        x.save();
        x.translate((i + (j % 2) / 2) * step, (j + 0.4) * step);
        const c = blend(r.wall, i % 2 ? '#ffffff' : '#ffe2b0', 0.13);
        x.fillStyle = c;
        const s = 7 * u;
        if (r.print === 'tree') shape(x, c, [-s, s], [0, -s * 1.3], [s, s]);
        else if (r.print === 'star') star(x, s);
        else if (r.print === 'heart') heart(x, s * 0.9);
        else if (r.print === 'dot') disc(x, 0, 0, s * 0.7);
        else if (r.print === 'line') box(x, alpha(c, 0.55), -step * 0.2, -step, step * 0.4, step * 2);
        else if (r.print === 'snow') {
          for (let k = 0; k < 3; k++) {
            x.rotate(TAU / 6);
            x.fillRect(-s, -s * 0.12, s * 2, s * 0.24);
          }
        } else {
          x.rotate(r.print === 'bat' ? 0 : i + j);
          piece(x, r.print, s * 0.62, c);
        }
        x.restore();
      }
    // Panels at the bottom of the wall
    const low = 88 * u,
      wood = blend(r.wall, '#f6e6cc', 0.42);
    box(x, wood, 0, base - low, W + 60, low);
    box(x, blend(wood, '#ffffff', 0.3), 0, base - low - 7 * u, W + 60, 8 * u);
    box(x, blend(wood, '#2a1a20', 0.28), 0, base - 9 * u, W + 60, 9 * u);
    for (let i = 0; i < (W + 60) / (110 * u); i++) {
      x.strokeStyle = blend(wood, '#2a1a20', 0.16);
      x.lineWidth = 2;
      x.strokeRect((i * 110 + 12) * u, base - low + 14 * u, 86 * u, low - 34 * u);
    }
    // Floor
    g = x.createLinearGradient(0, base, 0, H);
    g.addColorStop(0, '#8a5b3c');
    g.addColorStop(1, '#643d28');
    x.fillStyle = g;
    x.fillRect(0, base, W + 60, H - base);
    x.strokeStyle = '#3f241850';
    x.lineWidth = 2;
    for (let j = 0, y = base; y < H; j++) {
      const h = (14 + j * 9) * u;
      x.beginPath();
      x.moveTo(0, y);
      x.lineTo(W + 60, y);
      for (let i = 0; i < W / (150 * u) + 2; i++) {
        const a = (i * 190 + (j % 2) * 90 + ((j * 37) % 50)) * u;
        x.moveTo(a, y);
        x.lineTo(a, y + h);
      }
      x.stroke();
      y += h;
    }
  });
  outside();
}
// What the window shows
function outside() {
  const w = parts.find((p) => p.id === 'window'),
    l = stage.look,
    t = time();
  view = layer(w!.w!, w!.h!, (x) => {
    const g = x.createLinearGradient(0, 0, 0, w!.h!);
    t.sky.forEach((c, i) => g.addColorStop(i / (t.sky.length - 1), c));
    x.fillStyle = g;
    x.fillRect(0, 0, w!.w!, w!.h!);
    for (let i = 0; i < 34 * t.stars; i++) {
      x.fillStyle = `rgba(255,255,255,${rnd(0.3, 0.9)})`;
      disc(x, rnd(0, w!.w!), rnd(0, w!.h! * 0.7), rnd(0.6, 1.5));
    }
    const [mx, my] = { night: [0.72, 0.2], dawn: [0.76, 0.62], day: [0.7, 0.2], dusk: [0.25, 0.62] }[stage.time],
      night = stage.time === 'night',
      r = w!.w! * 0.09;
    x.fillStyle = night ? '#fff6dc30' : '#fff1b840';
    disc(x, mx * w!.w!, my * w!.h!, r * 2);
    x.fillStyle = night ? '#fff6dc' : stage.time === 'day' ? '#fff0b0' : '#ffd08a';
    disc(x, mx * w!.w!, my * w!.h!, r);
    const hill = (c: string, y: number, a: number, s: number) => {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0, w!.h!);
      for (let i = 0; i <= 20; i++) x.lineTo((i / 20) * w!.w!, w!.h! * (y - a * Math.sin(i / s + y * 9)));
      x.lineTo(w!.w!, w!.h!);
      x.fill();
    };
    hill(lit(l.far, 0.35), 0.72, 0.05, 3);
    hill(l.white ? pale('#dfe9f8', 0.12) : lit(l.near, 0.1), 0.82, 0.04, 4);
    // Two little houses with somebody at home
    for (const [a, s] of [
      [0.2, 1],
      [0.62, 0.8],
    ]) {
      const q = w!.w! * 0.075 * s,
        y = w!.h! * 0.84;
      box(x, lit('#b98a6a'), a * w!.w! - q, y - q * 1.3, q * 2, q * 1.5);
      shape(
        x,
        l.white ? pale('#ffffff') : lit('#8a4a3f'),
        [a * w!.w! - q * 1.3, y - q * 1.2],
        [a * w!.w!, y - q * 2.4],
        [a * w!.w! + q * 1.3, y - q * 1.2],
      );
      box(x, dark() ? '#ffd877' : '#c5e2ee', a * w!.w! - q * 0.35, y - q * 0.9, q * 0.7, q * 0.6);
    }
    hill(l.white ? pale('#ffffff') : lit(l.hill), 0.93, 0.03, 5);
  });
}
const part = (id: string, x: number, y: number, s: number, area: number[], more = {}) => ({
  id,
  x,
  y,
  s,
  area,
  hot: 0,
  go: 0,
  ...more,
});

export const roomScene = {
  start() {
    this.size(true);
    fire = room().fire || stage.time === 'night' ? 1 : 0;
    lamp = { on: !dark() ? false : Math.random() < 0.5, l: 0, a: 0, v: 0 };
    lamp.l = lamp.on ? 1 : 0;
    glow = fire;
    notes = 0;
    train = { a: 0, v: 0.32, boost: 0 };
    falls = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(0.6, 1.2), a: rnd(0, 6) }));
  },
  size(first: boolean) {
    const { W, H, phone } = stage;
    u = phone ? clamp(W / 640, 0.52, 0.8) : clamp(Math.min(W / 1440, H / 860), 0.62, 1.7);
    base = H * (phone ? 0.89 : 0.83);
    const kept = parts;
    parts = phone
      ? [
          part('window', W * 0.2, H * 0.72, 1, [-0.5, 0, 0.5, 1], { w: W * 0.3, h: H * 0.115 }),
          part('fire', W * 0.8, base + 8, u * 0.92, [-128, -250, 128, 6]),
          part('corner', W * 0.49, base + 16, u * 0.86, [-70, -250, 70, 6]),
          part('cat', W * 0.24, H * 0.965, u * 1.1, [-40, -46, 44, 8]),
          part('train', W * 0.62, H * 0.955, u, [0, 0, 0, 0]),
        ]
      : [
          part('window', W * 0.115, H * 0.13, 1, [-0.5, 0, 0.5, 1], { w: 236 * u, h: 330 * u }),
          part('lamp', W * 0.236, 0, u, [-46, 96, 46, 178]),
          part('clock', W * 0.808, H * 0.2, u, [-42, -56, 42, 120]),
          part('picture', W * 0.915, H * 0.27, u, [-84, -66, 84, 66], { a: 0, v: 0, n: 0 }),
          part('fire', W * 0.875, base + 16 * u, u * 1.06, [-128, -250, 128, 6]),
          part('corner', W * 0.125, base + 52 * u, u * 1.05, [-84, -260, 84, 6]),
          part('music', W * 0.292, base + 38 * u, u * 0.92, [-56, -128, 62, 4], { on: false }),
          part('cat', W * 0.708, H * 0.945, u * 1.35, [-40, -46, 44, 8]),
          part('train', W * 0.5, H * 0.925, u, [0, 0, 0, 0]),
        ];
    if (kept)
      for (const p of parts) {
        const o = kept.find((k) => k.id === p.id);
        if (o && !first) Object.assign(p, { go: o.go, on: o.on, n: o.n });
      }
    veil = document.createElement('canvas');
    veil.width = Math.ceil(W / 5);
    veil.height = Math.ceil(H / 5);
    veiled = veil.getContext('2d');
    paint();
  },
  turned: () => outside(),
  hit() {
    const { mouse } = stage;
    // The things in the front come last.
    return [...parts].reverse().find((p) => {
      if (p.id === 'train')
        return this.wagons().some((w) => Math.hypot(w.x - mouse.x, w.y - 12 * u - mouse.y) < 27 * u);
      const a = p.w ? (mouse.x - p.x) / p.w : (mouse.x - p.x) / p.s,
        b = p.h ? (mouse.y - p.y) / p.h : (mouse.y - p.y) / p.s,
        [l, t, r, d] = p.area;
      return a > l && a < r && b > t && b < d;
    });
  },
  press() {
    const p = this.hit(),
      { mouse, season, look } = stage;
    if (!p) {
      // A knock on the wall: whatever the season brings comes down.
      const what = ({ firefly: 'petal', heart: 'heart' } as Record<string, string>)[look.falls] || look.falls;
      shed(what, mouse.x, mouse.y, 9, 18, 10);
      return;
    }
    p.go = 1;
    const at = (a: number, b: number): Point => [p.x + a * p.s, p.y + b * p.s];
    if (p.id === 'window') p.shut = !p.shut;
    else if (p.id === 'lamp') {
      lamp.on = !lamp.on;
      lamp.v! += (mouse.x < p.x ? 1 : -1) * 2.6;
    } else if (p.id === 'fire') {
      // The stockings hold something, the fire goes on and off.
      if ((mouse.y - p.y) / p.s < -128) {
        const colours = { snow: '#ffffff' }[room().hang] ? ['#ffffff', '#cfe2ff'] : undefined;
        burst(mouse.x, mouse.y, 14, colours, 0.5);
        prize(mouse.x, mouse.y - 14);
        p.swing = 1;
      } else {
        fire = fire ? 0 : 1;
        const [a, b] = at(0, -50);
        if (fire) for (let i = 0; i < 26; i++) spark(a + rnd(-40, 40) * p.s, b, one(['#ffb347', '#ffe08a']), 3);
        else for (let i = 0; i < 5; i++) puff(a + rnd(-30, 30) * p.s, b, 12 * p.s);
      }
    } else if (p.id === 'cat') {
      const [a, b] = at(16, -46);
      shed('heart', a, b, 4, 9, 4);
    } else if (p.id === 'train') {
      train.boost = 2.4;
      const e = this.wagons()[0];
      for (let i = 0; i < 4; i++) puff(e.x, e.y - 40 * u, 7 * u);
    } else if (p.id === 'clock') ring(...at(0, 0), '#ffe08a', 80 * p.s);
    else if (p.id === 'picture') {
      p.v! += (mouse.x < p.x ? -1 : 1) * 2.4;
      p.n = (p.n || 0) + 1;
    } else if (p.id === 'music') p.on = !p.on;
    else if (p.id === 'corner') {
      const [a, b] = at(0, -150),
        s = p.s;
      if (season === 'newyear') {
        const [c, d] = at(-28, -138);
        burst(c, d, 34, ['#fff6d8', '#f2c14e', '#ffffff'], 0.9);
        firework(p.x + rnd(0, 200) * s, stage.H * rnd(0.12, 0.26), d);
      } else if (season === 'christmas') {
        shed('needle', a, b + 20 * s, 14, 50 * s, 50 * s, ['#2f7f5a', '#4fae72']);
        prize(a, b - 110 * s, 'star');
      } else if (season === 'winter') shed('snow', a, b, 40, 44 * s, 60 * s);
      else if (season === 'valentine') shed('heart', a, b, 12, 40 * s, 30 * s);
      else if (season === 'spring') shed('petal', a, b - 30 * s, 22, 60 * s, 40 * s);
      else if (season === 'easter') burst(a, b + 90 * s, 22, ['#f7a8b8', '#f7d774', '#8fd3d8', '#c3a6f0'], 0.7);
      else if (season === 'autumn') shed('leaf', a, b, 16, 50 * s, 40 * s);
      else if (season === 'halloween') shed('bat', a, b, 7, 30 * s, 30 * s);
      else p.fast = 5;
    }
  },
  wagons() {
    const t = parts.find((p) => p.id === 'train'),
      [rx, ry] = this.track();
    return [0, 1, 2, 3].map((i) => {
      const a = train.a - (i * 58 * u) / rx;
      return { x: t!.x + Math.cos(a) * rx, y: t!.y + Math.sin(a) * ry, a, i };
    });
  },
  track: () => (stage.phone ? [118 * u, 21 * u] : [270 * u, 37 * u]),
  draw(dt: number) {
    const { x, now, view: v } = stage,
      hit = this.hit();
    for (const p of parts) {
      p.hot = mix(p.hot, hit === p ? 1 : 0, Math.min(1, dt * 8));
      p.go = Math.max(0, p.go - dt * 0.7);
    }
    glow = mix(glow, fire, Math.min(1, dt * 3));
    lamp.l = mix(lamp.l, lamp.on ? 1 : 0, Math.min(1, dt * 9));
    x.drawImage(back.c, -30 - v.x * 5, 0, back.w, back.h);
    const w = parts.find((p) => p.id === 'window'),
      open = (w!.o || 0) < 0.6,
      shine = (flat: boolean) => open && beam(w!.x - w!.w! / 2, w!.y, w!.w!, w!.h!, stage.H, 1, base, flat);
    shine(true);
    const front = ['train', 'cat'];
    for (const p of parts) {
      if (front.includes(p.id)) continue;
      x.save();
      (this as unknown as Record<string, (p: Part, dt: number) => void>)[p.id](p, dt);
      x.restore();
      // They hang on the wall, behind the cord of the lamp.
      if (p.id === 'window') this.lights();
    }
    const t = parts.find((p) => p.id === 'train'),
      c = parts.find((p) => p.id === 'cat');
    x.save();
    this.train(t, dt);
    x.restore();
    x.save();
    this.cat(c);
    x.restore();
    this.shade();
    shine(false);
    // The fire warms everything near it.
    const f = parts.find((p) => p.id === 'fire');
    x.save();
    x.globalCompositeOperation = 'lighter';
    halo(
      f!.x,
      f!.y - 50 * f!.s,
      420 * f!.s,
      '255,130,50',
      glow * (0.2 + 0.03 * Math.sin(now * 9) + 0.02 * Math.sin(now * 23)),
    );
    const l = parts.find((p) => p.id === 'lamp');
    if (l && lamp.l > 0.02) {
      x.translate(l.x, 0);
      x.rotate(-lamp.a);
      x.translate(0, 158 * l.s);
      cone(x, 42 * l.s, 560 * u, (g) => {
        g.addColorStop(0, `rgba(255,205,120,${0.031 * lamp.l})`);
        g.addColorStop(1, 'rgba(255,205,120,0)');
      });
    }
    x.restore();
  },
  // Darkness with holes where the light is
  shade() {
    const { x, W, H, now } = stage,
      deep = clamp((1 - daylight()) * 0.66 - 0.2 * lamp.l, 0, 1),
      c = veiled!;
    if (deep < 0.02) return;
    c.setTransform(0.2, 0, 0, 0.2, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, W, H);
    c.fillStyle = `rgba(10,12,34,${deep})`;
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'destination-out';
    const hole = (a: number, b: number, r: number, o: number) => {
      const g = c.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, `rgba(0,0,0,${o})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(a - r, b - r, r * 2, r * 2);
    };
    for (const p of parts) {
      if (p.id === 'fire') hole(p.x, p.y - 60 * p.s, (430 + 12 * Math.sin(now * 11)) * p.s, 0.95 * glow);
      if (p.id === 'lamp' && lamp.l > 0.02) {
        // The shade itself, and the light below it
        hole(p.x + Math.sin(lamp.a) * 130 * u, 130 * u, 100 * u, 0.55 * lamp.l);
        c.save();
        c.translate(p.x, 0);
        c.rotate(-lamp.a);
        c.translate(0, 158 * p.s);
        cone(c, 42 * p.s, 640 * u, (g) => {
          g.addColorStop(0, `rgba(0,0,0,${0.2 * lamp.l})`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
        });
        c.restore();
      }
      if (p.id === 'window' && !p.shut) {
        c.fillStyle = 'rgba(0,0,0,.85)';
        c.fillRect(p.x - p.w! / 2, p.y, p.w!, p.h!);
        hole(p.x, p.y + p.h!, p.w! * 0.9, 0.35);
      }
      if (p.id === 'corner' && ['christmas', 'halloween', 'newyear'].includes(stage.season))
        hole(p.x, p.y - 120 * p.s, 210 * p.s, 0.85);
    }
    x.drawImage(veil, 0, 0, W, H);
  },
  window(p: Part & { w: number; h: number }, dt: number) {
    const { x, look: l, now } = stage,
      { w, h } = p,
      wood = '#f3e8d6';
    p.o = mix(p.o ?? 0, p.shut ? 1 : 0, Math.min(1, dt * 4));
    x.translate(p.x, p.y);
    box(x, wood, -w / 2 - 12 * u, -12 * u, w + 24 * u, h + 24 * u, 5 * u);
    x.drawImage(view.c, -w / 2, 0, w, h);
    x.save();
    x.beginPath();
    x.rect(-w / 2, 0, w, h);
    x.clip();
    const kind = l.falls;
    if (kind !== 'firefly' || dark())
      for (const f of falls) {
        const rise =
          kind === 'heart' || kind === 'firefly'
            ? -0.04
            : ({ snow: 0.16, bat: 0.01 } as Record<string, number>)[kind] || 0.11;
        f.y = (f.y + rise * f.z * dt + 1) % 1;
        f.x = (f.x + Math.sin(now * 0.7 + f.a) * 0.02 * dt + (kind === 'bat' ? 0.08 * f.z * dt : 0)) % 1;
        x.save();
        x.translate((f.x - 0.5) * w, f.y * h);
        if (kind === 'firefly') {
          x.fillStyle = `rgba(255,238,150,${Math.max(0, Math.sin(now * 1.6 + f.a * 3))})`;
          disc(x, 0, 0, 2 * f.z);
        } else if (kind !== 'bat' || f.a < 2) {
          if (kind !== 'bat' && kind !== 'heart') x.rotate(f.a + now * 0.6);
          piece(
            x,
            kind,
            ({ snow: 2, bat: 5 } as Record<string, number>)[kind]! * f.z * 1 || 3 * f.z,
            COLOURS[kind][0],
            now + f.a,
          );
        }
        x.restore();
      }
    // Frost in the corners when it's cold
    if (l.white) {
      for (const [a, b] of [
        [-0.5, 0],
        [0.5, 0],
        [-0.5, 1],
        [0.5, 1],
      ]) {
        const g = x.createRadialGradient(a * w, b * h, 0, a * w, b * h, w * 0.4);
        g.addColorStop(0, 'rgba(235,245,255,.75)');
        g.addColorStop(1, 'rgba(235,245,255,0)');
        x.fillStyle = g;
        x.fillRect(-w / 2, 0, w, h);
      }
    }
    x.fillStyle = `rgba(255,255,255,${0.05 + 0.07 * p.hot})`;
    shape(x, x.fillStyle, [-w * 0.4, 0], [-w * 0.1, 0], [-w * 0.44, h], [-w * 0.74, h]);
    x.restore();
    box(x, wood, -4 * u, 0, 8 * u, h);
    box(x, wood, -w / 2, h * 0.42, w, 8 * u);
    if (l.white) {
      x.fillStyle = pale('#ffffff');
      x.beginPath();
      x.ellipse(-w * 0.22, h, w * 0.25, 9 * u, 0, Math.PI, 0);
      x.ellipse(w * 0.26, h, w * 0.22, 6 * u, 0, Math.PI, 0);
      x.fill();
    }
    box(x, '#ffffff', -w / 2 - 22 * u, h + 4 * u, w + 44 * u, 14 * u, 4 * u);
    // Curtains that close
    const c = room().rug[0];
    box(x, '#c9a05a', -w / 2 - 34 * u, -30 * u, w + 68 * u, 7 * u, 3 * u);
    for (const f of [-1, 1]) {
      const wide = mix(w * 0.17, w * 0.56, p.o!) * (1 + 0.05 * p.hot),
        n = 5;
      x.save();
      x.scale(f, 1);
      x.translate(w / 2 + 24 * u, -26 * u);
      for (let i = 0; i < n; i++) {
        const a = -(i / n) * wide,
          s = Math.sin(now * 0.9 + i) * 2 * u;
        shape(
          x,
          blend(c, i % 2 ? '#ffffff' : '#1a1030', i % 2 ? 0.1 : 0.12),
          [a, 0],
          [a - wide / n - 1, 0],
          [a - (wide / n) * 1.05 + s, h + 48 * u],
          [a + s, h + 48 * u],
        );
      }
      x.restore();
    }
  },
  lamp(p: { x: number; s: number; hot: number; go: number }, dt: number) {
    const { x } = stage;
    lamp.v! += (-lamp.a * 9 - lamp.v * 0.8) * dt;
    lamp.a += lamp.v * dt * 0.5;
    x.translate(p.x, 0);
    x.rotate(-lamp.a);
    x.scale(p.s, p.s);
    box(x, '#2a2230', -1.5, 0, 3, 112);
    const c = blend(room().rug[2], '#ffb060', 0.14 * lamp.l + 0.15 * p.hot);
    shape(x, c, [-17, 108], [17, 108], [44, 156], [-44, 156]);
    box(x, blend(room().rug[1], '#fff0c0', 0.6 * lamp.l), -46, 152, 92, 6, 3);
    x.fillStyle = blend('#8a8494', '#fff6d0', lamp.l);
    x.beginPath();
    x.arc(0, 157, 13, 0, Math.PI);
    x.fill();
    x.strokeStyle = '#e8d9b8';
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(27, 156);
    x.lineTo(27, 178 + p.go * 6);
    x.stroke();
    x.fillStyle = '#e8d9b8';
    disc(x, 27, 180 + p.go * 6, 3.4);
  },
  clock(p: { x: number; y: number; s: number; go: number; hot: number }) {
    const { x, now, season } = stage,
      d = new Date(),
      wood = '#6f4630';
    x.translate(p.x, p.y);
    x.scale(p.s, p.s);
    box(x, blend(wood, '#1a1030', 0.2), -30, 30, 60, 78, 6);
    box(x, '#2a1a18', -22, 36, 44, 64, 4);
    x.save();
    x.translate(0, 30);
    x.rotate(Math.sin(now * Math.PI) * 0.24);
    box(x, '#d9b25a', -1.6, 0, 3.2, 48);
    x.fillStyle = '#f2c14e';
    season === 'valentine' ? (x.translate(0, 52), heart(x, 11)) : disc(x, 0, 52, 9.5);
    x.restore();
    shape(x, wood, [-46, -32], [0, -66], [46, -32]);
    box(x, wood, -38, -34, 76, 74, 6);
    // The little door at the top, and who lives there
    if (p.go > 0) {
      const o = Math.sin(Math.min(1, (1 - p.go) * 3) * Math.PI * 0.5) * (p.go < 0.25 ? p.go * 4 : 1);
      x.save();
      x.translate(0, -46);
      x.scale(0.4 + o * 0.9, 0.4 + o * 0.9);
      season === 'halloween'
        ? piece(x, 'bat', 8, '#e0c8ff', now)
        : season === 'valentine'
          ? ((x.fillStyle = '#ff5f86'), heart(x, 12))
          : chick(x, 12);
      x.restore();
    } else box(x, blend(wood, '#ffffff', 0.18), -8, -52, 16, 16, [8, 8, 0, 0]);
    x.fillStyle = blend('#fff6e2', '#ffe9a8', p.hot);
    disc(x, 0, 2, 30);
    x.fillStyle = '#3a2a2a';
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      disc(x, Math.sin(a) * 24, 2 - Math.cos(a) * 24, i % 3 ? 1.3 : 2.6);
    }
    const hand = (a: number, l: number, w: number) => {
      x.save();
      x.translate(0, 2);
      x.rotate(a);
      box(x, '#3a2a2a', -w / 2, -l, w, l + 3, w / 2);
      x.restore();
    };
    const m = d.getMinutes() + d.getSeconds() / 60;
    // Pressed, it does a round.
    const more = p.go * p.go * TAU;
    hand(((d.getHours() % 12) + m / 60) * (TAU / 12) + more, 15, 4);
    hand((m * TAU) / 60 + more * 2, 22, 2.8);
  },
  picture(p: Part, dt: number) {
    const { x, look: l, season } = stage;
    p.v! += (-(p.a || 0) * 14 - p.v! * 1.1) * dt;
    p.a = (p.a || 0) + p.v! * dt * 0.45;
    x.translate(p.x, p.y - 84 * p.s);
    x.rotate(p.a + Math.sin(p.hot * 3) * 0.015);
    x.scale(p.s, p.s);
    x.strokeStyle = '#e8d9b8';
    x.lineWidth = 1.6;
    x.beginPath();
    x.moveTo(-50, 24);
    x.lineTo(0, 0);
    x.lineTo(50, 24);
    x.stroke();
    x.fillStyle = '#2a2230';
    disc(x, 0, 0, 3);
    box(x, '#c9974a', -84, 20, 168, 126, 4);
    box(x, '#f0cf8a', -78, 26, 156, 114, 3);
    const n = (p.n || 0) % 3;
    x.save();
    x.beginPath();
    x.rect(-70, 34, 140, 98);
    x.clip();
    x.translate(0, 83);
    if (n === 0) {
      // The same land in good weather
      box(x, '#9fd4e6', -70, -49, 140, 98);
      x.fillStyle = '#fff0b0';
      disc(x, 34, -22, 13);
      x.fillStyle = l.far;
      x.beginPath();
      x.moveTo(-70, 49);
      x.lineTo(-70, 10);
      x.quadraticCurveTo(-30, -30, 14, 14);
      x.quadraticCurveTo(44, -6, 70, 8);
      x.lineTo(70, 49);
      x.fill();
      x.fillStyle = l.white ? '#f4f8ff' : l.hill;
      x.beginPath();
      x.ellipse(-10, 62, 100, 40, 0, 0, TAU);
      x.fill();
      if (l.white) {
        x.translate(-22, 34);
        snowman(x, 30);
      } else {
        box(x, '#6a4a34', -26, 6, 6, 28);
        x.fillStyle =
          season === 'autumn' ? '#d9772e' : season === 'spring' || season === 'easter' ? '#f7a8c0' : '#4f9a56';
        disc(x, -23, -3, 19);
      }
    } else if (n === 1) {
      box(x, room().rug[1], -70, -49, 140, 98);
      x.translate(0, 8);
      gift(x, 60, l.gifts[0]);
    } else {
      box(x, blend(room().rug[0], '#10142a', 0.3), -70, -49, 140, 98);
      x.fillStyle = '#ffe08a';
      const k = ({ valentine: 'heart', newyear: 'star', christmas: 'star' } as Record<string, string>)[season] || 'key';
      if (season === 'halloween') pumpkin(x, 34);
      else if (season === 'easter') egg(x, 34, '#f7a8b8');
      else PRIZES[k](x, 34);
    }
    x.restore();
    x.fillStyle = '#ffffff1c';
    shape(x, x.fillStyle, [-70, 34], [-20, 34], [-60, 132], [-70, 132]);
  },
  fire(p: Part, dt: number) {
    const { x, now, season, look: l } = stage,
      r = room(),
      brick = blend('#a5574a', r.wall, 0.16),
      stone = '#e6d8c4';
    p.swing = Math.max(0, (p.swing || 0) - dt * 0.6);
    x.translate(p.x, p.y);
    x.scale(p.s, p.s);
    box(x, '#5f5560', -140, -12, 280, 18, 4);
    box(x, brick, -118, -194, 236, 186);
    x.fillStyle = blend(brick, '#2a1420', 0.24);
    for (let j = 0; j < 12; j++) {
      x.fillRect(-118, -194 + j * 15.5, 236, 2);
      for (let i = 0; i < 8; i++) x.fillRect(-118 + i * 31 + (j % 2) * 15, -194 + j * 15.5, 2, 15.5);
    }
    // The hearth
    x.fillStyle = '#1b1218';
    x.beginPath();
    x.moveTo(-74, -10);
    x.lineTo(-74, -92);
    x.quadraticCurveTo(0, -142, 74, -92);
    x.lineTo(74, -10);
    x.fill();
    x.save();
    x.clip();
    if (glow > 0.01) {
      const g = x.createRadialGradient(0, -20, 0, 0, -20, 110);
      g.addColorStop(0, `rgba(255,140,50,${0.75 * glow})`);
      g.addColorStop(1, 'rgba(255,90,30,0)');
      x.fillStyle = g;
      x.fillRect(-90, -140, 180, 140);
    }
    for (const [a, t] of [
      [-6, 0.12],
      [6, -0.14],
      [0, 0.02],
    ]) {
      x.save();
      x.translate(a, -20 - (t === 0.02 ? 11 : 0));
      x.rotate(t);
      box(x, '#6f452c', -46, -7, 92, 14, 7);
      x.fillStyle = '#c99a62';
      disc(x, 44, 0, 6.4);
      x.restore();
    }
    // In the warm months flowers stand where the fire was.
    if (!r.fire && glow < 0.5) {
      x.globalAlpha = 1 - glow * 2;
      box(x, '#f3e8d6', -16, -50, 32, 38, [4, 4, 12, 12]);
      for (let i = -3; i < 4; i++) {
        const a = i * 0.24 + Math.sin(now + i) * 0.02;
        x.save();
        x.translate(0, -48);
        x.rotate(a);
        box(x, '#4f9a56', -1.4, -36, 2.8, 36);
        x.fillStyle = l.gifts[(i + 3) % l.gifts.length];
        for (let k = 0; k < 5; k++) disc(x, Math.cos(k * 1.257) * 5, -40 + Math.sin(k * 1.257) * 5, 4.4);
        x.fillStyle = '#fff1b0';
        disc(x, 0, -40, 3.4);
        x.restore();
      }
      x.globalAlpha = 1;
    }
    const tint = season === 'halloween' ? ['#7a3fd0', '#a06af0', '#8fe39a'] : ['#f0592a', '#ff9a3c', '#ffe08a'];
    if (glow > 0.02)
      tint.forEach((c, k) => {
        x.fillStyle = c;
        for (let i = -2; i < 3; i++) {
          const s = (1 - k * 0.27) * glow * (1.16 - Math.abs(i) * 0.2),
            f = Math.sin(now * (7 + i) + i * 2 + k) * 7,
            q = 58 + 14 * Math.sin(now * 9 + i * 1.7) + 9 * Math.sin(now * 17 + i);
          x.beginPath();
          x.moveTo(i * 19 - 17 * s, -26);
          x.bezierCurveTo(
            i * 19 - 22 * s,
            -26 - q * 0.5 * s,
            i * 17 + f - 5,
            -26 - q * 0.6 * s,
            i * 16 + f,
            -26 - q * s,
          );
          x.bezierCurveTo(i * 17 + f + 6, -26 - q * 0.5 * s, i * 19 + 22 * s, -26 - q * 0.4 * s, i * 19 + 17 * s, -26);
          x.fill();
        }
      });
    x.restore();
    if (glow > 0.5 && Math.random() < dt * 5) spark(p.x + rnd(-40, 40) * p.s, p.y - rnd(40, 90) * p.s, '#ffb75a', 1.4);
    x.strokeStyle = '#2a2230';
    x.lineWidth = 3;
    x.beginPath();
    for (let i = -4; i < 5; i++) {
      x.moveTo(i * 16, -8);
      x.lineTo(i * 16, -34);
    }
    x.moveTo(-70, -34);
    x.lineTo(70, -34);
    x.stroke();
    box(x, stone, -134, -208, 268, 16, 3);
    box(x, blend(stone, '#2a1a20', 0.18), -124, -193, 248, 6);
    this.shelf(p);
  },
  // On the shelf and under it
  shelf(p: Part) {
    const { x, now, look: l, season } = stage,
      kind = room().hang,
      hot = p.swing || 0;
    // Candles, or what stands there in this season
    for (const f of [-1, 1]) {
      x.save();
      x.translate(f * 108, -208);
      box(x, '#d9b25a', -9, -4, 18, 4, 2);
      box(x, season === 'halloween' ? '#2f2445' : room().rug[1], -5, -34, 10, 31, 2);
      if (dark()) {
        x.fillStyle = `rgba(255,190,90,${0.18 + 0.05 * Math.sin(now * 8 + f)})`;
        disc(x, 0, -42, 17);
      }
      x.fillStyle = '#ffcf6a';
      x.beginPath();
      x.moveTo(-3.4, -36);
      x.quadraticCurveTo(-3, -44, Math.sin(now * 7 + f) * 1.5, -50);
      x.quadraticCurveTo(4, -43, 3.4, -36);
      x.fill();
      x.restore();
    }
    [-62, -20, 22, 64].forEach((a, i) => {
      x.save();
      x.translate(a, -208);
      const s = 15;
      if (season === 'winter') i % 2 ? snowman(x, 27) : (x.translate(0, -s), TOYS.snowball(x, s * 0.9));
      else if (season === 'halloween')
        (x.translate(0, -s * 0.78), pumpkin(x, s, 0.4 + 0.6 * Math.abs(Math.sin(now * 2 + i))));
      else if (season === 'easter')
        i % 2 ? (x.translate(0, -s * 0.8), chick(x, s)) : (x.translate(0, -s * 0.9), egg(x, s, l.gifts[i % 5]));
      else if (season === 'autumn') (x.translate(0, -s * 0.8), i % 2 ? TOYS.apple(x, s * 0.9) : pumpkin(x, s, 0));
      else if (season === 'summer') (x.translate(0, -s), TOYS.beachball(x, s));
      else if (season === 'valentine' && i % 2) (x.translate(0, -s * 0.9), TOYS.heart(x, s));
      else if (season === 'spring') {
        box(x, l.gifts[i % 5], -9, -14, 18, 14, [2, 2, 6, 6]);
        x.fillStyle = '#4f9a56';
        x.fillRect(-1, -28, 2, 15);
        x.fillStyle = l.gifts[(i + 2) % 5];
        for (let k = 0; k < 5; k++) disc(x, Math.cos(k * 1.257) * 4.6, -31 + Math.sin(k * 1.257) * 4.6, 4);
        x.fillStyle = '#fff1b0';
        disc(x, 0, -31, 2.8);
      } else {
        x.translate(0, -13);
        gift(x, 27, l.gifts[i % 5]);
      }
      x.restore();
    });
    const n = 5;
    for (let i = 0; i < n; i++) {
      const a = -96 + i * 48,
        t = Math.sin(now * 1.3 + i) * 0.04 + Math.sin(now * 11 + i) * 0.35 * hot + p.hot * 0.05 * Math.sin(now * 7 + i),
        c = l.gifts[i % l.gifts.length];
      if (i) {
        x.strokeStyle = l.lights || season === 'christmas' ? '#3f8a5a' : '#ead9b8';
        x.lineWidth = season === 'christmas' ? 6 : 1.8;
        x.beginPath();
        x.moveTo(a - 48, -190);
        x.quadraticCurveTo(a - 24, -170, a, -190);
        x.stroke();
        if (l.lights)
          for (const q of [0.3, 0.7]) {
            x.fillStyle = blend(
              '#3a3040',
              LAMPS[(i * 2 + (q > 0.5 ? 1 : 0)) % 5],
              0.55 + 0.45 * Math.sin(now * 3 + i + q * 9),
            );
            disc(x, a - 48 + q * 48, -190 + 40 * q * (1 - q), 3.2);
          }
      }
      x.save();
      x.translate(a, -190);
      x.rotate(t);
      if (kind === 'sock') {
        const q = i % 2 ? '#2f7f5a' : '#c8443f';
        x.fillStyle = q;
        x.beginPath();
        x.moveTo(-8, 2);
        x.lineTo(8, 2);
        x.lineTo(8, 24);
        x.quadraticCurveTo(20, 26, 19, 34);
        x.quadraticCurveTo(17, 40, -2, 38);
        x.quadraticCurveTo(-9, 36, -8, 24);
        x.fill();
        box(x, '#ffffff', -10, 0, 20, 8, 3);
      } else if (kind === 'flag') shape(x, c, [-14, 1], [14, 1], [0, 24]);
      else {
        box(x, '#ead9b8', -0.7, 0, 1.4, 12);
        x.translate(0, 21);
        if (kind === 'egg') egg(x, 11, c);
        else if (kind === 'star') ((x.fillStyle = '#f2c14e'), star(x, 11));
        else if (kind === 'snow') {
          x.fillStyle = '#eaf4ff';
          for (let k = 0; k < 3; k++) {
            x.rotate(TAU / 6);
            x.fillRect(-11, -1.3, 22, 2.6);
          }
        } else {
          if (kind !== 'bat' && kind !== 'heart') x.rotate(1.3);
          piece(
            x,
            kind,
            kind === 'heart' ? 7 : kind === 'bat' ? 7 : 6.4,
            kind === 'bat' ? '#1c1128' : COLOURS[kind][i % 3],
            kind === 'bat' ? now * 0.2 : 0,
          );
        }
      }
      x.restore();
    }
  },
  corner(p: { x: number; y: number; s: number; go: number; hot: number }, dt: number) {
    const { x, now, season, look: l } = stage;
    x.translate(p.x, p.y);
    x.scale(p.s, p.s);
    const sway = Math.sin(now * 14) * p.go * 0.04 + p.hot * 0.012 * Math.sin(now * 5);
    x.fillStyle = '#0000002a';
    x.beginPath();
    x.ellipse(0, 0, 78, 9, 0, 0, TAU);
    x.fill();
    CORNERS[season]!(x, sway, p, l, now, dt);
  },
  music(p: Part, dt: number) {
    const { x, now } = stage;
    p.turn = (p.turn || 0) + dt * (p.on ? 5 : 0);
    x.translate(p.x, p.y);
    x.scale(p.s, p.s);
    const wood = '#7a4c33';
    for (const a of [-40, 34]) box(x, blend(wood, '#1a1030', 0.25), a, -32, 7, 32);
    x.translate(0, 28);
    box(x, wood, -52, -68, 104, 11, 3);
    box(x, '#9a6238', -34, -86, 64, 19, 4);
    x.save();
    x.translate(-4, -88);
    x.scale(1, 0.26);
    x.fillStyle = '#17131c';
    disc(x, 0, 0, 29);
    x.fillStyle = stage.look.gifts[2];
    disc(x, 0, 0, 10);
    x.rotate(p.turn!);
    box(x, '#ffffff50', 12, -1.4, 14, 2.8);
    x.restore();
    const b = p.on ? 1 + 0.05 * Math.sin(now * 12) : 1 + 0.03 * p.hot;
    x.save();
    x.translate(26, -88);
    x.scale(b, b);
    x.strokeStyle = '#c9974a';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(2, 0);
    x.quadraticCurveTo(20, -14, 8, -28);
    x.stroke();
    shape(x, '#d9a84a', [12, -24], [2, -30], [-34, -30], [2, -66]);
    x.fillStyle = '#f2cf7a';
    x.beginPath();
    x.ellipse(-16, -48, 11, 26, 0.78, 0, TAU);
    x.fill();
    x.fillStyle = '#7a5020';
    x.beginPath();
    x.ellipse(-15, -47, 6, 17, 0.78, 0, TAU);
    x.fill();
    x.restore();
    if (p.on && (notes -= dt) < 0) {
      notes = 0.5;
      p.list = [...(p.list || []), { t: 0, x: rnd(-9, 9), c: one(stage.look.gifts), d: Math.random() < 0.5 }];
    }
    p.list = (p.list || []).filter((n) => (n.t += dt) < 2.2);
    for (const n of p.list) {
      x.save();
      x.globalAlpha = Math.min(1, (2.2 - n.t) * 1.4, n.t * 5);
      x.translate(-4 + n.x - n.t * 22 + Math.sin(n.t * 4) * 7, -138 - n.t * 34);
      x.fillStyle = blend(n.c, '#ffffff', 0.25);
      x.beginPath();
      x.ellipse(0, 0, 6, 4.4, -0.4, 0, TAU);
      x.fill();
      x.fillRect(4, -19, 2, 19);
      if (n.d) {
        x.beginPath();
        x.ellipse(15, -3, 6, 4.4, -0.4, 0, TAU);
        x.fill();
        x.fillRect(19, -22, 2, 19);
        shape(x, x.fillStyle, [4, -20], [21, -23], [21, -18], [4, -15]);
      } else shape(x, x.fillStyle, [5, -19], [13, -12], [12, -8], [5, -13]);
      x.restore();
    }
  },
  cat(p: Part | undefined) {
    const { x, now, mouse, season } = stage,
      c = '#5b4d6e',
      up = p!.go > 0 || p!.hot > 0.3 ? 1 : 0,
      q = '#cdbfe0';
    p!.up = mix(p!.up || 0, up, 0.12);
    x.translate(p!.x, p!.y);
    x.scale(p!.s, p!.s);
    x.fillStyle = '#00000030';
    x.beginPath();
    x.ellipse(0, 4, 40, 6, 0, 0, TAU);
    x.fill();
    const breath = 1 + Math.sin(now * 1.7) * 0.025;
    x.strokeStyle = c;
    x.lineWidth = 7;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-26, -5);
    x.bezierCurveTo(-46, 4, -30, 9 - p!.up * 12, -10 - p!.up * 30, 3 - p!.up * (24 + Math.sin(now * 3) * 6));
    x.stroke();
    x.fillStyle = c;
    x.beginPath();
    x.ellipse(-2, -13 * breath, 31, 16 * breath, 0, 0, TAU);
    x.fill();
    x.fillStyle = blend(c, '#1a1030', 0.18);
    for (const a of [-14, -5, 4]) {
      x.beginPath();
      x.ellipse(a, -23, 2, 6, 0.1, 0, TAU);
      x.fill();
    }
    x.translate(23, -15 - p!.up * 13);
    x.fillStyle = c;
    disc(x, 0, 0, 13.5);
    shape(x, c, [-12, -5], [-11, -21], [-1, -12]);
    shape(x, c, [12, -5], [11, -21], [1, -12]);
    shape(x, '#e8a0b0', [-9, -9], [-9, -16], [-4, -12]);
    shape(x, '#e8a0b0', [9, -9], [9, -16], [4, -12]);
    x.fillStyle = q;
    x.beginPath();
    x.ellipse(0, 5, 7, 5, 0, 0, TAU);
    x.fill();
    if (p!.up > 0.5) {
      const lx = clamp((mouse.x - p!.x) / 90, -1, 1) * 1.4;
      for (const f of [-1, 1]) {
        x.fillStyle = '#ffe27a';
        disc(x, f * 5.6, -2, 3.8);
        x.fillStyle = '#1a1220';
        x.beginPath();
        x.ellipse(f * 5.6 + (mouse.x > -900 ? lx : 0), -2, 1.3, 3, 0, 0, TAU);
        x.fill();
      }
    } else {
      x.strokeStyle = '#1a1220';
      x.lineWidth = 1.6;
      x.beginPath();
      for (const f of [-1, 1]) {
        x.moveTo(f * 5.6 - 3, -2);
        x.quadraticCurveTo(f * 5.6, 1, f * 5.6 + 3, -2);
      }
      x.stroke();
      // Fast asleep
      x.fillStyle = '#ffffffb0';
      x.font = '700 11px sans-serif';
      for (let i = 0; i < 2; i++) {
        const t = (now * 0.35 + i / 2) % 1;
        x.globalAlpha = Math.sin(t * Math.PI) * 0.8;
        x.fillText('z', 11 + t * 13 + i * 2, -16 - t * 24);
      }
      x.globalAlpha = 1;
    }
    x.fillStyle = '#e8808f';
    disc(x, 0, 2.6, 1.6);
    if (season === 'christmas') {
      shape(x, '#d9534a', [-9, -10], [13, -27], [8, -9]);
      box(x, '#ffffff', -10, -13, 20, 5, 2.5);
      x.fillStyle = '#ffffff';
      disc(x, 13, -27, 3.4);
    } else if (season === 'halloween') {
      box(x, '#221833', -15, -13, 30, 3.4, 1.7);
      shape(x, '#221833', [-9, -12], [3, -33], [9, -12]);
      box(x, '#f08a2c', -8, -16, 16, 3.4);
    } else if (season === 'newyear') {
      shape(x, '#f2c14e', [-8, -11], [0, -31], [8, -11]);
      x.fillStyle = '#ff7f9c';
      disc(x, 0, -31, 3.4);
    } else {
      // A bow in the colour of the season
      x.fillStyle = stage.look.gifts[1];
      x.translate(0, 13);
      shape(x, x.fillStyle, [0, 0], [-9, -5], [-9, 5]);
      shape(x, x.fillStyle, [0, 0], [9, -5], [9, 5]);
      disc(x, 0, 0, 2.8);
    }
  },
  train(p: Part | undefined, dt: number) {
    const { x, look: l, now } = stage,
      [rx, ry] = this.track(),
      r = room().rug,
      e = this.wagons();
    train.boost = Math.max(0, train.boost - dt);
    train.v = mix(train.v, p!.hot > 0.5 && !train.boost ? 0.12 : 0.32 + train.boost * 0.5, Math.min(1, dt * 3));
    train.a = (train.a + (train.v * dt * 270 * u) / rx) % TAU;
    if (Math.random() < dt * (1.2 + train.boost * 3)) puff(e[0].x, e[0].y - 42 * u, 5 * u);
    // The rug
    for (const [k, c] of [
      [1.32, r[0]],
      [1.25, r[1]],
      [1.19, r[0]],
      [0.74, r[2]],
      [0.68, r[0]],
    ] as const) {
      x.fillStyle = c;
      x.beginPath();
      x.ellipse(p!.x, p!.y, rx * k, ry * (k + (k > 1 ? 0.24 : -0.06)), 0, 0, TAU);
      x.fill();
    }
    x.save();
    x.translate(p!.x, p!.y);
    x.scale(1, 0.4);
    x.fillStyle = r[1];
    PRIZES[stage.season === 'valentine' ? 'heart' : 'star'](x, 40 * u);
    x.restore();
    // Rails
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU;
      x.strokeStyle = '#4a3328';
      x.lineWidth = 3 * u;
      x.beginPath();
      x.moveTo(p!.x + Math.cos(a) * rx * 0.965, p!.y + Math.sin(a) * ry * 0.87);
      x.lineTo(p!.x + Math.cos(a) * rx * 1.035, p!.y + Math.sin(a) * ry * 1.13);
      x.stroke();
    }
    x.strokeStyle = '#c3c8d6';
    x.lineWidth = 2 * u;
    for (const k of [0, 1]) {
      x.beginPath();
      x.ellipse(p!.x, p!.y, rx * (k ? 1.02 : 0.98), ry * (k ? 1.08 : 0.92), 0, 0, TAU);
      x.stroke();
    }
    // The ones at the back first
    for (const w of [...e].sort((a, b) => a.y - b.y)) {
      const way = -Math.sin(w.a);
      x.save();
      x.translate(w.x, w.y);
      const flat = 0.45 + 0.55 * Math.abs(way),
        s = u * (0.9 + 0.12 * Math.sin(w.a));
      x.scale((way < 0 ? -1 : 1) * s * flat, s);
      x.translate(0, -Math.abs(Math.sin(now * 9 + w.i)) * 0.8);
      const wheel = (a: number) => {
        x.fillStyle = '#2a2230';
        disc(x, a, -4, 6);
        x.fillStyle = '#f2c14e';
        disc(x, a, -4, 2.2);
      };
      if (!w.i) {
        const c = l.gifts[0];
        box(x, blend(c, '#1a1030', 0.2), -23, -36, 20, 30, 3);
        box(x, '#c5e6f2', -19, -31, 12, 11, 2);
        box(x, '#2a2230', -26, -40, 26, 5, 2);
        box(x, c, -6, -24, 28, 18, [2, 9, 4, 2]);
        box(x, '#2a2230', 9, -37, 8, 14, 1);
        box(x, '#2a2230', 6, -40, 14, 5, 2);
        x.fillStyle = '#fff1b0';
        disc(x, 22, -16, 3.6);
        for (const a of [-15, 0, 14]) wheel(a);
      } else {
        const c = l.gifts[w.i % l.gifts.length];
        box(x, '#8a5f40', -22, -13, 44, 8, 2);
        x.save();
        x.translate(0, -25);
        w.i === 2 && ['easter', 'halloween', 'winter'].includes(stage.season)
          ? stage.season === 'easter'
            ? egg(x, 14, c)
            : stage.season === 'winter'
              ? (x.translate(0, 13), snowman(x, 25))
              : (x.translate(0, 1), pumpkin(x, 14))
          : gift(x, 27, c, p!.hot * 0.6);
        x.restore();
        wheel(-13);
        wheel(13);
      }
      x.restore();
    }
  },
  // A string of lights along the ceiling on the big evenings
  lights() {
    const { x, W, now, look: l, season } = stage;
    if (!l.lights && season !== 'summer' && season !== 'halloween') return;
    const n = Math.round(W / (170 * u)) + 1,
      at = (t: number) => 13 * u + Math.abs(Math.sin(t * n * Math.PI)) * 34 * u;
    x.strokeStyle = '#2a2438';
    x.lineWidth = 1.8;
    x.beginPath();
    for (let i = 0; i <= n * 12; i++) x.lineTo((i / (n * 12)) * W, at(i / (n * 12)));
    x.stroke();
    for (let i = 0; i < n * 4; i++) {
      const t = (i + 0.5) / (n * 4),
        c = season === 'halloween' ? ['#ffa040', '#b080ff'][i % 2] : season === 'summer' ? '#ffe2a0' : LAMPS[i % 5],
        o = 0.6 + 0.4 * Math.sin(now * 2.2 + i * 1.7);
      x.fillStyle = alpha(c, 0.24 * o);
      disc(x, t * W, at(t) + 7 * u, 13 * u);
      x.fillStyle = blend('#4a4252', c, 0.35 + 0.65 * o);
      disc(x, t * W, at(t) + 7 * u, 4.6 * u);
    }
  },
};
const pot = (x: Ctx, c: string, w = 26, h = 40) => {
  shape(x, c, [-w, -h], [w, -h], [w * 0.74, 0], [-w * 0.74, 0]);
  box(x, blend(c, '#ffffff', 0.18), -w - 4, -h - 8, w * 2 + 8, 11, 3);
};
// Around 0,0 on the floor, about 250 high
type Corner = (
  x: Ctx,
  sway: number,
  p: Pick<Part, 'go' | 'hot' | 'fast' | 'turn'>,
  l: Look,
  now: number,
  dt: number,
) => void;
const CORNERS: Partial<Record<Season, Corner>> = {
  christmas(x: Ctx, sway: number, p: { go: number }, l: { gifts: string | any[] }, now: number) {
    pot(x, '#a5574a', 24, 26);
    box(x, '#5f4030', -6, -44, 12, 18);
    x.translate(0, -34);
    x.rotate(sway);
    [
      [78, 0, 78],
      [62, -52, 74],
      [44, -100, 70],
      [27, -144, 58],
    ].forEach(([w, y, h], i) => {
      shape(
        x,
        i % 2 ? '#2f7f5a' : '#27704e',
        [-w, y],
        [0, y - h],
        [w, y],
        [w * 0.5, y + 7],
        [0, y + 1],
        [-w * 0.5, y + 7],
      );
    });
    const at = [
      [-50, -8], [-14, -14], [26, -6], [54, -12], [-32, -42], [8, -38], [38, -50], [-38, -68], [-4, -74], [28, -86], [-20, -108], [12, -116], [-8, -146], [9, -164],
    ]; // prettier-ignore
    at.forEach(([a, b], i) => {
      if (i % 2) {
        x.save();
        x.translate(a, b);
        x.rotate(Math.sin(now * 2 + i) * 0.1 - sway * 3);
        TOYS.bauble(x, 8, l.gifts[i % l.gifts.length]);
        x.restore();
      } else {
        const c = LAMPS[(i / 2 + Math.floor(now * (p.go ? 9 : 0.8))) % 5];
        x.fillStyle = alpha(c, 0.35);
        disc(x, a, b, 10);
        x.fillStyle = c;
        disc(x, a, b, 3.6);
      }
    });
    x.fillStyle = `rgba(255,225,130,${0.3 + 0.1 * Math.sin(now * 3)})`;
    disc(x, 0, -206, 24);
    x.fillStyle = '#ffdf7a';
    x.translate(0, -206);
    x.rotate(p.go * 6);
    star(x, 16);
    x.rotate(-p.go * 6);
    for (const [a, s, c] of [
      [-56, 34, 0],
      [54, 40, 2],
      [22, 26, 1],
    ]) {
      x.save();
      x.translate(a, 240 - s / 2 + 3);
      gift(x, s, l.gifts[c]);
      x.restore();
    }
  },
  winter(x: Ctx, sway: number) {
    // Skis and a sledge that came in from the snow
    x.save();
    x.rotate(sway);
    for (const [a, t, c] of [
      [-30, -0.07, '#d9534a'],
      [-10, 0.05, '#e8b84a'],
    ] as const) {
      x.save();
      x.translate(a, 0);
      x.rotate(t);
      box(x, c, -6, -236, 12, 236, 6);
      box(x, '#ffffff', -6, -200, 12, 7);
      box(x, '#ffffff', -6, -60, 12, 7);
      box(x, '#2a2a3a', -8, -120, 16, 26, 3);
      x.restore();
    }
    x.restore();
    x.strokeStyle = '#9aa7c0';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(-62, 0);
    x.lineTo(-52, -190);
    x.moveTo(-68, -12);
    x.lineTo(-54, -12);
    x.stroke();
    x.save();
    x.translate(44, -4);
    x.rotate(-sway - 0.22);
    x.strokeStyle = '#8a5636';
    x.lineWidth = 6;
    x.lineCap = 'round';
    x.beginPath();
    for (const a of [-17, 17]) {
      x.moveTo(a, 0);
      x.lineTo(a, -118);
      x.quadraticCurveTo(a, -134, a * 0.4, -134);
    }
    x.stroke();
    for (let i = 0; i < 5; i++) box(x, i % 2 ? '#c98a52' : '#d99f66', -21, -112 + i * 21, 42, 14, 3);
    x.restore();
    for (const a of [6, 30]) {
      box(x, '#4f7fa5', a - 9, -34, 17, 34, 4);
      box(x, '#3f688a', a - 9, -13, 26, 13, [3, 9, 3, 3]);
      box(x, '#ffffff', a - 11, -38, 21, 9, 4);
    }
  },
  newyear(x, sway, p, l, now) {
    // Bottle in ice, balloons and a table
    for (const [a, h, c] of [
      [18, 236, 0],
      [52, 206, 1],
      [-54, 220, 2],
    ]) {
      const s = Math.sin(now * 0.9 + a) * 6;
      x.strokeStyle = '#e9ecf880';
      x.lineWidth = 1.3;
      x.beginPath();
      x.moveTo(a * 0.3, -70);
      x.quadraticCurveTo(a * 0.6, -120, a + s, -h + 30);
      x.stroke();
      x.save();
      x.translate(a + s, -h);
      TOYS.balloon(x, 27, ['#f2c14e', '#8f7fe0', '#6fe0dc'][c]);
      x.restore();
    }
    shape(x, '#f3eee6', [-62, -70], [62, -70], [70, 0], [-70, 0]);
    x.fillStyle = '#d8cfe0';
    for (const a of [-42, -8, 28]) shape(x, x.fillStyle, [a, -66], [a + 6, -66], [a + 10, 0], [a - 2, 0]);
    box(x, '#ffffff', -68, -76, 136, 9, 4);
    x.save();
    x.translate(-28, -78);
    x.rotate(sway * 2);
    box(x, '#2f5a3f', -9, -44, 18, 44, 5);
    box(x, '#2f5a3f', -4, -62, 8, 22, 2);
    box(x, '#f2c14e', -5, -64, 10, 16, 2);
    box(x, '#fff1c4', -9, -30, 18, 15);
    x.restore();
    shape(x, '#b9c3d8', [-52, -106], [-4, -106], [-10, -76], [-46, -76]);
    for (const a of [20, 44]) {
      x.save();
      x.translate(a, -76);
      x.rotate(sway * (a - 30));
      box(x, '#e6eefc', -1, -20, 2, 20);
      box(x, '#e6eefc', -7, -2, 14, 2, 1);
      shape(x, '#e6eefc90', [-7, -46], [7, -46], [4, -20], [-4, -20]);
      shape(x, '#f2c14ed0', [-6, -38], [6, -38], [3.5, -21], [-3.5, -21]);
      x.fillStyle = '#ffffff';
      for (let i = 0; i < 3; i++) disc(x, Math.sin(i * 4) * 2.4, -22 - ((now * 13 + i * 6) % 16), 1);
      x.restore();
    }
  },
  valentine(x, sway, p, l, now) {
    // A bear with a heart, and roses
    x.save();
    x.translate(38, 0);
    pot(x, '#f4d8de', 20, 34);
    x.rotate(sway);
    for (let i = -3; i < 4; i++) {
      x.save();
      x.translate(0, -38);
      x.rotate(i * 0.15 + Math.sin(now + i) * 0.015);
      const h = 96 + (i % 2) * 22;
      box(x, '#3f8a5a', -1.6, -h, 3.2, h);
      x.fillStyle = i % 2 ? '#e8486a' : '#c8304f';
      disc(x, 0, -h - 4, 11);
      x.strokeStyle = '#ffb0c0';
      x.lineWidth = 2;
      x.beginPath();
      x.arc(0, -h - 4, 6, 0.4, 4.4);
      x.arc(1, -h - 4, 3, 1, 5);
      x.stroke();
      x.restore();
    }
    x.restore();
    x.translate(-28, 0);
    x.rotate(-sway * 0.8);
    const c = '#b07a50';
    x.fillStyle = c;
    for (const f of [-1, 1]) {
      x.beginPath();
      x.ellipse(f * 26, -11, 16, 12, f * 0.3, 0, TAU);
      x.fill();
      disc(x, f * 21, -112, 11);
    }
    x.beginPath();
    x.ellipse(0, -40, 31, 37, 0, 0, TAU);
    x.fill();
    disc(x, 0, -92, 28);
    x.fillStyle = '#e6c09a';
    for (const f of [-1, 1]) {
      disc(x, f * 21, -112, 5.5);
      disc(x, f * 29, -10, 6.5);
    }
    x.beginPath();
    x.ellipse(0, -84, 13, 10, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#2a1a20';
    disc(x, -9, -97, 2.8);
    disc(x, 9, -97, 2.8);
    disc(x, 0, -88, 3.8);
    x.save();
    x.translate(0, -42);
    const b = 1 + 0.06 * Math.max(0, Math.sin(now * 4)) + p.go * 0.25;
    x.scale(b, b);
    x.fillStyle = '#ff4f78';
    heart(x, 25);
    x.fillStyle = '#ffffff70';
    disc(x, -11, -8, 3.4);
    x.restore();
    x.strokeStyle = c;
    x.lineWidth = 13;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(-27, -56);
    x.lineTo(-22, -36);
    x.moveTo(27, -56);
    x.lineTo(22, -36);
    x.stroke();
  },
  spring(x, sway, p, l, now) {
    // A little tree in bloom
    pot(x, '#6f8fc0', 30, 46);
    x.rotate(sway);
    x.strokeStyle = '#7a5540';
    x.lineCap = 'round';
    const tip: number[][] = [];
    const arm = (a: number, b: number, t: number, len: number, w: number) => {
      const c = a + Math.sin(t) * len,
        d = b - Math.cos(t) * len;
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(c, d);
      x.stroke();
      if (w < 3.4) return tip.push([c, d]);
      arm(c, d, t - 0.5, len * 0.76, w * 0.68);
      arm(c, d, t + 0.42, len * 0.8, w * 0.68);
      tip.push([c, d]);
    };
    arm(0, -48, Math.sin(now * 0.7) * 0.01, 66, 10);
    tip.forEach(([a, b], i) => {
      for (let k = 0; k < 4; k++) {
        x.fillStyle = ['#f7a8c0', '#fbd3df', '#ffffff', '#f38fae'][(i + k) % 4];
        disc(x, a + Math.cos(k * 1.6 + i) * 11, b + Math.sin(k * 1.6 + i) * 9, 9);
      }
    });
    box(x, '#58a9a0', 46, -30, 30, 30, 5);
    x.strokeStyle = '#58a9a0';
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(48, -18);
    x.lineTo(34, -36);
    x.moveTo(74, -24);
    x.quadraticCurveTo(92, -20, 74, -6);
    x.stroke();
  },
  easter(x, sway, p, l, now) {
    // A bunny that looks out of a big basket
    const up = 8 * Math.sin(now * 1.4) + 30 * p.go + 10 * p.hot;
    x.save();
    x.translate(0, -92 - up);
    x.rotate(sway * 2);
    const c = '#efe6dc';
    for (const f of [-1, 1]) {
      x.save();
      x.translate(f * 13, -28);
      x.rotate(f * (0.14 + 0.05 * Math.sin(now * 2 + f)));
      x.fillStyle = c;
      x.beginPath();
      x.ellipse(0, -34, 10, 40, 0, 0, TAU);
      x.fill();
      x.fillStyle = '#f5b5c2';
      x.beginPath();
      x.ellipse(0, -32, 5, 30, 0, 0, TAU);
      x.fill();
      x.restore();
    }
    x.fillStyle = c;
    disc(x, 0, 0, 32);
    x.beginPath();
    x.ellipse(0, 52, 34, 40, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#ffffff';
    disc(x, -7, 11, 10);
    disc(x, 7, 11, 10);
    x.fillStyle = '#2a1a20';
    disc(x, -12, -5, 3.6);
    disc(x, 12, -5, 3.6);
    x.fillStyle = '#f0899a';
    disc(x, 0, 4, 4);
    x.fillStyle = '#ffffff';
    x.fillRect(-4, 15, 3.6, 7);
    x.fillRect(0.5, 15, 3.6, 7);
    x.restore();
    x.strokeStyle = '#b5814a';
    x.lineWidth = 8;
    x.beginPath();
    x.ellipse(0, -52, 60, 92, 0, Math.PI, 0);
    x.stroke();
    ['#f7a8b8', '#8fd3d8', '#f7d774', '#c3a6f0', '#a8d98a'].forEach((q, i) => {
      x.save();
      x.translate(-48 + i * 24, -62 - (i % 2) * 5);
      x.rotate((i - 2) * 0.16);
      egg(x, 18, q);
      x.restore();
    });
    shape(x, '#c9945a', [-68, -56], [68, -56], [54, 0], [-54, 0]);
    x.strokeStyle = '#9a6a3a';
    x.lineWidth = 2.4;
    x.beginPath();
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 9; i++) {
        x.moveTo(-60 + i * 13.6 + j * 1.4, -46 + j * 16);
        x.quadraticCurveTo(-54 + i * 13.6, -38 + j * 16, -48 + i * 13 + j, -46 + j * 16);
      }
    x.stroke();
    box(x, '#d9a86a', -72, -62, 144, 11, 5);
  },
  summer(x, sway, p, l, now, dt) {
    // A palm and a fan, because it's hot
    x.save();
    x.translate(-22, 0);
    pot(x, '#e8a05a', 26, 42);
    x.rotate(sway);
    x.strokeStyle = '#8a6a44';
    x.lineWidth = 9;
    x.beginPath();
    x.moveTo(0, -48);
    x.quadraticCurveTo(-6, -100, 4, -150);
    x.stroke();
    for (let i = 0; i < 8; i++) {
      x.save();
      x.translate(4, -150);
      x.rotate(-2.2 + i * 0.63 + Math.sin(now * 1.4 + i) * (0.04 + (p.fast! > 0 ? 0.09 : 0)));
      x.fillStyle = i % 2 ? '#3f9a5f' : '#56b56a';
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(12, -46, 40, -76);
      x.quadraticCurveTo(-6, -60, 0, 0);
      x.fill();
      x.restore();
    }
    x.restore();
    p.fast = Math.max(0, (p.fast || 0) - dt);
    p.turn = (p.turn || 0) + dt * (5 + 16 * Math.min(1, p.fast) + 5 * p.hot);
    x.translate(46, 0);
    box(x, '#e6ecf2', -24, -9, 48, 9, 4);
    box(x, '#c3ced9', -4, -100, 8, 94);
    x.translate(0, -116);
    x.rotate(Math.sin(now * 0.6) * 0.06);
    x.fillStyle = '#ffffff38';
    disc(x, 0, 0, 38);
    for (let i = 0; i < 4; i++) {
      x.save();
      x.rotate(p.turn + (i * TAU) / 4);
      x.fillStyle = '#6fc3d8';
      x.beginPath();
      x.ellipse(5, -18, 9, 17, 0.35, 0, TAU);
      x.fill();
      x.restore();
    }
    x.strokeStyle = '#e6ecf2';
    x.lineWidth = 2;
    for (const r of [38, 25, 12]) {
      x.beginPath();
      x.arc(0, 0, r, 0, TAU);
      x.stroke();
    }
    x.fillStyle = '#ff8a5a';
    disc(x, 0, 0, 7);
  },
  autumn(x: Ctx, sway: number) {
    // A basket of apples, an umbrella and wellingtons
    x.save();
    x.translate(-44, 0);
    x.rotate(-0.09 + sway);
    box(x, '#5a3a2a', -2.4, -210, 4.8, 190);
    x.fillStyle = '#d9902e';
    x.beginPath();
    x.moveTo(-3, -186);
    x.quadraticCurveTo(-22, -100, -15, -40);
    x.lineTo(15, -40);
    x.quadraticCurveTo(22, -100, 3, -186);
    x.fill();
    shape(x, '#b8702a', [0, -186], [-5, -36], [5, -36]);
    x.strokeStyle = '#5a3a2a';
    x.lineWidth = 6;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, -206);
    x.quadraticCurveTo(0, -226, 13, -224);
    x.quadraticCurveTo(22, -220, 20, -210);
    x.stroke();
    x.restore();
    for (const a of [-44, -16]) {
      box(x, '#c8443f', a - 11, -58, 21, 58, 5);
      box(x, '#a5352f', a - 11, -16, 33, 16, [3, 11, 3, 3]);
      box(x, '#e06a5a', a - 13, -60, 25, 8, 3);
    }
    x.translate(40, 0);
    x.strokeStyle = '#9a6a3a';
    x.lineWidth = 7;
    x.beginPath();
    x.ellipse(0, -46, 40, 62, 0, Math.PI, 0);
    x.stroke();
    for (const [a, b, r] of [
      [-22, -62, 15],
      [6, -66, 16],
      [27, -58, 14],
      [-8, -78, 14],
    ]) {
      x.save();
      x.translate(a, b);
      TOYS.apple(x, r);
      x.restore();
    }
    shape(x, '#b5814a', [-46, -52], [46, -52], [37, 0], [-37, 0]);
    for (let i = 0; i < 6; i++) box(x, '#8f6236', -40 + i * 15.4, -50, 3, 48);
    box(x, '#c9945a', -50, -57, 100, 10, 5);
  },
  halloween(x, sway, p, l, now) {
    // Pumpkins in a pile, with a ghost behind them
    const up = Math.sin(now * 1.3) * 9 + p.go * 46;
    x.save();
    x.translate(6 + Math.sin(now * 0.7) * 9, -150 - up);
    x.fillStyle = 'rgba(235,232,255,.88)';
    x.beginPath();
    x.moveTo(-34, 60);
    x.bezierCurveTo(-42, -62, 42, -62, 34, 60);
    for (let i = 3; i >= -3; i--)
      x.quadraticCurveTo((i + 0.5) * 9.7, 74 + Math.sin(now * 4 + i) * 5, i * 9.7 - 4.8, 60);
    x.fill();
    x.fillStyle = '#2a1c40';
    for (const f of [-1, 1]) {
      x.beginPath();
      x.ellipse(f * 11, -10, 5, 7.4, 0, 0, TAU);
      x.fill();
    }
    x.beginPath();
    x.ellipse(0, 11, 5 + p.go * 5, 6 + p.go * 9, 0, 0, TAU);
    x.fill();
    x.restore();
    for (const [a, b, s] of [
      [-36, -26, 34],
      [36, -23, 30],
      [2, -62, 27],
    ]) {
      x.save();
      x.translate(a, b);
      x.rotate(sway * 2);
      pumpkin(x, s, 0.5 + 0.5 * Math.abs(Math.sin(now * 2.6 + a)));
      x.restore();
    }
  },
};
