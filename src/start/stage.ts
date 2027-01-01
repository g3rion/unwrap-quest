// What the three scenes stand on: the canvas, the clock, the pointer, and everything small that flies for a second or two.
import { TAU, rnd, mix, one, clamp, disc, piece, PRIZES, RAINBOW, COLOURS } from './paint.ts';
import type { Ctx } from './paint.ts';
import type { Look, Season, Hour } from './season.ts';
export type Edges = { l: number; t: number; r: number; b: number };
// `turn` moves on to the next hour of the day, see index.ts.
type Stage = {
  W: number;
  H: number;
  x: Ctx;
  density: number;
  phone: boolean;
  now: number;
  look: Look;
  season: Season;
  time: Hour;
  mouse: { x: number; y: number; vx: number; vy: number; down: boolean };
  view: { x: number; y: number };
  words: Edges | null;
  blocks: Edges[];
  turn(): void;
};
export const stage = {
  W: 0,
  H: 0,
  x: null!, // the 2d context
  density: 1,
  phone: false,
  now: 0,
  look: null!,
  time: 'night',
  mouse: { x: -999, y: -999, vx: 0, vy: 0, down: false },
  view: { x: 0, y: 0 }, // where the pointer is, from -1 to 1, a little late
  words: null, // the title and the line under it
  blocks: [], // the parts of the page that presents can lie on
} as unknown as Stage;
type Bit = {
  kind: 'paper' | 'dot' | 'spark' | 'prize' | 'piece' | 'ring' | 'puff' | 'launch' | 'glow';
  what?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number; // its size
  a: number; // the angle, and how fast it turns
  va: number;
  c: string;
  t: number; // seconds it has lived, out of `life`
  life: number;
  pull: number;
  drag: number;
  sway?: number;
  to?: number;
  end?(): void;
};
let bits: Bit[] = [];
export const clearBits = () => (bits = []);
const add = (b: Pick<Bit, 'kind' | 'x' | 'y' | 'r' | 'c' | 'life'> & Partial<Bit>) =>
  bits.length < 900 && bits.push({ vx: 0, vy: 0, a: 0, va: 0, t: 0, pull: 520, drag: 1.1, ...b });

// What layer() gives: a picture and the size it is shown at
export type Layer = { c: HTMLCanvasElement; w: number; h: number };
export function burst(x: number, y: number, n = 26, colours = RAINBOW, force = 1) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU),
      v = rnd(80, 340) * force;
    add({
      kind: i % 3 ? 'paper' : 'dot',
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 160 * force,
      r: rnd(3, 6.5),
      a: rnd(0, TAU),
      va: rnd(-9, 9),
      c: colours[i % colours.length],
      life: rnd(0.8, 1.7),
    });
  }
}
export const spark = (x: number, y: number, c = '#ffe3a0', force = 1) =>
  add({
    kind: 'spark',
    x,
    y,
    vx: rnd(-22, 22) * force,
    vy: rnd(-24, 14) * force,
    r: rnd(1.4, 3),
    c,
    pull: 0,
    life: rnd(0.4, 0.9),
  });
export const prize = (x: number, y: number, what: string = one(Object.keys(PRIZES)), r = 17) =>
  add({ kind: 'prize', what, x, y, vy: -190, r, c: '#ffe08a', pull: 130, life: 1.6 });
// Snow, petals or leaves that come down from a tree or a cloud
export function shed(what: string, x: number, y: number, n: number, wide = 20, high = 20, colours = COLOURS[what]) {
  const up = what === 'bat' || what === 'bird';
  for (let i = 0; i < n; i++)
    add({
      kind: 'piece',
      what,
      x: x + rnd(-wide, wide),
      y: y + rnd(-high, high),
      vx: up ? rnd(-150, 150) : rnd(-26, 26),
      vy: up ? rnd(-190, -80) : rnd(-20, 40),
      r: up ? rnd(4, 7) : what === 'snow' ? rnd(1.5, 4.6) : what === 'needle' ? rnd(1.6, 2.6) : rnd(3, 5),
      a: up ? 0 : rnd(0, TAU),
      va: up ? 0 : rnd(-3, 3),
      c: one(colours),
      pull: up ? -20 : what === 'snow' ? 210 : what === 'heart' ? -30 : 46,
      sway: what === 'snow' ? 0 : 30,
      life: up ? rnd(1.6, 2.8) : what === 'snow' ? rnd(0.7, 1.3) : rnd(1.8, 3.2),
    });
}
export const ring = (x: number, y: number, c = '#ffffff', r = 80) =>
  add({ kind: 'ring', x, y, r, c, pull: 0, life: 0.7 });
export const puff = (x: number, y: number, r = 12) =>
  add({ kind: 'puff', x, y, vx: rnd(4, 18), vy: rnd(-60, -38), r, c: '#d2d7f0', pull: 0, drag: 0.4, life: 2.6 });
