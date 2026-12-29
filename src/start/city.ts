// A town with people in it: every window can be switched on and off, and there is something going on in the street.
import { stage, burst, prize, shed, ring, puff, firework, spark, layer, near } from './stage.ts';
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
  pumpkin,
  egg,
  heart,
  PRIZES,
  RAINBOW,
} from './paint.ts';
import { sky } from './sky.ts';
import { air } from './air.ts';
import { flyers } from './flyers.ts';
import { newTree, shakeTree, drawTree } from './plants.ts';
import { dark, dim, halo, lit, pale } from './light.ts';
import type { Layer } from './stage.ts';
import type { Point } from './paint.ts';
// What the pointer is over
type Hit = {
  car?: Car;
  gift?: ReturnType<typeof flyers.hit>;
  tree?: Tree;
  lamp?: Lamp;
  window?: Pane;
  roof?: House;
  above?: ReturnType<typeof sky.hit>;
};
type Pane = { on: number; glow: number; warm: string; who: string | null; since: number; p: number };
type House = {
  a: number;
  w: number;
  h: number;
  cols: number;
  rows: number;
  c: string;
  roof: string;
  door: number;
  windows: Pane[];
  call?: number;
  hot?: number;
  sign?: number;
};
type Car = {
  kind: string;
  way: number;
  x: number;
  v: number;
  c: string;
  load: string | null;
  hop: number;
  horn: number;
  fast: number;
};
type Lamp = {
  u: number;
  on: number;
  glow: number;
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
type Brush = {
  on: number;
};
let far: Layer, front: Layer, houses: House[], cars: Car[], lamps: Lamp[], trees: Tree[], brush: Brush | null;
const WALLS = ['#b5654a', '#c98f5f', '#7f8fa8', '#a8747f', '#d2b48a', '#6f8f8a', '#9a6b8f', '#b98a4f'];
const PEOPLE = ['cat', 'wave', 'plant', 'dance', 'cat'];
// How many windows are lit at this hour
const AWAKE = { night: 0.52, dusk: 0.5, dawn: 0.3, day: 0 };
const unit = () => (stage.phone ? 0.62 : clamp(stage.H / 900, 0.8, 1.3));
const street = () => stage.H * 0.925;
const shift = (z: number) => -stage.view.x * z;

function build() {
  const { W, H, phone } = stage,
    k = unit();
  houses = [];
  let a = -30;
  for (let i = 0; a < W + 30; i++) {
    const w = rnd(104, 172) * k,
      side = Math.abs((a + w / 2) / W - 0.5) * 2,
      // Low behind the tiles, high beside them
      high = phone ? rnd(0.12, 0.25) : side > 0.55 ? rnd(0.36, 0.6) : rnd(0.17, 0.27),
      cols = Math.max(2, Math.floor((w - 14 * k) / (27 * k))),
      rows = Math.max(2, Math.floor((high * H - 46 * k) / (36 * k)));
    houses.push({
      a,
      w,
      h: rows * 36 * k + 46 * k,
      cols,
      rows,
      c: WALLS[(i * 3 + Math.floor(rnd(0, 2))) % WALLS.length],
      roof: ['flat', 'gable', 'tank', 'flat', 'antenna'][Math.floor(rnd(0, 5))],
      door: Math.floor(cols / 2),
      windows: Array.from({ length: cols * rows }, () => ({
        on: Math.random() < AWAKE[stage.time] ? 1 : 0,
        glow: 0,
        warm: one(['#ffd27a', '#ffc25a', '#ffe2a0', '#bfe3ff']),
        who: null,
        since: 0,
        p: rnd(0, 9),
      })),
    });
    a += w + rnd(-2, 4) * k;
  }
  // One of the high ones carries a clock with the right time, another one a neon sign.
  const high = [...houses].filter((h) => h.a > 0 && h.a + h.w < W).sort((p, q) => q.h - p.h);
  if (high[0]) high[0].roof = 'clock';
  if (high[1]) Object.assign(high[1], { roof: 'sign', sign: Math.floor(rnd(0, 4)), hot: 0 });
}
const spot = (h: House, i: number) => {
  const k = unit(),
    col = i % h.cols,
    row = Math.floor(i / h.cols),
    gap = (h.w - h.cols * 17 * k) / (h.cols + 1);
  return [h.a + gap + col * (17 * k + gap), street() - h.h + 17 * k + row * 36 * k, 17 * k, 22 * k];
};
function paint() {
  const { W, H, look } = stage,
    k = unit(),
    M = 40;
  far = layer(W + 2 * M, H, (x) => {
    for (const [z, c, lo, hi] of [
      [0.62, '#7d86ad', 0.34, 0.56],
      [0.38, '#626b94', 0.24, 0.42],
    ] as const) {
      let a = 0,
        i = 3;
      while (a < W + 2 * M) {
        const s = Math.sin(++i * 91.7 + z * 9) * 4375.5,
          q = s - Math.floor(s),
          w = (46 + q * 74) * k,
          h = H * mix(lo, hi, (q * 7) % 1),
          top = street() - h;
        x.fillStyle = lit(c, z);
        x.fillRect(a, top, w + 1, h + 4);
        if (i % 3 === 0) shape(x, lit(c, z), [a, top + 1], [a + w / 2, top - w * 0.42], [a + w, top + 1]);
        if (i % 4 === 1) x.fillRect(a + w * 0.45, top - 26 * k, 3, 26 * k);
        if (look.white) box(x, pale('#ffffff', z), a - 1, top - 3, w + 2, 5, 2);
        if (dark())
          for (let r = top + 12; r < street() - 12; r += 15 * k)
            for (let u = a + 7; u < a + w - 9; u += 12 * k) {
              const t = Math.sin(u * 12.9 + r * 78.2) * 43758.5;
              if (t - Math.floor(t) < 0.27) box(x, alpha('#ffd890', 0.5 - z * 0.35), u, r, 5 * k, 7 * k);
            }
        a += w + 2;
      }
    }
  });
  front = layer(W, H, (x) => {
    for (const h of houses) {
      const top = street() - h.h,
        c = lit(h.c);
      box(x, c, h.a, top, h.w, h.h + 2);
      box(x, 'rgba(10,14,40,.13)', h.a + h.w * 0.8, top, h.w * 0.2, h.h);
      box(x, lit(blend(h.c, '#ffffff', 0.25)), h.a - 3 * k, top - 5 * k, h.w + 6 * k, 9 * k, 2);
      box(x, 'rgba(10,14,40,.2)', h.a, street() - 38 * k, h.w, 3 * k);
      if (h.roof === 'gable') {
        shape(x, lit('#8f4a40'), [h.a - 5, top - 3], [h.a + h.w / 2, top - h.w * 0.36], [h.a + h.w + 5, top - 3]);
        if (look.white)
          shape(
            x,
            pale('#ffffff'),
            [h.a - 7, top - 2],
            [h.a + h.w / 2, top - h.w * 0.4],
            [h.a + h.w + 7, top - 2],
            [h.a + h.w / 2, top - h.w * 0.27],
          );
      }
      if (h.roof === 'tank') {
        const m = h.a + h.w * 0.6;
        for (const f of [-1, 1]) box(x, lit('#4a3a3a'), m + f * 11 * k - 1.5, top - 21 * k, 3, 18 * k);
        box(x, lit('#8a6448'), m - 16 * k, top - 48 * k, 32 * k, 30 * k, 3);
        shape(x, lit('#5f4438'), [m - 19 * k, top - 47 * k], [m, top - 64 * k], [m + 19 * k, top - 47 * k]);
        if (look.white)
          shape(
            x,
            pale('#ffffff'),
            [m - 19 * k, top - 47 * k],
            [m, top - 66 * k],
            [m + 19 * k, top - 47 * k],
            [m, top - 54 * k],
          );
      }
      if (look.white && h.roof !== 'gable') {
        x.fillStyle = pale('#ffffff');
        x.beginPath();
        x.roundRect(h.a - 4 * k, top - 11 * k, h.w + 8 * k, 9 * k, 4 * k);
        x.fill();
        for (let u = h.a + 6; u < h.a + h.w - 8; u += 13 * k)
          shape(
            x,
            pale('#eaf2ff'),
            [u, top + 3 * k],
            [u + 5 * k, top + 3 * k],
            [u + 2.5 * k, top + (9 + ((u * 7) % 8)) * k],
          );
      }
      h.windows.forEach((w, i) => {
        const [a, b, ww, hh] = spot(h, i);
        box(x, lit(blend(h.c, '#ffffff', 0.35)), a - 2 * k, b - 2 * k, ww + 4 * k, hh + 4 * k, 2);
        box(x, blend(lit('#5c7396'), stage.time === 'day' ? '#bfe3f7' : '#141a33', 0.45), a, b, ww, hh);
        box(
          x,
          look.white ? pale('#ffffff') : lit(blend(h.c, '#1a1030', 0.3)),
          a - 3 * k,
          b + hh + 1,
          ww + 6 * k,
          3 * k,
          1,
        );
      });
      // The door, under a small roof
      const d = h.a + h.w / 2;
      box(x, lit('#4a2f2c'), d - 9 * k, street() - 30 * k, 18 * k, 31 * k, [6 * k, 6 * k, 0, 0]);
      box(x, lit(one(['#c8443f', '#3f7f8a', '#d9a23a'])), d - 15 * k, street() - 36 * k, 30 * k, 6 * k, 2);
    }
    const y = street();
    box(x, look.white ? pale('#dfe7f6') : lit('#a7a3a8'), 0, y, W, H * 0.02);
    box(x, lit('#4b4f63'), 0, y + H * 0.02, W, H);
    for (let u = 10; u < W; u += 74 * k) box(x, lit('#d8d3c0'), u, y + H * 0.051, 34 * k, 3 * k, 1);
    if (look.sheds === 'leaf' || look.sheds === 'petal')
      for (let i = 0; i < W / 14; i++) {
        x.fillStyle = lit(one(look.crown));
        x.beginPath();
        x.ellipse(rnd(0, W), y + rnd(2, H * 0.02), 4 * k, 1.8 * k, rnd(-1, 1), 0, TAU);
        x.fill();
      }
  });
}
const CARS: Record<string, { l: number; h: number }> = {
  car: { l: 62, h: 30 },
  van: { l: 78, h: 42 },
  bus: { l: 132, h: 50 },
};
function drive(way: number, anywhere?: boolean) {
  const kind = one(['car', 'car', 'van', 'bus', 'car']);
  return {
    kind,
    way,
    x: anywhere ? rnd(0, stage.W) : way > 0 ? -160 : stage.W + 160,
    v: rnd(46, 92) * (stage.phone ? 0.7 : 1),
    c: one(['#e0563f', '#f2c14e', '#58a9c9', '#7fae5a', '#f4ead6', '#a58bf2']),
    load: kind === 'van' ? one(stage.look.gifts) : null,
    hop: 0,
    horn: 0,
    fast: 1,
  };
}
export const city = {
  ...({} as { bell: number; life: number; show: number }), // what it remembers between two pictures
  bright: true,
  trail: true,
  start() {
    const { W, H, phone } = stage;
    build();
    const n = Math.round(W / (190 * unit()));
    lamps = Array.from({ length: n }, (_, i) => ({ u: (i + 0.5) / n, on: dark() ? 1 : 0, glow: 0 }));
    trees = lamps.slice(1).map((l, i) => newTree({ u: (l.u + lamps[i].u) / 2, front: true, s: rnd(0.85, 1.15) }));
    cars = [drive(1, true), drive(-1, true), ...(phone ? [] : [drive(1, true), drive(-1, true)])];
    brush = null;
    this.show = 1;
    this.bell = 0;
    this.life = 1;
    sky.start({
      at: phone
        ? undefined
        : () => ({ x: 0.5 * W - stage.view.x * 5 + W * 0.36, y: 0.15 * H - stage.view.y * 4, r: H * 0.062 }),
      many: 3,
    });
    air.start(0.8);
    flyers.start(3);
    paint();
  },
  paint() {
    sky.paint();
    build();
    paint();
  },
  turned() {
    for (const h of houses) for (const w of h.windows) w.on = Math.random() < AWAKE[stage.time] ? 1 : 0;
    for (const l of lamps) l.on = dark() ? 1 : 0;
    sky.paint();
    paint();
  },
  // The window under the pointer
  window() {
    const { mouse } = stage,
      k = unit();
    for (const h of houses) {
      if (mouse.x < h.a || mouse.x > h.a + h.w || mouse.y < street() - h.h || mouse.y > street() - 36 * k) continue;
      let best,
        near = 24 * k;
      h.windows.forEach((w, i) => {
        const [a, b, ww, hh] = spot(h, i),
          d = Math.hypot(a + ww / 2 - mouse.x, b + hh / 2 - mouse.y);
        if (d < near) [best, near] = [w, d];
      });
      return best;
    }
  },
  carAt: (c: Car): Point => [c.x, street() + stage.H * (c.way > 0 ? 0.064 : 0.042)],
  hit(): Hit | null | undefined {
    const { mouse, W } = stage,
      k = unit(),
      y = street();
    const car = cars.find((c) => {
      const s = CARS[c.kind],
        [a, b] = this.carAt(c);
      return Math.abs(mouse.x - a) < s.l * k * 0.55 && mouse.y < b + 6 && mouse.y > b - s.h * k - 8;
    });
    if (car) return { car };
    const gift = flyers.hit();
    if (gift) return { gift };
    const tree = trees.find((t) => {
      const at = this.treeAt(t);
      return Math.abs(mouse.x - at.x) < at.s * 0.45 && mouse.y < at.y && mouse.y > at.y - at.s * 1.6;
    });
    if (tree) return { tree };
    const lamp = lamps.find((l) => Math.abs(mouse.x - l.u * W) < 15 * k && mouse.y < y && mouse.y > y - 92 * k);
    if (lamp) return { lamp };
    const w = this.window();
    if (w) return { window: w };
    for (const h of houses) {
      const top = y - h.h;
      if (near(h.a + h.w / 2, top - 42 * k, 38 * k) && ['clock', 'sign', 'antenna', 'tank', 'gable'].includes(h.roof))
        return { roof: h };
    }
    const above = sky.hit();
    return above && { above };
  },
  treeAt: (t: Tree) => ({ x: t.u * stage.W, y: street() + 2, s: t.s * 62 * unit() }),
  press() {
    const { mouse, H, look } = stage,
      hit: Hit = this.hit() || {},
      k = unit();
    if (hit.car) this.honk(hit.car);
    else if (hit.gift) flyers.press(hit.gift);
    else if (hit.tree) shakeTree(hit.tree, this.treeAt(hit.tree));
    else if (hit.lamp) {
      hit.lamp.on = hit.lamp.on ? 0 : 1;
      for (let i = 0; i < 6; i++) spark(hit.lamp.u * stage.W, street() - 80 * k, '#ffe9a0', 1.6);
    } else if (hit.window) {
      // Holding the button paints with light, one window after another.
      brush = { on: hit.window.on ? 0 : 1 };
      this.stroke(hit.window);
    } else if (hit.roof) this.up(hit.roof);
    else if (hit.above) sky.press(hit.above);
    else if (look.fireworks) firework(mouse.x, mouse.y, H * 0.9);
    else {
      sky.sparks();
      air.push(mouse.x, mouse.y);
    }
  },
  stroke(w?: Pane | null) {
    if (!w || w.on === brush!.on) return;
    w.on = brush!.on;
    w.since = 0;
    if (w.on && Math.random() < 0.4) w.who = one(PEOPLE);
    if (!w.on) w.who = null;
  },
  release() {
    brush = null;
  },
  up(h: House) {
    const k = unit(),
      x = h.a + h.w / 2,
      y = street() - h.h - 40 * k;
    if (h.roof === 'sign') {
      h.sign = (h.sign! + 1) % 4;
      h.hot = 1;
      burst(x, y, 20, ['#ff7f9c', '#6fe0dc', '#f2c14e'], 0.7);
    } else if (h.roof === 'clock') {
      this.bell = 1;
      ring(x, y, '#ffe9b0', 120);
      shed('bird', x, y, 9, 26, 12);
    } else if (h.roof === 'antenna') {
      h.call = 1;
      for (let i = 1; i < 4; i++) ring(x, y - 10 * k, '#9fd6ff', 50 * i);
    } else if (h.roof === 'tank') shed('bird', x, y, 5, 14, 8);
    else for (let i = 0; i < 4; i++) puff(x + rnd(-4, 4), y - i * 5, 8 * k);
  },
  honk(c: Car) {
    const [a, b] = this.carAt(c),
      k = unit();
    c.hop = 1;
    c.horn = 1;
    c.fast = 2.3;
    ring(a + c.way * 34 * k, b - 14 * k, '#ffe9a0', 44);
    if (c.load) {
      prize(a, b - 50 * k);
      burst(a, b - 40 * k, 18, [c.load, '#ffffff']);
      c.load = one(stage.look.gifts);
    }
  },
  draw(dt: number) {
    const { x, W, H, now, mouse, look } = stage,
      k = unit(),
      hit: Hit = this.hit() || {},
      y = street();
    if (brush && mouse.down) this.stroke(this.window());
    // Everybody has gone to bed: the stars come out.
    const lights = houses.reduce((n, h) => n + h.windows.reduce((m, w) => m + w.on, 0), 0);
    sky.quiet = mix(sky.quiet, dark() && lights < 6 ? 1 : 0, Math.min(1, dt));
    sky.draw(dt, hit.above);
    x.drawImage(far.c, -40 + shift(10), 0, far.w, far.h);
    flyers.draw(dt, hit.gift);
    x.drawImage(front.c, 0, 0, W, H);
    // Somebody comes home, somebody goes to sleep.
    if ((this.life -= dt) < 0) {
      this.life = rnd(0.25, 1.1);
      const w = one(one(houses).windows);
      if (Math.random() < AWAKE[stage.time] + 0.04) {
        w.on = 1;
        if (Math.random() < 0.3) w.who = one(PEOPLE);
      } else if (!w.who) w.on = 0;
    }
    for (const h of houses) this.house(h, dt, hit);
    // The trees stand closer than the lamps and what hangs between them.
    this.garland();
    for (const l of lamps) this.lamp(l, dt, hit.lamp === l);
    for (const t of trees) {
      t.shake = Math.max(0, t.shake - dt * 0.9);
      t.hot = mix(t.hot, hit.tree === t ? 1 : 0, Math.min(1, dt * 8));
      t.load = Math.min(1, t.load + dt / 45);
      drawTree(t, this.treeAt(t));
    }
    this.traffic(dt, hit.car);
    air.draw(dt);
    if (look.fireworks && dark() && (this.show -= dt) < 0) {
      this.show = rnd(0.5, 2);
      const b = stage.blocks[0];
      firework(
        b ? one([rnd(0.04, 0.96) * b.l, mix(b.r, W, rnd(0.04, 0.96))]) : rnd(0.1, 0.9) * W,
        rnd(0.07, 0.34) * H,
        y - 120 * k,
      );
    }
  },
  house(h: House, dt: number, hit: Hit) {
    const { x, now } = stage,
      k = unit(),
      top = street() - h.h,
      m = h.a + h.w / 2;
    h.windows.forEach((w, i) => {
      w.glow = mix(w.glow, w.on, Math.min(1, dt * 9));
      w.since += dt;
      const hot = hit.window === w;
      if (w.glow < 0.03 && !hot) return;
      const [a, b, ww, hh] = spot(h, i);
      if (dark()) box(x, alpha(w.warm, 0.13 * w.glow), a - 5 * k, b - 5 * k, ww + 10 * k, hh + 10 * k, 5);
      x.globalAlpha = w.glow * (0.9 + 0.1 * Math.sin(now * 1.7 + w.p));
      box(x, w.warm, a, b, ww, hh);
      x.globalAlpha = 1;
      if (w.who && w.glow > 0.5) this.person(w, a, b, ww, hh);
      box(x, lit('#5a4a4a'), a + ww / 2 - 0.7 * k, b, 1.4 * k, hh);
      if (hot) {
        x.strokeStyle = '#ffffffb0';
        x.lineWidth = 1.5;
        x.strokeRect(a - 2, b - 2, ww + 4, hh + 4);
      }
    });
    if (h.roof === 'antenna') {
      box(x, lit('#3a3f58'), m - 1.5 * k, top - 58 * k, 3 * k, 56 * k);
      for (const [d, l] of [
        [50, 13],
        [40, 19],
        [30, 25],
      ])
        box(x, lit('#3a3f58'), m - l * k * 0.5, top - d * k, l * k, 2 * k);
      h.call = Math.max(0, (h.call || 0) - dt * 0.5);
      const on = Math.sin(now * (h.call ? 16 : 2.4)) > 0 ? 1 : 0.15;
      halo(m, top - 60 * k, 16 * k, '255,90,80', 0.5 * on);
      x.fillStyle = blend('#5a2a30', '#ff6a5a', on);
      disc(x, m, top - 60 * k, 3.2 * k);
    } else if (h.roof === 'clock') this.clock(m, top, k, dt);
    else if (h.roof === 'sign') this.sign(h, m, top, k, dt);
  },
  person(w: Pane, a: number, b: number, ww: number, hh: number) {
    const { x, now } = stage,
      c = '#5b3a3ad0',
      m = a + ww / 2,
      low = b + hh;
    x.save();
    x.beginPath();
    x.rect(a, b, ww, hh);
    x.clip();
    x.fillStyle = c;
    if (w.who === 'cat') {
      const t = Math.sin(now * 2 + w.p) * ww * 0.12;
      x.beginPath();
      x.ellipse(m, low - hh * 0.12, ww * 0.26, hh * 0.22, 0, 0, TAU);
      x.fill();
      disc(x, m + ww * 0.05, low - hh * 0.42, ww * 0.19);
      shape(
        x,
        c,
        [m - ww * 0.12, low - hh * 0.5],
        [m - ww * 0.08, low - hh * 0.68],
        [m + ww * 0.05, low - hh * 0.54],
        [m + ww * 0.18, low - hh * 0.68],
        [m + ww * 0.22, low - hh * 0.48],
      );
      x.strokeStyle = c;
      x.lineWidth = ww * 0.09;
      x.beginPath();
      x.moveTo(m - ww * 0.2, low - 2);
      x.quadraticCurveTo(m - ww * 0.5, low - hh * 0.2, m - ww * 0.3 + t, low - hh * 0.4);
      x.stroke();
    } else if (w.who === 'plant') {
      box(x, c, m - ww * 0.16, low - hh * 0.2, ww * 0.32, hh * 0.2);
      for (const f of [-0.7, 0, 0.7]) {
        x.beginPath();
        x.ellipse(m + f * ww * 0.2, low - hh * 0.38, ww * 0.09, hh * 0.2, f, 0, TAU);
        x.fill();
      }
    } else {
      const s = w.who === 'dance' ? Math.sin(now * 6 + w.p) * ww * 0.13 : 0;
      disc(x, m + s, low - hh * 0.56, ww * 0.18);
      x.beginPath();
      x.ellipse(m + s * 0.5, low, ww * 0.29, hh * 0.4, 0, 0, TAU);
      x.fill();
      x.strokeStyle = c;
      x.lineWidth = ww * 0.12;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(m + ww * 0.2, low - hh * 0.26);
      x.lineTo(m + ww * (0.36 + 0.1 * Math.sin(now * 8 + w.p)), low - hh * 0.72);
      x.stroke();
    }
    x.restore();
  },
  clock(m: number, top: number, k: number, dt: number) {
    const { x } = stage,
      d = new Date(),
      min = d.getMinutes() + d.getSeconds() / 60,
      h = (d.getHours() % 12) + min / 60,
      r = 21 * k,
      y = top - 30 * k;
    this.bell = Math.max(0, this.bell - dt * 0.6);
    box(x, lit('#8a6a58'), m - 27 * k, top - 58 * k, 54 * k, 60 * k);
    shape(x, lit('#3f6f6a'), [m - 32 * k, top - 57 * k], [m, top - 98 * k], [m + 32 * k, top - 57 * k]);
    if (stage.look.white)
      shape(
        x,
        pale('#ffffff'),
        [m - 32 * k, top - 57 * k],
        [m, top - 100 * k],
        [m + 32 * k, top - 57 * k],
        [m, top - 80 * k],
      );
    halo(m, y, r * 2.4, '255,226,150', dark() ? 0.35 : 0);
    x.save();
    x.translate(m, y);
    x.rotate(Math.sin(this.bell * 22) * this.bell * 0.16);
    x.fillStyle = dark() ? '#fff1c4' : '#fbf5e6';
    disc(x, 0, 0, r);
    x.strokeStyle = '#3a2c33';
    x.lineWidth = 2.4 * k;
    x.lineCap = 'round';
    x.beginPath();
    x.arc(0, 0, r, 0, TAU);
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12;
      x.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
      x.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
    }
    for (const [t, l] of [
      [h / 12, 0.48],
      [min / 60, 0.72],
    ] as const) {
      x.moveTo(0, 0);
      x.lineTo(Math.sin(t * TAU) * r * l, -Math.cos(t * TAU) * r * l);
    }
    x.stroke();
    x.restore();
  },
  sign(h: House, m: number, top: number, k: number, dt: number) {
    const { x, now } = stage,
      w = Math.min(h.w * 0.8, 96 * k),
      y = top - 36 * k,
      c = ['#ff7f9c', '#f2c14e', '#6fe0dc', '#b79bff'][h.sign!];
    h.hot = Math.max(0, h.hot! - dt * 1.6);
    const on = (Math.sin(now * 31) > 0.96 || (h.hot > 0.5 && Math.sin(now * 50) > 0) ? 0.35 : 1) * (dark() ? 1 : 0.75);
    for (const f of [-0.3, 0.3]) box(x, lit('#3a3f58'), m + f * w - 2, top - 12 * k, 4, 12 * k);
    box(x, dim('#262c44'), m - w / 2, y - 25 * k, w, 50 * k, 7 * k);
    halo(m, y, w * 0.95, stage.time === 'day' ? '255,255,255' : '255,170,190', dark() ? 0.28 * on : 0);
    x.strokeStyle = blend('#262c44', c, on);
    x.lineWidth = 2.6 * k;
    x.beginPath();
    x.roundRect(m - w / 2 + 5 * k, y - 20 * k, w - 10 * k, 40 * k, 5 * k);
    x.stroke();
    x.save();
    x.translate(m, y);
    const s = 1 + 0.06 * Math.sin(now * 4);
    x.scale(s, s);
    x.fillStyle = blend('#262c44', c, on);
    PRIZES[['heart', 'star', 'key', 'pad'][h.sign!]](x, 14 * k);
    x.restore();
  },
  // What hangs across the street depends on the season.
  garland() {
    const { x, W, now, season, look } = stage,
      k = unit(),
      y = street() - 84 * k,
      kind = (
        {
          christmas: 'bulb',
          newyear: 'bulb',
          valentine: 'heart',
          halloween: 'pumpkin',
          easter: 'egg',
          spring: 'flag',
          summer: 'flag',
          autumn: 'lantern',
        } as Record<string, string>
      )[season];
    if (!kind) return;
    lamps.slice(1).forEach((l, i) => {
      const a = lamps[i].u * W,
        b = l.u * W,
        sag = 24 * k;
      x.strokeStyle = lit('#3a3f58');
      x.lineWidth = 1.4;
      x.beginPath();
      x.moveTo(a, y);
      x.quadraticCurveTo((a + b) / 2, y + sag * 2, b, y);
      x.stroke();
      const n = kind === 'pumpkin' || kind === 'lantern' || kind === 'egg' ? 5 : 9;
      for (let j = 1; j < n; j++) {
        const t = j / n,
          px = mix(a, b, t),
          py = y + 4 * t * (1 - t) * sag,
          c = kind === 'flag' || kind === 'bulb' ? RAINBOW[(i + j) % 5] : look.gifts[(i + j) % 5];
        x.save();
        x.translate(px, py);
        x.rotate(Math.sin(now * 1.6 + px) * 0.12);
        if (kind === 'bulb') {
          const on = 0.5 + 0.5 * Math.sin(now * 2.6 + j * 1.8 + i);
          x.fillStyle = alpha(c, 0.25 * on);
          disc(x, 0, 5 * k, 9 * k);
          x.fillStyle = blend(c, '#ffffff', 0.4 * on);
          disc(x, 0, 5 * k, 3.2 * k);
        } else if (kind === 'heart') {
          x.translate(0, 7 * k);
          x.fillStyle = dim(j % 2 ? '#ff5f86' : '#ffd0da', 0.3);
          heart(x, 6 * k);
        } else if (kind === 'pumpkin') {
          halo(0, 9 * k, 20 * k, '255,160,60', dark() ? 0.35 : 0);
          x.translate(0, 9 * k);
          pumpkin(x, 8 * k, dark() ? 1 : 0.2);
        } else if (kind === 'egg') {
          x.translate(0, 9 * k);
          egg(x, 8 * k, dim(c, 0.4), dim('#ffffff', 0.4));
        } else if (kind === 'lantern') {
          halo(0, 9 * k, 22 * k, '255,180,90', dark() ? 0.4 : 0);
          box(x, dim(c, dark() ? 0.1 : 0.4), -5 * k, 2 * k, 10 * k, 14 * k, 4 * k);
        } else shape(x, dim(c, 0.45), [-6 * k, 0], [6 * k, 0], [0, 13 * k]);
        x.restore();
      }
    });
  },
  lamp(l: Lamp, dt: number, hot: boolean) {
    const { x, W, look } = stage,
      k = unit(),
      a = l.u * W,
      y = street();
    l.glow = mix(l.glow, l.on, Math.min(1, dt * 7));
    const c = dim(hot ? '#6a7294' : '#3a4060', 0.4);
    box(x, c, a - 2 * k, y - 78 * k, 4 * k, 80 * k);
    box(x, c, a - 5 * k, y - 8 * k, 10 * k, 10 * k, 2);
    if (l.glow > 0.02) {
      halo(a, y - 84 * k, 60 * k, '255,220,140', 0.5 * l.glow * (dark() ? 1 : 0.4));
      if (dark()) {
        const g = x.createLinearGradient(0, y - 78 * k, 0, y + 6);
        g.addColorStop(0, alpha('#ffe2a0', 0.2 * l.glow));
        g.addColorStop(1, alpha('#ffe2a0', 0.03));
        shape(x, g, [a - 6 * k, y - 78 * k], [a + 6 * k, y - 78 * k], [a + 42 * k, y + 4], [a - 42 * k, y + 4]);
      }
    }
    x.fillStyle = blend(dim('#8a93b0', 0.6), '#fff1c0', l.glow);
    disc(x, a, y - 84 * k, 7 * k);
    shape(x, c, [a - 9 * k, y - 89 * k], [a, y - 97 * k], [a + 9 * k, y - 89 * k]);
    if (look.white) shape(x, pale('#ffffff'), [a - 9 * k, y - 90 * k], [a, y - 100 * k], [a + 9 * k, y - 90 * k]);
  },
  traffic(dt: number, hot: Car | undefined) {
    const { W } = stage;
    for (const c of [...cars].sort((a, b) => a.way - b.way)) {
      c.fast = mix(c.fast, 1, dt * 0.6);
      // Nobody drives into the one in front.
      const ahead = cars.some(
        (q) => q !== c && q.way === c.way && (q.x - c.x) * c.way > 0 && (q.x - c.x) * c.way < 130 * unit(),
      );
      c.x += c.v * (ahead ? 0.35 : c.fast) * c.way * dt;
      c.hop = Math.max(0, c.hop - dt * 2.2);
      c.horn = Math.max(0, c.horn - dt * 1.4);
      if ((c.way > 0 && c.x > W + 170) || (c.way < 0 && c.x < -170)) Object.assign(c, drive(c.way));
      this.car(c, hot === c);
    }
  },
  car(c: Car, hot: boolean) {
    const { x, now, season } = stage,
      k = unit(),
      s = CARS[c.kind],
      [a, y] = this.carAt(c),
      body = dim(c.c, 0.5),
      glass = blend(dim('#bfe0f0', 0.75), '#ffe2a0', dark() && c.kind === 'bus' ? 0.8 : 0),
      l = s.l,
      h = s.h;
    x.save();
    x.translate(a, y - Math.sin(c.hop * Math.PI) * 13 * k - Math.abs(Math.sin(now * 9 + c.v)) * 0.8);
    x.scale(c.way * k * (hot ? 1.05 : 1), k * (hot ? 1.05 : 1));
    x.fillStyle = 'rgba(5,8,20,.3)';
    x.beginPath();
    x.ellipse(0, 5, l * 0.54, 4, 0, 0, TAU);
    x.fill();
    if (dark() || c.horn) {
      const on = c.horn ? (Math.sin(now * 40) > 0 ? 1 : 0.2) : 0.6,
        g = x.createLinearGradient(l / 2, 0, l / 2 + 96, 0);
      g.addColorStop(0, `rgba(255,238,180,${0.55 * on})`);
      g.addColorStop(1, 'rgba(255,238,180,0)');
      shape(x, g, [l / 2 - 2, -13], [l / 2 + 96, -26], [l / 2 + 96, 6], [l / 2 - 2, -7]);
    }
    if (c.kind === 'car') {
      box(x, body, -l * 0.5, -19, l, 15, 6);
      x.beginPath();
      x.moveTo(-l * 0.34, -18);
      x.quadraticCurveTo(-l * 0.28, -h - 1, -l * 0.08, -h - 1);
      x.quadraticCurveTo(l * 0.16, -h - 1, l * 0.29, -18);
      x.fill();
      box(x, glass, -l * 0.24, -h + 3, l * 0.19, 10, [5, 1, 1, 1]);
      box(x, glass, -l * 0.01, -h + 3, l * 0.17, 10, [1, 6, 1, 1]);
    } else {
      box(x, body, -l * 0.5, -h, l, h - 4, c.kind === 'bus' ? 7 : 5);
      if (c.kind === 'bus') {
        for (let i = 0; i < 5; i++) box(x, glass, -l * 0.45 + i * l * 0.182, -h + 7, l * 0.145, 15, 3);
        box(x, dim('#ffffff', 0.5), -l * 0.5, -20, l, 4);
      } else {
        box(x, glass, l * 0.22, -h + 6, l * 0.22, 13, 3);
        x.save();
        x.translate(-l * 0.16, -h * 0.46);
        gift(x, 25, dim(c.load!, 0.4));
        x.restore();
      }
    }
    const roof = -h - (c.kind === 'car' ? 1 : 0);
    if (season === 'christmas' && c.kind === 'car') {
      // The tree comes home on the roof.
      shape(x, dim('#3f7a52', 0.5), [-24, roof - 4], [18, roof - 13], [18, roof + 1]);
      box(x, dim('#6a4a38', 0.5), 17, roof - 7, 7, 4);
    } else if (stage.look.white) box(x, pale('#ffffff'), -l * 0.24, roof - 4, l * 0.38, 5, 3);
    else if (season === 'summer' && c.kind === 'car') box(x, dim('#58c9c9', 0.4), -l * 0.36, roof - 5, l * 0.66, 4, 2);
    else if (season === 'halloween' && c.kind === 'car') {
      x.save();
      x.translate(-4, roof - 6);
      pumpkin(x, 8, dark() ? 1 : 0.3);
      x.restore();
    }
    x.fillStyle = '#ffefb0';
    disc(x, l * 0.47, -11, 2.6);
    x.fillStyle = '#ff5a4a';
    disc(x, -l * 0.48, -11, 2.2);
    for (const f of [-0.3, 0.3]) {
      x.fillStyle = '#1c2033';
      disc(x, f * l, -2, 7);
      x.fillStyle = '#9aa3bd';
      disc(x, f * l, -2, 3);
    }
    x.restore();
  },
};
