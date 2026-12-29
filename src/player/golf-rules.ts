import type { XY } from '../shared/types.ts';
type Rect = [x: number, y: number, w: number, h: number];
export type Course = {
  par: number;
  ball: XY;
  hole: XY;
  walls?: Rect[];
  sand?: Rect[];
  water?: Rect[];
  slope?: [...Rect, right: number, down: number][];
  posts?: [x: number, y: number, r: number][];
};
export type Ball = { x: number; y: number; vx: number; vy: number; hit?: boolean };
// Mini golf on a lawn of 100 by 140. Everything here is plain arithmetic, so the same shot always rolls the same way.
export const W = 100,
  H = 140,
  R = 2.6,
  HOLE = 3.9,
  FAST = 150;
const DT = 1 / 240,
  DRAG = 46,
  BOUNCE = 0.78,
  // Faster than this and the ball jumps over the hole.
  CATCH = 78;
// ball, hole: [x, y]. walls, sand, water: [x, y, w, h]. slope: [x, y, w, h, pull to the right, pull down].
// posts: [x, y, r], round and springy. `par` is how many strokes a good round needs.
export const COURSES: Course[] = [
  { par: 2, ball: [50, 124], hole: [50, 18], walls: [[30, 66, 40, 8]] },
  {
    par: 3,
    ball: [18, 124],
    hole: [82, 18],
    walls: [
      [0, 84, 62, 7],
      [38, 46, 62, 7],
    ],
  },
  {
    par: 2,
    ball: [50, 126],
    hole: [50, 20],
    posts: [
      [50, 78, 7],
      [28, 58, 6],
      [72, 58, 6],
    ],
  },
  { par: 3, ball: [20, 122], hole: [80, 122], walls: [[46, 44, 8, 96]] },
  { par: 2, ball: [50, 126], hole: [50, 16], sand: [[24, 58, 52, 26]] },
  { par: 3, ball: [16, 126], hole: [84, 22], water: [[34, 52, 32, 34]] },
  { par: 2, ball: [50, 126], hole: [20, 20], slope: [[0, 44, 100, 40, 24, 0]] },
  {
    par: 3,
    ball: [14, 126],
    hole: [50, 70],
    walls: [
      [28, 46, 44, 6],
      [28, 46, 6, 50],
      [66, 46, 6, 50],
    ],
  },
  { par: 2, ball: [84, 126], hole: [84, 20], walls: [[64, 70, 36, 7]], posts: [[32, 72, 7]] },
  {
    par: 3,
    ball: [14, 126],
    hole: [86, 126],
    walls: [
      [28, 30, 7, 110],
      [64, 0, 7, 104],
    ],
  },
  {
    par: 2,
    ball: [50, 128],
    hole: [50, 14],
    walls: [
      [0, 40, 40, 6],
      [60, 40, 40, 6],
    ],
    sand: [[40, 84, 20, 18]],
  },
  { par: 2, ball: [18, 20], hole: [82, 122], water: [[0, 64, 44, 14]], slope: [[52, 40, 40, 50, 0, 26]] },
  {
    par: 2,
    ball: [50, 126],
    hole: [50, 34],
    walls: [[34, 48, 32, 6]],
    posts: [
      [18, 60, 6],
      [82, 60, 6],
    ],
  },
  { par: 2, ball: [18, 126], hole: [80, 34], slope: [[40, 0, 60, 60, -20, 20]], walls: [[40, 82, 60, 6]] },
];
export const mirrored = (c: Course): Course => ({
  ...c,
  ball: [W - c.ball[0], c.ball[1]],
  hole: [W - c.hole[0], c.hole[1]],
  ...Object.fromEntries(
    ['walls', 'sand', 'water'].map((k) => [k, (c[k as 'walls'] || []).map(([x, y, w, h]) => [W - x - w, y, w, h])]),
  ),
  posts: (c.posts || []).map(([x, y, r]) => [W - x, y, r]),
  slope: (c.slope || []).map(([x, y, w, h, a, b]) => [W - x - w, y, w, h, -a, b]),
});
const inside = <T extends number[]>(list: T[] | undefined, x: number, y: number) =>
  list?.find((r) => x > r[0] && y > r[1] && x < r[0] + r[2] && y < r[1] + r[3]);
// A ball is { x, y, vx, vy }. One step gives 'roll', 'rest', 'in' or 'wet', and says in `hit` if it touched something.
export function step(c: Course, b: Ball) {
  b.hit = false;
  b.x += b.vx * DT;
  b.y += b.vy * DT;
  const bump = (nx: number, ny: number, deep: number, spring = BOUNCE) => {
    b.x += nx * deep;
    b.y += ny * deep;
    const into = b.vx * nx + b.vy * ny;
    if (into >= 0) return;
    b.vx -= (1 + spring) * into * nx;
    b.vy -= (1 + spring) * into * ny;
    b.hit = into < -12;
  };
  if (b.x < R) bump(1, 0, R - b.x);
  if (b.x > W - R) bump(-1, 0, b.x - W + R);
  if (b.y < R) bump(0, 1, R - b.y);
  if (b.y > H - R) bump(0, -1, b.y - H + R);
  for (const [x, y, w, h] of c.walls || []) {
    const dx = b.x - Math.max(x, Math.min(b.x, x + w)),
      dy = b.y - Math.max(y, Math.min(b.y, y + h)),
      d = Math.hypot(dx, dy);
    if (d < R && d > 0) bump(dx / d, dy / d, R - d);
  }
  for (const [x, y, r] of c.posts || []) {
    const d = Math.hypot(b.x - x, b.y - y);
    if (d < R + r) bump((b.x - x) / d, (b.y - y) / d, R + r - d, 1.05);
  }
  const v = Math.hypot(b.vx, b.vy);
  if (Math.hypot(b.x - c.hole[0], b.y - c.hole[1]) < HOLE && v < CATCH) return 'in';
  if (inside(c.water, b.x, b.y)) return 'wet';
  const hill = inside(c.slope, b.x, b.y),
    drag = DRAG * (inside(c.sand, b.x, b.y) ? 3.4 : 1) * DT;
  if (v <= drag) {
    b.vx = b.vy = 0;
    return 'rest';
  }
  b.vx -= (b.vx / v) * drag - (hill ? hill[4] * DT : 0);
  b.vy -= (b.vy / v) * drag - (hill ? hill[5] * DT : 0);
  return 'roll';
}
// The whole way of one shot: angle in radians, power from 0 to 1.
export function shoot(c: Course, [x, y]: XY, angle: number, power: number): { end: string; at: XY } {
  const b = { x, y, vx: Math.cos(angle) * power * FAST, vy: Math.sin(angle) * power * FAST };
  for (let k = 0; k < 4000; k++) {
    const s = step(c, b);
    if (s !== 'roll') return { end: s, at: s === 'wet' ? [x, y] : [b.x, b.y] };
  }
  return { end: 'rest', at: [b.x, b.y] };
}
