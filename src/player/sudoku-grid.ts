import { shuffle, rnd } from '../shared/dom.ts';
// 6x6 sudoku with boxes three wide and two high. solve() counts solutions, no further than two.
export const near = Array.from({ length: 36 }, (_, i) => {
  const x = i % 6,
    y = (i / 6) | 0;
  return [...Array(36).keys()].filter((k) => {
    const a = k % 6,
      b = (k / 6) | 0;
    return k !== i && (a === x || b === y || (((a / 3) | 0) === ((x / 3) | 0) && b >> 1 === y >> 1));
  });
});
export function solve(g: number[], fill?: boolean) {
  let best = -1,
    can: number[] | null = null;
  for (let i = 0; i < 36; i++)
    if (!g[i]) {
      const c = [1, 2, 3, 4, 5, 6].filter((v) => near[i].every((k) => g[k] !== v));
      if (!can || c.length < can.length) ((best = i), (can = c));
    }
  if (!can) return 1;
  let n = 0;
  for (const v of fill ? shuffle(can) : can) {
    g[best] = v;
    n += solve(g, fill);
    if (fill && n) return 1;
    g[best] = 0;
    if (n > 1) return n;
  }
  return n;
}
export function make(givens: number) {
  const full: number[] = Array(36).fill(0);
  full[rnd(36)] = 1 + rnd(6);
  solve(full, true);
  const g = [...full];
  let left = 36;
  for (const i of shuffle([...g.keys()])) {
    if (left <= givens) break;
    const v = g[i];
    g[i] = 0;
    if (solve([...g]) === 1) left--;
    else g[i] = v;
  }
  return { g, full };
}
