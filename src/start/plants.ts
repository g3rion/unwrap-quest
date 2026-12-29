// The trees of the season. They can be shaken, and then something comes down.
import { stage, shed } from './stage.ts';
import { TAU, rnd, one, blend, alpha, disc, heart, RAINBOW } from './paint.ts';
import { lit, pale } from './light.ts';
export type Tree = {
  kind: string;
  crown: string;
  load: number;
  shake: number;
  hot: number;
  lights: number;
  p: number;
  blobs: number[][];
  front?: unknown;
};
type Place = { x: number; y: number; s: number };
export function newTree<T extends { front?: unknown }>(more: T) {
  const { look } = stage,
    { front } = more;
  return {
    kind: look.tree === 'round' && Math.random() < 0.3 ? 'fir' : look.tree,
    crown: one(look.crown),
    load: 1,
    shake: 0,
    hot: 0,
    lights: look.lights && front && Math.random() < 0.55 ? 1 : 0,
    p: rnd(0, 9),
    blobs: [
      [-0.42, -0.98, 0.42],
      [0.42, -0.96, 0.43],
      [0, -1.36, 0.5],
      [0, -0.92, 0.5],
      [-0.26, -1.2, 0.36],
      [0.3, -1.22, 0.36],
    ].map(([a, b, r]) => [a + rnd(-0.06, 0.06), b + rnd(-0.06, 0.06), r * rnd(0.92, 1.1)]),
    ...more,
  };
}
export function shakeTree(t: Tree, at: Place) {
  const { look } = stage,
    what = t.kind === 'fir' && !look.white ? null : look.sheds,
    // What falls has the colour of the tree it falls from.
    c = lit(t.kind === 'fir' ? '#4a7a52' : t.crown),
    own = what === 'snow' || what === 'bat' ? undefined : [c, blend(c, '#ffffff', 0.22), blend(c, '#1a1030', 0.15)];
  t.shake = 1;
  if (look.lights && t.kind === 'fir') t.lights = t.lights ? 0 : 1;
  if (what === 'bat') shed('bat', at.x, at.y - at.s, 5, at.s * 0.3, at.s * 0.3);
  else if (what) {
    const n = Math.round((stage.phone ? 14 : 34) * (0.25 + t.load));
    for (let i = 0; i < 3; i++)
      shed(what, at.x, at.y - at.s * (0.35 + i * 0.42), n / 3, at.s * (0.44 - i * 0.1), at.s * 0.16, own);
    t.load = Math.max(0, t.load - (what === 'snow' ? 1 : 0.5));
  } else shed('needle', at.x, at.y - at.s * 0.7, 9, at.s * 0.3, at.s * 0.4, own);
}
export function drawTree(t: Tree, at: Place) {
  const { x, now, look } = stage,
    s = at.s,
    far = t.front ? 0 : 0.18,
    lean =
      Math.sin(now * 0.9 + at.x * 0.01) * 0.012 + Math.sin(t.shake * 26) * t.shake * 0.09 + stage.mouse.vx * 0.00001,
    c = blend(lit(t.kind === 'fir' && look.tree !== 'fir' ? '#4a7a52' : t.crown, far), '#ffffff', t.hot * 0.12);
  x.save();
  x.translate(at.x, at.y);
  x.transform(1, 0, -lean * 1.6, 1, 0, 0);
  x.fillStyle = lit('#5a3d30', far);
  if (t.kind === 'fir') {
    x.fillRect(-s * 0.06, -s * 0.06, s * 0.12, s * 0.26);
    const tiers = [
      [-0.02, 0.45, 0.66],
      [-0.42, 0.36, 0.62],
      [-0.8, 0.26, 0.72],
    ];
    tiers.forEach(([b, w, h], i) => {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(0, (b - h) * s);
      x.lineTo(w * s, b * s);
      x.quadraticCurveTo(0, (b + 0.09) * s, -w * s, b * s);
      x.fill();
      // The shaded half
      x.fillStyle = 'rgba(8,12,34,.2)';
      x.beginPath();
      x.moveTo(0, (b - h) * s);
      x.lineTo(w * s, b * s);
      x.quadraticCurveTo(w * 0.5 * s, (b + 0.05) * s, w * 0.12 * s, (b + 0.045) * s);
      x.fill();
      if (!look.white || t.load < 0.03) return;
      x.globalAlpha = Math.min(1, t.load * 1.5);
      x.fillStyle = pale('#ffffff', far);
      const d = 0.5 * (0.5 + 0.5 * t.load);
      x.beginPath();
      x.moveTo(0, (b - h) * s);
      x.lineTo(w * d * s, (b - h * (1 - d)) * s);
      x.quadraticCurveTo(
        w * 0.28 * s,
        (b - h * (1 - d) - 0.05) * s,
        w * 0.16 * s,
        (b - h * (1 - d) + 0.07 + i * 0.01) * s,
      );
      x.quadraticCurveTo(0, (b - h * (1 - d) - 0.05) * s, -w * 0.2 * s, (b - h * (1 - d) + 0.06) * s);
      x.quadraticCurveTo(-w * 0.32 * s, (b - h * (1 - d) - 0.04) * s, -w * d * s, (b - h * (1 - d)) * s);
      x.fill();
      x.globalAlpha = 1;
    });
    if (t.lights) bulbs(s, t);
  } else if (t.kind === 'bare') {
    x.strokeStyle = c;
    x.lineCap = 'round';
    const branch = (l: number, w: number, a: number, deep: number) => {
      x.save();
      x.rotate(a);
      x.lineWidth = w;
      x.beginPath();
      x.moveTo(0, 0);
      x.quadraticCurveTo(l * 0.12, -l * 0.5, 0, -l);
      x.stroke();
      x.translate(0, -l * 0.96);
      if (deep) {
        branch(l * 0.66, w * 0.6, -0.55 - (t.p % 0.3), deep - 1);
        branch(l * 0.7, w * 0.6, 0.42 + (t.p % 0.25), deep - 1);
      }
      x.restore();
    };
    x.translate(0, s * 0.2);
    branch(s * 0.62, s * 0.11, 0, 3);
    if (t.front && Math.sin(now * 0.7 + t.p) > -0.6) {
      // Somebody is watching.
      x.fillStyle = '#ffd34d';
      const blink = Math.abs(Math.sin(now * 0.45 + t.p)) > 0.04 ? 1 : 0.1;
      for (const f of [-1, 1]) {
        x.beginPath();
        x.ellipse(f * s * 0.05, -s * 0.42, s * 0.03, s * 0.036 * blink, 0, 0, TAU);
        x.fill();
      }
    }
  } else {
    x.beginPath();
    x.moveTo(-s * 0.09, s * 0.2);
    x.quadraticCurveTo(-s * 0.04, -s * 0.3, -s * 0.05, -s * 0.8);
    x.lineTo(s * 0.05, -s * 0.8);
    x.quadraticCurveTo(s * 0.04, -s * 0.3, s * 0.1, s * 0.2);
    x.fill();
    // A tree that was shaken has less on it for a while.
    const full = 0.72 + 0.28 * t.load;
    if (t.kind === 'heart') {
      x.save();
      x.translate(0, -s * 0.98);
      x.scale(full, full);
      x.fillStyle = blend(c, '#1a1030', 0.18);
      heart(x, s * 0.68);
      x.translate(-s * 0.03, -s * 0.05);
      x.fillStyle = c;
      heart(x, s * 0.6);
      x.restore();
    } else {
      x.fillStyle = blend(c, '#1a1030', 0.2);
      for (const [a, b, r] of t.blobs) disc(x, a * s * full * 0.88, b * s * 0.86 + s * 0.05, r * s * full * 0.84);
      x.fillStyle = c;
      for (const [a, b, r] of t.blobs) disc(x, a * s * full * 0.84 - s * 0.03, b * s * 0.86, r * s * full * 0.76);
      x.fillStyle = blend(c, '#ffffff', 0.09);
      for (const [a, b, r] of t.blobs.slice(2, 5))
        disc(x, a * s * 0.8 - s * 0.1, b * s * 0.86 - s * 0.08, r * s * full * 0.4);
    }
  }
  x.restore();
}
function bulbs(s: number, t: Tree) {
  const { x, now } = stage;
  for (let i = 0; i < 9; i++) {
    const row = Math.floor(i / 3),
      u = ((i % 3) - 1) * (0.32 - row * 0.09) + (row % 2) * 0.05,
      v = -0.1 - row * 0.41 + Math.abs((i % 3) - 1) * 0.05,
      c = RAINBOW[(i + Math.floor(t.p)) % 5],
      on = 0.45 + 0.55 * Math.sin(now * 2.6 + i * 1.9 + t.p);
    x.fillStyle = alpha(c, 0.24 * on);
    disc(x, u * s, v * s, s * 0.1);
    x.fillStyle = blend(c, '#ffffff', 0.35 * on);
    disc(x, u * s, v * s, s * 0.032);
  }
  x.fillStyle = '#ffe37a';
  x.save();
  x.translate(0, -s * 1.52);
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10 - TAU / 4,
      r = s * (i % 2 ? 0.045 : 0.1);
    x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  x.fill();
  x.restore();
}