// A rocket goes up from `from` and opens at x, y.
export function firework(x: number, y: number, from = stage.H * 0.86) {
  const colours = one([
    ['#f2c14e', '#fff1c4'],
    ['#ff7f9c', '#ffd0da'],
    ['#6fe0dc', '#e2fffd'],
    ['#b79bff', '#f2c14e'],
    ['#8fe39a', '#fff1c4'],
  ]);
  const life = clamp((from - y) / 620, 0.35, 1.1);
  add({
    kind: 'launch',
    x: x + rnd(-30, 30),
    y: from,
    to: x,
    vy: (y - from) / life,
    r: 2.4,
    c: colours[0],
    pull: 0,
    drag: 0,
    life,
    end() {
      const shape = Math.random();
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * TAU,
          v = shape < 0.25 ? 150 * (0.75 + 0.35 * Math.cos(a * 5)) : shape < 0.5 ? 95 + 85 * (i % 2) : rnd(40, 200);
        add({
          kind: 'glow',
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          r: rnd(1.6, 3),
          c: colours[i % 2],
          pull: 60,
          drag: 1.5,
          life: rnd(1, 1.9),
        });
      }
      ring(x, y, colours[0], 70);
    },
  });
}
export function drawBits(dt: number) {
  const { x, now } = stage,
    done: Bit[] = [];
  bits = bits.filter((b) => {
    b.t += dt;
    if (b.t < b.life) return true;
    if (b.end) done.push(b);
    return false;
  });
  for (const b of bits) {
    b.vy += b.pull * dt;
    const slow = Math.max(0, 1 - b.drag * dt);
    b.vx *= slow;
    if (b.kind !== 'launch') b.vy *= b.kind === 'glow' ? slow : 1;
    b.x += (b.vx + (b.sway ? Math.sin(b.t * 3 + b.a) * b.sway : 0)) * dt;
    if (b.to) b.x = mix(b.x, b.to, dt * 3);
    b.y += b.vy * dt;
    b.a += b.va * dt;
    const left = 1 - b.t / b.life;
    x.save();
    x.globalAlpha = Math.min(1, left * 2.2);
    x.translate(b.x, b.y);
    x.fillStyle = b.c;
    if (b.kind === 'prize') {
      const s = Math.min(1, b.t * 5);
      x.shadowColor = '#ffd977';
      x.shadowBlur = 26;
      x.scale(s, s);
      PRIZES[b.what!](x, b.r);
    } else if (b.kind === 'piece') {
      x.rotate(b.a);
      piece(x, b.what!, b.r, b.c, now + b.a);
    } else if (b.kind === 'ring') {
      x.globalAlpha = left * 0.7;
      x.strokeStyle = b.c;
      x.lineWidth = 3 * left + 0.5;
      x.beginPath();
      x.arc(0, 0, b.r * (1 - left * left), 0, TAU);
      x.stroke();
    } else if (b.kind === 'puff') {
      x.globalAlpha = 0.34 * left;
      disc(x, 0, 0, b.r * (1.7 - left));
    } else if (b.kind === 'glow' || b.kind === 'launch') {
      x.globalAlpha *= 0.25;
      disc(x, 0, 0, b.r * 2.6);
      x.globalAlpha *= 4;
      disc(x, 0, 0, b.r * (0.4 + 0.6 * left));
      if (b.kind === 'launch') spark(b.x, b.y + 6, b.c);
    } else if (b.kind === 'paper') {
      x.rotate(b.a);
      x.scale(1, Math.cos(b.a * 1.7));
      x.fillRect(-b.r, -b.r * 0.55, b.r * 2, b.r * 1.1);
    } else disc(x, 0, 0, b.r * (b.kind === 'spark' ? left : 0.7));
    x.restore();
  }
  done.forEach((b) => b.end!());
}
// Something that is drawn once and then only moved
export function layer(w: number, h: number, draw: (x: Ctx) => void) {
  const c = document.createElement('canvas'),
    d = stage.density;
  c.width = Math.ceil(w * d);
  c.height = Math.ceil(h * d);
  const x = c.getContext('2d')!;
  x.scale(d, d);
  draw(x);
  return { c, w, h };
}
// What swims or floats behind the words gives way to them.
export function faint(px: number, py: number) {
  const w = stage.words;
  return w ? clamp(0.3 + Math.max(w.l - px, px - w.r, w.t - py, py - w.b) / 60, 0.3, 1) : 1;
}
export const near = (px: number, py: number, r: number) => Math.hypot(px - stage.mouse.x, py - stage.mouse.y) < r;

// Deals from a shuffled list and remembers in this browser what is still in the hand, so that nothing comes back before
// all the others had their turn.
export function deal<T extends string>(name: string, all: T[]): T {
  let hand: T[] = [],
    last: T[] = [];
  const store = 'start:' + name;
  try {
    [hand, last] = JSON.parse(localStorage.getItem(store)!) || [hand, last];
  } catch (e) {}
  hand = hand.filter((k) => all.includes(k));
  if (!hand.length) {
    const recent = last.filter((k) => all.includes(k)).slice(-Math.floor(all.length / 3)),
      mixed = (list: T[]) =>
        list
          .map((k): [number, T] => [Math.random(), k])
          .sort((a, b) => a[0] - b[0])
          .map((k) => k[1]);
    // The ones seen last wait at the end of the new hand.
    hand = [...mixed(all.filter((k) => !recent.includes(k))), ...mixed(recent)];
  }
  const k = hand.shift()!;
  last = [...last.filter((l) => l !== k), k].slice(-all.length);
  try {
    localStorage.setItem(store, JSON.stringify([hand, last]));
  } catch (e) {}
  return k;
}
