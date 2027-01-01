import type { XY } from '../shared/types.ts';
// Figures that can be drawn without lifting the finger. `at` are the corners on a field of 100 × 100, and `lines` join
// them. A line never passes over a corner that isn't its own.
export type Shape = { at: XY[]; lines: XY[] };
const loop = (...a: number[]) => a.map((x, i): XY => [x, a[(i + 1) % a.length]]);
export const SHAPES: Shape[] = [
  // A house
  {
    at: [
      [20, 90],
      [80, 90],
      [80, 42],
      [20, 42],
      [50, 10],
    ],
    lines: [...loop(0, 1, 2, 3), [3, 4], [4, 2], [0, 2], [1, 3]],
  },
  // A star with five points
  {
    at: [
      [50, 8],
      [90, 38],
      [75, 88],
      [25, 88],
      [10, 38],
    ],
    lines: loop(0, 2, 4, 1, 3),
  },
  // A fish
  {
    at: [
      [8, 50],
      [42, 20],
      [68, 50],
      [42, 80],
      [92, 24],
      [92, 76],
    ],
    lines: [...loop(0, 1, 2, 3), ...loop(2, 4, 5)],
  },
  // A boat
  {
    at: [
      [10, 66],
      [28, 90],
      [72, 90],
      [90, 66],
      [50, 66],
      [50, 10],
      [82, 54],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [4, 5],
      [5, 6],
      [6, 4],
    ],
  },
  // An envelope
  {
    at: [
      [10, 24],
      [90, 24],
      [90, 80],
      [10, 80],
      [50, 54],
    ],
    lines: [...loop(0, 1, 2, 3), [0, 4], [4, 1]],
  },
  // A gem
  {
    at: [
      [26, 14],
      [74, 14],
      [94, 40],
      [50, 92],
      [6, 40],
      [36, 40],
      [64, 40],
    ],
    lines: [...loop(0, 1, 2, 3, 4), [4, 5], [5, 3], [3, 6], [6, 2]],
  },
  // A butterfly
  {
    at: [
      [50, 50],
      [12, 16],
      [12, 60],
      [88, 16],
      [88, 60],
      [28, 90],
      [72, 90],
    ],
    lines: [...loop(0, 1, 2), ...loop(0, 3, 4), ...loop(0, 5, 6)],
  },
  // A kite with a tail
  {
    at: [
      [50, 6],
      [78, 36],
      [50, 72],
      [22, 36],
      [50, 38],
      [50, 94],
    ],
    lines: [...loop(0, 1, 2, 3), [0, 4], [4, 2], [2, 5]],
  },
  // A present
  {
    at: [
      [14, 40],
      [50, 40],
      [86, 40],
      [86, 90],
      [50, 90],
      [14, 90],
      [30, 12],
      [70, 12],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
      [1, 4],
      [1, 6],
      [6, 7],
      [7, 1],
    ],
  },
  // A cat
  {
    at: [
      [18, 12],
      [36, 34],
      [64, 34],
      [82, 12],
      [86, 66],
      [50, 92],
      [14, 66],
      [50, 60],
    ],
    lines: [...loop(0, 1, 2, 3, 4, 5, 6), [1, 7], [7, 2]],
  },
  // A tree
  {
    at: [
      [50, 6],
      [76, 36],
      [24, 36],
      [86, 68],
      [14, 68],
      [50, 68],
      [50, 94],
    ],
    lines: [...loop(0, 1, 2), [2, 5], [5, 1], [2, 4], [4, 5], [5, 3], [3, 1], [5, 6]],
  },
  // Two squares, one on its corner in the other
  {
    at: [
      [12, 12],
      [88, 12],
      [88, 88],
      [12, 88],
      [50, 12],
      [88, 50],
      [50, 88],
      [12, 50],
    ],
    lines: [[0, 4], [4, 1], [1, 5], [5, 2], [2, 6], [6, 3], [3, 7], [7, 0], ...loop(4, 5, 6, 7)],
  },
];
const same = (a: XY, b: XY) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
export const free = (lines: XY[], used: number[], a: number, b: number) =>
  lines.findIndex((l, i) => !used.includes(i) && same(l, [a, b]));
// A way to draw all that is left, as the corners to visit, or null when the drawing is stuck. `at` is where the pen
// stands, or -1 before the start.
export function finish(shape: Shape, used: number[], at: number) {
  const go = (i: number, u: number[]): number[] | null => {
    if (u.length === shape.lines.length) return [i];
    for (const [k, l] of shape.lines.entries()) {
      if (u.includes(k) || !l.includes(i)) continue;
      const rest = go(l[0] === i ? l[1] : l[0], [...u, k]);
      if (rest) return [i, ...rest];
    }
    return null;
  };
  if (at >= 0) return go(at, used);
  for (let i = 0; i < shape.at.length; i++) {
    const way = go(i, used);
    if (way) return way;
  }
  return null;
}
