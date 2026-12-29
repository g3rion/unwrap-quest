import type { XY } from '../shared/types.ts';
// The glass wall in front of a gift that isn't open yet: when it cracks, and into which pieces. No page needed here.
export const MIN = 60,
  HOUR = 3600,
  DAY = 86400;
// Seconds left, how much of the glass has gone by then, and the line under the clock until then.
export const STAGES: [number, number, string][] = [
  [14 * DAY, 0, 'Something is asleep behind this glass.'],
  [7 * DAY, 0.05, 'Did you hear that? The first cracks.'],
  [3 * DAY, 0.12, 'The first pieces have come off.'],
  [DAY, 0.24, 'There is light coming through.'],
  [12 * HOUR, 0.35, 'It’s moving in there.'],
  [6 * HOUR, 0.46, 'A third of the glass is already gone.'],
  [3 * HOUR, 0.58, 'It wants to get out.'],
  [10 * MIN, 0.8, 'Not long now.'],
  [MIN, 0.92, 'Stay close, it’s almost time.'],
  [0, 1, 'Hold on tight!'],
];
// Between two stages the glass goes on falling, evenly on a scale where every halving of the time counts the same.
export function gone(s: number) {
  if (s >= STAGES[0][0]) return 0;
  const i = STAGES.findIndex(([t]) => s >= t),
    [a, x] = STAGES[i - 1],
    [b, y] = STAGES[i],
    log = (t: number) => Math.log(t + 5);
  return x + ((y - x) * (log(a) - log(s))) / (log(a) - log(b));
}
export const line = (s: number) => (STAGES.find(([t]) => s >= t) || STAGES[0])[2];

// The same gift always breaks in the same way, so a visit tomorrow goes on from today's picture.
const dice = (seed: string) => {
  let a = [...seed].reduce((x, c) => (Math.imul(x, 31) + c.charCodeAt(0)) | 0, 7);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export type Splinter = { p: XY[]; x: number; y: number; shade: number; luck: number; at?: number };
export const CX = 50,
  CY = 36;
// Rings of splinters around the point where the glass was hit, in percent of the screen.
export function splinters(seed: string) {
  const r = dice(seed),
    rings = [0, 8, 17, 28, 41, 58, 80, 130],
    n = 13,
    at = rings.map((q, i) =>
      Array.from({ length: n }, (_, k): XY => {
        const a = ((k + (i % 2) / 2 + (r() - 0.5) * 0.55) / n) * Math.PI * 2,
          d = q * (1 + (r() - 0.5) * 0.3);
        return [CX + Math.cos(a) * d, CY + Math.sin(a) * d];
      }),
    ),
    out: XY[][] = [];
  for (let i = 0; i < rings.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const m = (k + 1) % n,
        near = r() < 0.5;
      // Every field between two rings breaks along one of its diagonals.
      const [a, b, c, d] = [at[i][k], at[i][m], at[i + 1][m], at[i + 1][k]];
      if (i) out.push(near ? [a, b, c] : [a, b, d]);
      out.push(near ? [a, c, d] : [b, c, d]);
    }
  const all: Splinter[] = out.map((p) => ({
    p,
    x: p.reduce((s, q) => s + q[0], 0) / 3,
    y: p.reduce((s, q) => s + q[1], 0) / 3,
    shade: r(),
    luck: r(),
  }));
  // Mostly by chance, a bit sooner near the middle. `at` is the share of the glass that has gone when this one goes.
  [...all]
    .sort((a, b) => a.luck + Math.hypot(a.x - CX, a.y - CY) / 160 - (b.luck + Math.hypot(b.x - CX, b.y - CY) / 160))
    .forEach((s, i) => (s.at = (i + 1) / all.length));
  return all;
}
