// Snow, petals, leaves, hearts, bats, fireflies and butterflies in the wind of the pointer
import { stage, near } from './stage.ts';
import { TAU, rnd, mix, one, clamp, blend, disc, piece, COLOURS, RAINBOW } from './paint.ts';
import { dark } from './light.ts';
type Flake = ReturnType<typeof flake>;
let all: Flake[];
const flake = () => ({
  x: rnd(0, 1) * stage.W,
  y: rnd(0, 1) * stage.H,
  z: rnd(0.45, 1.2),
  p: rnd(0, TAU),
  a: rnd(0, TAU),
  vx: 0,
  vy: 0,
  c: one(COLOURS[stage.look.falls]),
});
export const air = {
  start(share = 1) {
    all = Array.from({ length: Math.round(stage.look.many * share * (stage.phone ? 0.5 : 1)) }, flake);
  },
  // Blows away from a point
  push(px: number, py: number, reach = 260) {
    for (const f of all) {
      const dx = f.x - px,
        dy = f.y - py,
        d = Math.hypot(dx, dy) || 1;
      if (d > reach) continue;
      f.vx += (dx / d) * (1 - d / reach) * 320;
      f.vy += (dy / d) * (1 - d / reach) * 320;
    }
  },
  gust() {
    for (const f of all) {
      f.vx += rnd(160, 420);
      f.vy -= rnd(20, 90);
    }
  },
  draw(dt: number) {
    const { x, W, H, now, mouse, look } = stage,
      kind = look.falls;
    if (kind === 'firefly' && !dark()) return this.butterflies(dt);
    for (const f of all) {
      const floats = kind === 'firefly' || kind === 'bat' || kind === 'heart';
      const d = Math.hypot(f.x - mouse.x, f.y - mouse.y);
      if (d < 130) {
        f.vx += mouse.vx * 0.05 * (1 - d / 130);
        f.vy += mouse.vy * 0.05 * (1 - d / 130);
      }
      f.vx *= 1 - Math.min(1, dt * 1.8);
      f.vy *= 1 - Math.min(1, dt * 1.8);
      const drift = kind === 'bat' ? 60 * (f.p > 3 ? 1 : -1) : Math.sin(now * 0.8 + f.p) * 14;
      f.x += (drift + f.vx) * f.z * dt;
      f.y +=
        ((floats
          ? kind === 'heart'
            ? -18
            : Math.sin(now * 1.1 + f.p * 2) * 16
          : { snow: 34, petal: 26, leaf: 30 }[kind]) +
          f.vy) *
        f.z *
        dt;
      f.a += dt * 0.7 * f.z;
      if (f.y > H + 14) Object.assign(f, { y: -12, x: rnd(0, W) });
      if (f.y < -16) Object.assign(f, { y: kind === 'firefly' ? 0.6 * H : H + 10, x: rnd(0, W) });
      if (f.x < -24) f.x = W + 20;
      if (f.x > W + 24) f.x = -20;
      if (kind === 'firefly') {
        if (f.y < H * 0.5) f.y += dt * 40;
        const l = Math.max(0, Math.sin(now * 1.3 + f.p * 3));
        x.fillStyle = `rgba(255,232,138,${0.2 * l})`;
        disc(x, f.x, f.y, 9 * f.z);
        x.fillStyle = `rgba(255,244,190,${l})`;
        disc(x, f.x, f.y, 2 * f.z);
        continue;
      }
      x.save();
      x.globalAlpha = kind === 'heart' ? 0.5 : kind === 'bat' ? 0.9 : 0.82;
      x.translate(f.x, f.y);
      if (kind !== 'bat' && kind !== 'heart') x.rotate(f.a);
      if (kind === 'petal' || kind === 'leaf') x.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(f.a * 1.7)));
      piece(x, kind, { snow: 2.4, petal: 4, leaf: 4.4, heart: 5, bat: 6 }[kind] * f.z, f.c, now + f.p);
      x.restore();
    }
  },
  butterflies(dt: number) {
    const { x, W, H, now, mouse } = stage;
    all.slice(0, stage.phone ? 4 : 9).forEach((f, i) => {
      const flee = near(f.x, f.y, 90) ? 1 : 0;
      f.vx = mix(f.vx, Math.sin(now * 0.7 + f.p * 4) * 46 + flee * Math.sign(f.x - mouse.x) * 220, Math.min(1, dt * 3));
      f.vy = mix(f.vy, Math.cos(now * 0.9 + f.p * 3) * 26 + (H * 0.8 - f.y) * 0.12 - flee * 200, Math.min(1, dt * 3));
      f.x = (f.x + f.vx * dt + W) % W;
      f.y = clamp(f.y + f.vy * dt, H * 0.1, H * 0.96);
      x.save();
      x.translate(f.x, f.y);
      x.rotate(clamp(f.vx / 90, -0.7, 0.7));
      const flap = 0.3 + 0.7 * Math.abs(Math.sin(now * 9 + f.p)),
        c = RAINBOW[i % 5];
      for (const g of [1, -1]) {
        x.save();
        x.scale(g * flap, 1);
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(0, -1);
        x.bezierCurveTo(4, -15, 18, -14, 15, -5);
        x.quadraticCurveTo(13, 1, 0, 1);
        x.fill();
        x.fillStyle = blend(c, '#1a1030', 0.22);
        x.beginPath();
        x.moveTo(0, 0);
        x.bezierCurveTo(9, 0, 13, 6, 8, 10);
        x.quadraticCurveTo(3, 11, 0, 2);
        x.fill();
        x.fillStyle = '#ffffffb0';
        disc(x, 10.5, -7.5, 2);
        x.restore();
      }
      x.fillStyle = '#2a2030';
      x.beginPath();
      x.ellipse(0, 0, 1.5, 6.5, 0, 0, TAU);
      x.fill();
      x.strokeStyle = '#2a2030';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(-3.5, -11);
      x.lineTo(0, -6);
      x.lineTo(3.5, -11);
      x.stroke();
      x.restore();
    });
  },
};
