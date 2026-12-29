// A heap of presents to throw around, open, blow up and drop into the open one that hangs from balloons.
import { stage, burst, prize, ring, spark, shed, firework, layer } from './stage.ts';
import type { Hour } from './season.ts';
import { air } from './air.ts';
import { lit, pale } from './light.ts';
import { TAU, rnd, mix, one, clamp, gift, ribbon, blend, disc, chick, TOYS, RAINBOW } from './paint.ts';
import type { Layer } from './stage.ts';
type Thing = {
  kind: string;
  x: number;
  y: number;
  s: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  c: string;
  hot: number;
  lit: number;
  thrown: number;
  size: number;
  jump: number;
  pull: number;
  touch?: number;
  hops?: number;
  fuse?: number;
  small?: boolean;
};
type Box = {
  n: number;
  open: number;
  gulp: number;
  grow: number;
  stay: number;
  up: number;
  x: number;
  y: number;
  room?: number;
  on?: boolean;
  w: number;
  away?: boolean;
};
type Whirl = {
  t: number;
};
let things: Thing[],
  held: Thing | null,
  since: number,
  from: number[],
  left: number,
  wait: number,
  box: Box,
  whirl: Whirl | null,
  back: Layer,
  shake: number;
const HEAVY = 1500;
// What jumps out of a present
const INSIDE = ['prize', 'ball', 'balloon', 'bomb', 'three', 'fountain', 'prize', 'three'];

