// A heap of presents to throw around, open, blow up and drop into the hoop on the wall.
import { stage, burst, prize, ring, spark, shed, firework, layer } from './stage.js';
import { TAU, rnd, mix, one, clamp, gift, ribbon, blend, chick, TOYS, RAINBOW } from './paint.js';
let things, held, since, from, left, wait, hoop, whirl, back, shake;
const HEAVY = 1500;
// What jumps out of a present
const INSIDE = ['prize', 'ball', 'balloon', 'bomb', 'three', 'fountain', 'prize', 'three'];

const thing = (kind, x, y, s, more) => ({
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
    x =
      Math.random() < 0.5
        ? rnd(20, Math.max(30, b.l - 40))
        : rnd(Math.min(W - 30, b.r + 40), W - (hoop.on ? hoop.w * 1.3 + 60 : 20));
  const kind = Math.random() < (phone ? 0.66 : 0.7) ? 'gift' : look.toy;
  things.push(thing(kind, x, -s - rnd(0, 120), kind === 'gift' ? s : s * 0.86));
}
function blast(px, py, reach, force) {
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
const remove = (b) => {
  things.splice(things.indexOf(b), 1);
  left++;
};
const ACTS = {
  gift(b) {
    remove(b);
    left--;
    burst(b.x, b.y, 34, [b.c, ribbon(b.c), '#ffffff']);
    const what = one(INSIDE),
      more = (kind, s, extra) =>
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
  bomb: (b) => (b.fuse = Math.min(b.fuse, 0.05)),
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
  chick(b) {
    b.vy = -480;
    shed('petal', b.x, b.y, 5, 6, 6);
  },
  pumpkin(b) {
    b.lit = b.lit > 0.5 ? 0 : 1;
    b.vy = -330;
    if (b.lit) burst(b.x, b.y, 14, ['#f08a2c', '#ffe37a'], 0.5);
    else shed('bat', b.x, b.y, 3);
  },
  apple(b) {
    remove(b);
    burst(b.x, b.y, 16, ['#c8443f', '#f6efe0'], 0.6);
    shed('leaf', b.x, b.y, 6);
  },
};
ACTS.beachball = (b) => (ACTS.ball(b), (b.vy *= 0.85));
function explode(b) {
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
  start() {
    things = [];
    held = whirl = null;
    wait = shake = 0;
    left = stage.phone ? 24 : Math.round(clamp((stage.W * stage.H) / 25000, 34, 72));
    hoop = { lit: 0, hot: 0 };
    this.size();
  },
  size() {
    const { W, H, look, blocks, phone } = stage;
    back = layer(W, H, (x) => {
      const g = x.createRadialGradient(W / 2, H * 0.95, 0, W / 2, H * 0.95, Math.max(W, H) * 0.85);
      look.heap.forEach((c, i) => g.addColorStop(i / 2, c));
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    });
    if (!hoop) return;
    const room = blocks[0] ? W - blocks[0].r : 0;
    hoop.on = !phone && room > 210;
    hoop.w = clamp(size() * 1.9, 110, 170);
    hoop.x = W - hoop.w * 0.625 - 18;
    hoop.y = H * 0.4;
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
    held = this.hit();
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
    // Only what somebody threw counts in the hoop on the wall.
    if (b) b.thrown = 1.8;
    if (b && stage.now - since < 0.3 && Math.hypot(mouse.x - from[0], mouse.y - from[1]) < 9) ACTS[b.kind]?.(b);
  },
  step(dt) {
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
          push = (nx, ny, d) => {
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
        if (hoop.on)
          for (const f of [-1, 1]) {
            const dx = b.x - (hoop.x + (f * hoop.w) / 2),
              dy = b.y - hoop.y,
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
  // Something fell through the opening from above.
  score(b) {
    b.thrown = 0;
    b.vx *= 0.15;
    b.vy = Math.min(b.vy, 420);
    hoop.lit++;
    hoop.hot = 1;
    burst(hoop.x, hoop.y + hoop.w * 0.6, 30, stage.look.gifts, 0.9);
    if (hoop.lit % 5) return;
    for (let i = 0; i < 9; i++)
      setTimeout(() => stage.look && firework(rnd(0.08, 0.92) * stage.W, rnd(0.08, 0.4) * stage.H), i * 210);
  },
  draw(dt) {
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
    x.fillStyle = 'rgba(255,214,120,.035)';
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
    hoop.hot *= Math.max(0, 1 - dt * 3);
    if (hoop.on) this.box(false);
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
        hoop.on &&
        b.thrown > 0 &&
        b !== held &&
        high[i] < hoop.y &&
        b.y >= hoop.y &&
        Math.abs(b.x - hoop.x) < hoop.w / 2 - b.r * 0.4
      ) {
        this.score(b);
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
    if (hoop.on) this.box(true);
    x.restore();
  },
  // A basketball hoop on the wall, with the score on its board. The net is drawn over what falls in.
  box(front) {
    const { x, now } = stage,
      { w } = hoop;
    x.save();
    x.translate(hoop.x, hoop.y);
    if (!front) {
      const bw = w * 1.25,
        bh = w * 0.84,
        top = -bh - w * 0.02;
      x.fillStyle = '#0a0d1455';
      x.beginPath();
      x.roundRect(-bw / 2 + 5, top + 8, bw, bh, 9);
      x.fill();
      x.fillStyle = '#f4f1ea';
      x.beginPath();
      x.roundRect(-bw / 2, top, bw, bh, 9);
      x.fill();
      x.strokeStyle = '#d9534a';
      x.lineWidth = w * 0.035;
      x.beginPath();
      x.roundRect(-bw / 2 + w * 0.05, top + w * 0.05, bw - w * 0.1, bh - w * 0.1, 5);
      x.stroke();
      // The score jumps when it changes.
      x.save();
      x.translate(0, top + bh * 0.47);
      x.scale(1 + hoop.hot * 0.35, 1 + hoop.hot * 0.35);
      x.fillStyle = blend('#262c40', '#d9534a', hoop.hot);
      x.font = `800 ${w * 0.4}px Inter, system-ui, sans-serif`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(hoop.lit, 0, w * 0.02);
      x.restore();
      x.fillStyle = '#8d3a22';
      x.fillRect(-w * 0.09, -w * 0.09, w * 0.18, w * 0.11);
      this.rim(Math.PI, TAU, '#b8501f');
    } else {
      const deep = w * (0.62 + hoop.hot * 0.16),
        sway = Math.sin(now * 14) * hoop.hot * w * 0.04;
      x.strokeStyle = '#ffffffd0';
      x.lineWidth = Math.max(1.4, w * 0.014);
      x.beginPath();
      for (let i = 0; i <= 6; i++) {
        const u = i / 3 - 1;
        for (const f of [-1, 1]) {
          const v = clamp(u + f * 0.5, -1, 1);
          x.moveTo(u * w * 0.48, Math.sqrt(1 - u * u) * w * 0.09);
          x.quadraticCurveTo(((u + v) / 2) * w * 0.42, deep * 0.5, v * w * 0.27 + sway, deep);
        }
      }
      x.stroke();
      this.rim(0, Math.PI, '#ee6a2c');
    }
    x.restore();
  },
  rim(start, end, c) {
    const { x } = stage;
    x.strokeStyle = c;
    x.lineWidth = hoop.w * 0.055;
    x.lineCap = 'round';
    x.beginPath();
    x.ellipse(0, 0, hoop.w / 2, hoop.w * 0.1, 0, start, end);
    x.stroke();
  },
};
