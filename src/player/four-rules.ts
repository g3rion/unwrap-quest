import type { XY } from '../shared/types.ts';
import { rnd, shuffle } from '../shared/dom.ts';
export type Board = number[][];
// Four in a row: seven columns, six rows. The board is a list of columns, each with its discs from the bottom up.
export const W = 7,
  H = 6;
export const empty = (): Board => Array.from({ length: W }, () => []);
export const open = (b: Board) => b.map((c, i) => i).filter((i) => b[i].length < H);
export const drop = (b: Board, i: number, who: number) => b.map((c, k) => (k === i ? [...c, who] : c));
// The four squares in a row that win, or null. Only through the last disc in column x.
export function line(b: Board, x: number) {
  const y = b[x].length - 1,
    who = b[x][y];
  for (const [a, c] of [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ]) {
    const row: XY[] = [[x, y]];
    for (const s of [1, -1])
      for (let k = 1; b[x + a * k * s]?.[y + c * k * s] === who; k++) row.push([x + a * k * s, y + c * k * s]);
    if (row.length > 3) return row;
  }
  return null;
}
// All the fours there are, to count which ones are still open for each side
const FOURS: number[][][] = [];
for (let x = 0; x < W; x++)
  for (let y = 0; y < H; y++)
    for (const [a, c] of [
      [1, 0],
      [0, 1],
      [1, 1],
      [1, -1],
    ])
      if (x + 3 * a < W && y + 3 * c < H && y + 3 * c >= 0) FOURS.push([0, 1, 2, 3].map((k) => [x + a * k, y + c * k]));
const worth = (b: Board, me: number) => {
  let s = 0;
  for (const f of FOURS) {
    let mine = 0,
      theirs = 0;
    for (const [x, y] of f) {
      const d = b[x][y];
      if (d === me) mine++;
      else if (d !== undefined) theirs++;
    }
    if (!theirs) s += [0, 1, 6, 30, 0][mine];
    else if (!mine) s -= [0, 1, 6, 30, 0][theirs];
  }
  return s;
};
const ORDER = [3, 2, 4, 1, 5, 0, 6];
function look(b: Board, me: number, depth: number, low: number, high: number): number {
  const all = ORDER.filter((i) => b[i].length < H);
  if (!all.length) return 0;
  if (!depth) return worth(b, me);
  for (const i of all) {
    const n = drop(b, i, me);
    if (line(n, i)) return 1e5 + depth;
  }
  for (const i of all) {
    const s = -look(drop(b, i, me), 1 - me, depth - 1, -high, -low);
    if (s > low) low = s;
    if (low >= high) break;
  }
  return low;
}
// The best column for `me`, looking `depth` moves ahead. Equal ones take turns.
export function best(b: Board, me: number, depth: number) {
  let top = -Infinity,
    pick = -1;
  for (const i of shuffle(open(b)).sort((a, c) => Math.abs(a - 3) - Math.abs(c - 3))) {
    const n = drop(b, i, me),
      s = line(n, i) ? 1e6 : -look(n, 1 - me, depth - 1, -Infinity, -top);
    if (s > top) ((top = s), (pick = i));
  }
  return pick;
}
// How the other side plays: now and then it doesn't think ahead, but it always sees a four.
export function answer(b: Board, me: number, { depth, slip }: { depth: number; slip: number }) {
  for (const who of [me, 1 - me]) for (const i of open(b)) if (line(drop(b, i, who), i)) return i;
  const all = open(b);
  return rnd(100) < slip ? all[rnd(all.length)] : best(b, me, depth);
}