const thing = (kind: string, x: number, y: number, s: number, more?: Partial<Thing>) => ({
  kind,
  x,
  y,
  s,
  r: kind === 'gift' ? s * 0.53 : s * 0.5,
  vx: rnd(-60, 60),
  vy: 0,
  a: rnd(-0.6, 0.6),
  va: rnd(-2, 2),
  c: one(stage.look.gifts),
  hot: 0,
  lit: 1,
  thrown: 0,
  size: 1,
  jump: { ball: 0.82, beachball: 0.8, balloon: 0.6, bauble: 0.45, chick: 0.3 }[kind] || 0.3,
  pull: { balloon: -0.5, beachball: 0.6 }[kind] || 1,
  ...more,
});
const size = () => (stage.phone ? 42 : clamp(stage.H * 0.075, 52, 84));
function drop() {
  const { W, blocks, look, phone } = stage,
    s = rnd(0.72, 1.25) * size(),
    b = blocks[0];
  let x = rnd(0.06, 0.94) * W;
  // Most of them fall beside the tiles, and a few bounce off them.
  if (b && Math.random() > 0.06)
    x = Math.random() < 0.5 ? rnd(20, Math.max(30, b.l - 40)) : rnd(Math.min(W - 30, b.r + 40), W - 20);
  const kind = Math.random() < (phone ? 0.66 : 0.7) ? 'gift' : look.toy;
  things.push(thing(kind, x, -s - rnd(0, 120), kind === 'gift' ? s : s * 0.86));
}
function blast(px: number, py: number, reach: number, force: number) {
  for (const b of things) {
    const dx = b.x - px,
      dy = b.y - py,
      d = Math.hypot(dx, dy) || 1;
    if (d > reach) continue;
    const f = (1 - d / reach) * force;
    b.vx += (dx / d) * f;
    b.vy += (dy / d) * f - force * 0.25;
    b.va += rnd(-6, 6);
  }
}
const remove = (b: Thing) => {
  things.splice(things.indexOf(b), 1);
  left++;
};
const ACTS: Record<string, (b: Thing) => unknown> = {
  gift(b: Thing) {
    remove(b);
    left--;
    burst(b.x, b.y, 34, [b.c, ribbon(b.c), '#ffffff']);
    const what = one(INSIDE),
      more = (kind: string, s: number, extra: Partial<Thing>) =>
        things.push(thing(kind, b.x, b.y, s, { vy: -520, vx: rnd(-190, 190), size: 0.3, ...extra }));
    if (what === 'prize') {
      prize(b.x, b.y);
      left++;
    } else if (what === 'three')
      for (let i = 0; i < 3; i++) more('gift', b.s * 0.56, { c: one(stage.look.gifts), small: true });
    else if (what === 'fountain') {
      for (let i = 0; i < 4; i++) burst(b.x, b.y - i * 14, 22, stage.look.gifts, 0.8 + i * 0.25);
      left++;
    } else more(what, what === 'balloon' ? b.s * 1.05 : b.s * 0.8, what === 'bomb' ? { fuse: 1.7 } : {});
  },
  ball(b) {
    b.vy = -rnd(700, 950);
    b.vx += rnd(-260, 260);
    b.c = one(RAINBOW);
    ring(b.x, b.y, b.c, b.r * 2);
  },
  balloon(b) {
    remove(b);
    burst(b.x, b.y, 26, [b.c, '#ffffff'], 0.7);
    ring(b.x, b.y, b.c, b.r * 1.8);
  },
  bomb: (b) => (b.fuse = Math.min(b.fuse!, 0.05)),
  snowball(b) {
    remove(b);
    shed('snow', b.x, b.y, 36, b.r * 0.7, b.r * 0.7);
    if (b.s > size() * 0.6)
      for (const f of [-1, 1]) things.push(thing('snowball', b.x + f * 8, b.y, b.s * 0.6, { vx: f * 210, vy: -330 }));
  },
  bauble(b) {
    remove(b);
    burst(b.x, b.y, 40, [b.c, '#ffffff', '#f2c14e'], 0.8);
    ring(b.x, b.y, '#ffffff', b.r * 2);
  },
  rocket(b) {
    remove(b);
    firework(clamp(b.x + rnd(-120, 120), 60, stage.W - 60), rnd(0.12, 0.4) * stage.H, b.y);
  },
  heart(b) {
    remove(b);
    shed('heart', b.x, b.y, 18, b.r, b.r * 0.5);
  },
  egg(b) {
    remove(b);
    burst(b.x, b.y, 16, [b.c, '#ffffff'], 0.6);
    things.push(thing('chick', b.x, b.y, b.s * 0.7, { vy: -380, a: 0, va: 0, hops: rnd(3, 6) }));
  },
  chick(b: { vy: number; x: number; y: number }) {
    b.vy = -480;
    shed('petal', b.x, b.y, 5, 6, 6);
  },
  pumpkin(b: { lit: number; vy: number; x: number; y: number }) {
    b.lit = b.lit > 0.5 ? 0 : 1;
    b.vy = -330;
    if (b.lit) burst(b.x, b.y, 14, ['#f08a2c', '#ffe37a'], 0.5);
    else shed('bat', b.x, b.y, 3);
  },
  apple(b) {
    remove(b);
    burst(b.x, b.y, 16, ['#c8443f', '#f6efe0'], 0.6);
    shed('leaf', b.x, b.y, 3, 8, 8, ['#7fae4a']);
  },
};
ACTS.beachball = (b) => (ACTS.ball(b), (b.vy *= 0.85));
function explode(b: Thing) {
  remove(b);
  shake = 1;
  ring(b.x, b.y, '#ffd34d', 210);
  burst(b.x, b.y, 70, ['#ffd34d', '#ff6a4a', '#ffffff'], 1.7);
  // The ones that stood closest come open.
  const close = things.filter((q) => q.kind === 'gift' && Math.hypot(q.x - b.x, q.y - b.y) < b.r * 3.4).slice(0, 3);
  blast(b.x, b.y, 330, 1500);
  close.forEach((q) => ACTS.gift(q));
}
export const heap = {
  bright: true,
  settles: true,
  start() {
    things = [];
    air.start(0.7);
    held = whirl = null;
    wait = shake = 0;
    left = stage.phone ? 24 : Math.round(clamp((stage.W * stage.H) / 25000, 34, 72));
    box = { n: 1, open: 0, gulp: 0, grow: 1, stay: 0, up: 0, x: 0, y: -200 } as Box;
    this.paint();
  },
  turned() {
    this.paint();
  },
  paint() {
    const { W, H, look, blocks, phone } = stage;
    back = layer(W, H, (x) => {
      const g = x.createRadialGradient(W / 2, H * 0.95, 0, W / 2, H * 0.95, Math.max(W, H) * 0.85);
      // The hour colours the rays and the air behind the heap.
      const [k, ...tint] = (
        {
          night: [0, '#000000', '#000000', '#000000'],
          dawn: [0.42, '#f6b48c', '#a8688a', '#3c4680'],
          day: [0.74, '#ffe9b0', '#6fb4dc', '#2a6cb0'],
          dusk: [0.45, '#f59a4e', '#9a4a78', '#2c2458'],
        } as Record<Hour, [number, string, string, string]>
      )[stage.time];
      look.heap.forEach((c, i) => g.addColorStop(i / 2, blend(c, tint[i], k)));
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      // The heap lies on the ground of the season.
      const y = (u: number) => H * 0.95 + Math.sin(u * 9 + 1) * H * 0.012;
      x.fillStyle = look.white ? pale(look.hill) : lit(look.hill);
      x.beginPath();
      x.moveTo(0, H);
      for (let i = 0; i <= W + 20; i += 20) x.lineTo(i, y(i / W));
      x.lineTo(W, H);
      x.fill();
    });
    box.room = blocks[0] ? W - blocks[0].r : 0;
    box.on = !phone && box.room > 170;
    box.w = clamp(box.room * 0.42, 92, 150);
  },
  hit() {
    const { mouse } = stage;
    for (let i = things.length - 1; i >= 0; i--) {
      const b = things[i];
      if (Math.hypot(b.x - mouse.x, b.y - mouse.y) < b.r * 1.12) return b;
    }
  },
  press() {
    const { mouse } = stage;
    held = this.hit()!;
    since = stage.now;
    from = [mouse.x, mouse.y];
    if (!held) whirl = { t: 0 };
  },
  release() {
    const { mouse } = stage,
      b = held;
    held = null;
    if (whirl) {
      // A tap pushes everything away. The longer the button was held, the bigger the bang.
      const power = Math.min(1, whirl.t / 1.6);
      blast(mouse.x, mouse.y, 230 + power * 260, 900 + power * 1300);
      ring(mouse.x, mouse.y, '#ffe3a0', 90 + power * 190);
      if (power > 0.4) burst(mouse.x, mouse.y, 40, stage.look.gifts, 1 + power * 0.5);
      whirl = null;
      return;
    }
    // The open present only takes what somebody threw.
    if (b) b.thrown = 1.8;
    if (b && stage.now - since < 0.3 && Math.hypot(mouse.x - from[0], mouse.y - from[1]) < 9) ACTS[b.kind]?.(b);
  },
  step(dt: number) {
    const { W, H, mouse, blocks } = stage;
    for (const b of things) {
      b.size = Math.min(1, b.size + dt * 3);
      if (b === held) {
        b.vx = (mouse.x - b.x) * 16;
        b.vy = (mouse.y - b.y) * 16;
      } else {
        b.vy += HEAVY * b.pull * dt;
        if (b.pull < 0) b.vy *= 1 - 3.2 * dt;
        if (whirl && whirl.t > 0.22) {
          const dx = mouse.x - b.x,
            dy = mouse.y - b.y,
            d = Math.hypot(dx, dy) || 1,
            f = clamp(1 - d / 520, 0, 1) * 5200;
          b.vx += ((dx - dy * 0.75) / d) * f * dt;
          b.vy += ((dy + dx * 0.75) / d) * f * dt;
          if (d < 520) {
            b.vx *= 1 - 1.6 * dt;
            b.vy *= 1 - 1.6 * dt;
          }
        }
      }
      b.vx *= 1 - 0.35 * dt;
      const v = Math.hypot(b.vx, b.vy);
      if (v > 2200) {
        b.vx *= 2200 / v;
        b.vy *= 2200 / v;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.va * dt;
      b.va *= 1 - 1.2 * dt;
      b.touch = 0;
    }
    for (let k = 0; k < 3; k++) {
      for (const b of things) {
        const r = b.r * b.size,
          push = (nx: number, ny: number, d: number) => {
            b.x += nx * d;
            b.y += ny * d;
            const v = b.vx * nx + b.vy * ny;
            if (v < 0) {
              const e = v < -160 ? 1 + b.jump : 1;
              b.vx -= nx * v * e;
              b.vy -= ny * v * e;
            }
            if (ny < -0.4) {
              b.touch = 1;
              b.vx *= 0.97;
              b.va = mix(b.va, b.vx / b.r, 0.25);
            }
          };
        if (b.y + r > H - 6) push(0, -1, b.y + r - H + 6);
        if (b.pull < 0 && b.y < r * 1.2) push(0, 1, r * 1.2 - b.y);
        if (b.x < r) push(1, 0, r - b.x);
        if (b.x > W - r) push(-1, 0, b.x - W + r);
        if (b === held) continue;
        for (const s of blocks) {
          const cx = clamp(b.x, s.l, s.r),
            cy = clamp(b.y, s.t, s.b),
            dx = b.x - cx,
            dy = b.y - cy,
            d = Math.hypot(dx, dy);
          if (d >= r) continue;
          // Nothing stays on the words above the tiles. It slides off to the nearer side.
          if (s === blocks[0] && dy < 0) b.vx += Math.sign(b.x - W / 2 || 1) * 22;
          if (d > 0.01) push(dx / d, dy / d, r - d);
          else {
            // It is inside, for example because the page has just grown: out by the shortest way.
            const ways = [
              [b.x - s.l, -1, 0],
              [s.r - b.x, 1, 0],
              [b.y - s.t, 0, -1],
              [s.b - b.y, 0, 1],
            ].sort((a, c) => a[0] - c[0])[0];
            push(ways[1], ways[2], Math.min(ways[0] + r, 16));
          }
        }
        if (box.on && !box.away)
          for (const f of [-1, 1]) {
            const dx = b.x - (box.x + (f * box.w) / 2),
              dy = b.y - box.y,
              d = Math.hypot(dx, dy) || 1;
            if (d < r + 5) push(dx / d, dy / d, r + 5 - d);
          }
      }
      for (let i = 0; i < things.length; i++)
        for (let j = i + 1; j < things.length; j++) {
          const a = things[i],
            b = things[j],
            dx = b.x - a.x,
            dy = b.y - a.y,
            R = (a.r * a.size + b.r * b.size) * 0.96;
          if (Math.abs(dx) > R || Math.abs(dy) > R) continue;
          const d = Math.hypot(dx, dy) || 1;
          if (d >= R) continue;
          const nx = dx / d,
            ny = dy / d,
            o = (R - d) / 2;
          if (a !== held) {
            a.x -= nx * o;
            a.y -= ny * o;
          }
          if (b !== held) {
            b.x += nx * o;
            b.y += ny * o;
          }
          const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (v < 0) {
            const p = v * (v < -200 ? 0.5 + Math.max(a.jump, b.jump) * 0.4 : 0.5);
            a.vx += nx * p;
            a.vy += ny * p;
            b.vx -= nx * p;
            b.vy -= ny * p;
          }
          a.touch = b.touch = 1;
        }
    }
    // Boxes come to rest on one of their sides.
    for (const b of things) {
      if (!b.touch || (b.kind !== 'gift' && b.kind !== 'chick')) continue;
      const q = b.kind === 'chick' ? 0 : Math.round(b.a / (TAU / 4)) * (TAU / 4),
        slow = Math.max(0, 1 - Math.hypot(b.vx, b.vy) / 220);
      b.va += (q - b.a) * 40 * slow * dt;
      b.va *= 1 - 5 * slow * dt;
    }
  },
  // Something fell into the open present.
  caught(b: Thing) {
    things.splice(things.indexOf(b), 1);
    left++;
    box.n++;
    box.gulp = 1;
    box.grow = 0;
    box.stay = 0.25;
    burst(box.x, box.y, 26, stage.look.gifts, 0.8);
    if (box.n < 5) return;
    box.away = true;
    for (let i = 0; i < 9; i++)
      setTimeout(() => firework(rnd(0.08, 0.92) * stage.W, rnd(0.08, 0.4) * stage.H), 300 + i * 210);
  },
  draw(dt: number) {
    const { x, W, H, now, view, mouse } = stage;
    x.save();
    if (shake > 0) {
      shake = Math.max(0, shake - dt * 2.4);
      x.translate(rnd(-9, 9) * shake, rnd(-9, 9) * shake);
    }
    x.drawImage(back.c, -10, -10, W + 20, H + 20);
    x.save();
    x.translate(W / 2 - view.x * 10, H * 0.42);
    x.rotate(now * 0.03);
    x.fillStyle = `rgba(255,${stage.time === 'day' ? '255,255,.09' : '214,120,.045'})`;
    for (let i = 0; i < 14; i++) {
      x.rotate(TAU / 14);
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(W + H, -(W + H) * 0.11);
      x.lineTo(W + H, (W + H) * 0.11);
      x.fill();
    }
    x.restore();
    if (left > 0 && (wait -= dt) < 0) {
      wait = things.length > 20 ? 0.35 : 0.07;
      left--;
      drop();
    }
    if (whirl) {
      whirl.t += dt;
      const p = Math.min(1, whirl.t / 1.6);
      x.strokeStyle = `rgba(255,227,160,${0.5 * p})`;
      x.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        x.beginPath();
        x.arc(mouse.x, mouse.y, 18 + i * 17 * p, now * (7 - i) + i, now * (7 - i) + i + 3.6);
        x.stroke();
      }
    }
    air.draw(dt);
    if (box.on) {
      this.fly(dt);
      this.box(false);
    }
    const high = things.map((b) => b.y);
    for (let k = 0; k < 2; k++) this.step(dt / 2);
    const hot = this.hit();
    for (const [i, b] of [...things].entries()) {
      if (b.y > H + 300 || b.x !== b.x) Object.assign(b, { y: -80, vy: 0, x: rnd(0.1, 0.9) * W });
      b.hot = mix(b.hot, b === hot ? 1 : 0, dt * 10);
      b.thrown -= dt;
      if (b.fuse !== undefined && (b.fuse -= dt) < 0) {
        explode(b);
        continue;
      }
      if (b.hops && b.touch && (b.hops -= dt) < 2) {
        b.hops = rnd(3, 6);
        b.vy = -rnd(260, 420);
        b.vx = rnd(-120, 120);
      }
      if (
        box.on &&
        !box.away &&
        b.thrown > 0 &&
        b !== held &&
        high[i] < box.y + 6 &&
        b.y >= box.y &&
        Math.abs(b.x - box.x) < box.w * 0.52
      ) {
        this.caught(b);
        continue;
      }
      x.save();
      x.translate(b.x, b.y);
      x.rotate(b.pull < 0 ? Math.sin(now * 1.6 + b.s) * 0.12 : b.a);
      const s = b.size * (1 + 0.07 * b.hot);
      x.scale(s, s);
      if (b.kind === 'gift') gift(x, b.s, b.c, b.hot);
      else if (b.kind === 'chick') chick(x, b.r);
      else TOYS[b.kind](x, b.r, b.c, b.lit, now);
      x.restore();
      if (b.fuse && Math.random() < 0.5) spark(b.x + b.r * 0.5, b.y - b.r * 1.3, '#ffd34d', 2);
    }
    if (box.on) this.box(true);
    x.restore();
  },
  // An open present that hangs from balloons. Its lid goes up as soon as somebody holds something, and every present that
  // falls in adds a balloon. With five of them it flies away, and the next one comes down.
  box(front: boolean) {
    const { x, now, look } = stage,
      { w, open, gulp } = box,
      c = look.gifts[1],
      r = ribbon(c),
      wide = 1 + gulp * 0.12,
      high = w * 0.66;
    x.save();
    x.translate(box.x, box.y);
    x.rotate(Math.sin(now * 0.9) * 0.03);
    if (!front) {
      const up = w * 1.02 + open * w * 0.24;
      for (let i = 0; i < box.n; i++) {
        const u = (i - (box.n - 1) / 2) * w * 0.3,
          v = -up - w * 0.34 + Math.abs(i - (box.n - 1) / 2) * w * 0.13 + Math.sin(now * 1.5 + i * 2) * 4;
        x.strokeStyle = '#e9ecf8a0';
        x.lineWidth = 1.4;
        x.beginPath();
        x.moveTo(u < 0 ? -w * 0.5 : u > 0 ? w * 0.5 : w * (i % 2 ? 0.5 : -0.5), 0);
        x.quadraticCurveTo(u * 1.7, -w * 0.4, u, v + w * 0.2);
        x.stroke();
        x.save();
        x.translate(u, v);
        TOYS.balloon(x, w * 0.19 * (i === box.n - 1 ? box.grow : 1), RAINBOW[(i + 2) % 5]);
        x.restore();
      }
      x.scale(wide, 1);
      x.fillStyle = blend(c, '#150f28', 0.62);
      x.fillRect(-w * 0.5, -w * 0.02, w, high * 0.6);
      if (open > 0.02) {
        // Light comes out of it.
        const g = x.createLinearGradient(0, w * 0.1, 0, -w * 0.95);
        g.addColorStop(0, `rgba(255,232,150,${0.6 * open})`);
        g.addColorStop(1, 'rgba(255,232,150,0)');
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(-w * 0.48, 0);
        x.lineTo(-w * 0.72, -w * 0.95);
        x.lineTo(w * 0.72, -w * 0.95);
        x.lineTo(w * 0.48, 0);
        x.fill();
      }
    } else {
      x.save();
      x.scale(wide, 1 - gulp * 0.1);
      x.fillStyle = c;
      x.beginPath();
      x.roundRect(-w * 0.5, 0, w, high, [0, 0, w * 0.05, w * 0.05]);
      x.fill();
      x.fillStyle = '#00000018';
      x.fillRect(-w * 0.5, 0, w, high * 0.13);
      x.fillRect(w * 0.26, 0, w * 0.24, high);
      x.fillStyle = r;
      x.fillRect(-w * 0.09, 0, w * 0.18, high);
      x.restore();
      if (open > 0.3) {
        x.fillStyle = `rgba(255,244,200,${open})`;
        const v = -w * 0.34 + Math.sin(now * 7) * w * 0.06;
        x.beginPath();
        x.moveTo(-w * 0.16, v - w * 0.06);
        x.lineTo(w * 0.16, v - w * 0.06);
        x.lineTo(0, v + w * 0.13);
        x.fill();
      }
      // The lid turns around its left edge.
      x.save();
      x.translate(-w * 0.55, -w * 0.01);
      x.rotate(-open * 1.95);
      x.fillStyle = c;
      x.beginPath();
      x.roundRect(0, -w * 0.17, w * 1.1, w * 0.19, w * 0.03);
      x.fill();
      x.fillStyle = '#ffffff30';
      x.fillRect(w * 0.03, -w * 0.15, w * 1.04, w * 0.035);
      x.fillStyle = r;
      x.fillRect(w * 0.46, -w * 0.17, w * 0.18, w * 0.19);
      x.translate(w * 0.55, -w * 0.17);
      for (const f of [-1, 1]) {
        x.beginPath();
        x.moveTo(0, 0);
        x.bezierCurveTo(f * w * 0.08, -w * 0.3, f * w * 0.36, -w * 0.26, f * w * 0.28, -w * 0.08);
        x.bezierCurveTo(f * w * 0.24, 0, f * w * 0.1, 0, 0, 0);
        x.fill();
      }
      x.fillStyle = blend(r, '#1a1030', 0.25);
      disc(x, 0, -w * 0.02, w * 0.055);
      x.restore();
    }
    x.restore();
  },
  // Where the open present is, and how far its lid has gone up
  fly(dt: number) {
    const { W, H, now } = stage,
      b = box,
      wanted = held && now - since > 0.12 && !b.away ? 1 : 0;
    b.open = mix(b.open, wanted || b.stay > 0 ? 1 : 0, Math.min(1, dt * 9));
    b.stay -= dt;
    b.gulp = Math.max(0, b.gulp - dt * 3.2);
    b.grow = Math.min(1, b.grow + dt * 2.6);
    if (b.away) {
      b.up += 420 * dt;
      b.y -= b.up * dt;
      if (Math.random() < 0.7) spark(b.x + rnd(-30, 30), b.y + b.w * 0.7, '#ffe37a', 2);
      if (b.y < -b.w * 2.4) Object.assign(b, { away: false, up: 0, n: 1, y: -b.w * 1.8 });
      return;
    }
    b.y = mix(b.y, H * 0.46 + Math.sin(now * 0.8) * 9, Math.min(1, dt * 1.5));
    b.x = W - b.room! / 2 + Math.sin(now * 0.45) * Math.min(18, b.room! * 0.06);
  },
};
