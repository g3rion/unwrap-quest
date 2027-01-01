import { rnd } from '../shared/dom.ts';
// Picture puzzles with exactly one solution.
export const runs = (a: number[]) => {
  const r: number[] = [];
  let n = 0;
  for (const v of [...a, 0]) {
    if (v) n++;
    else if (n) {
      r.push(n);
      n = 0;
    }
  }
  return r.length ? r : [0];
};
export const same = (a: number[], b: number[]) => a.join() === b.join();
const lines: Record<number, number[][]> = {},
  linesOf = (N: number) =>
    (lines[N] ||= Array.from({ length: 1 << N }, (_, m) => Array.from({ length: N }, (_, i) => (m >> i) & 1)));

// How many grids fit the numbers, counting no further than two.
export function solutions(rows: number[][], cols: number[][]) {
  const N = rows.length,
    fit = rows.map((r) => linesOf(N).filter((l) => same(runs(l), r)));
  let n = 0;
  const go = (y: number, g: number[][]) => {
    if (n > 1) return;
    if (y === N) {
      if (cols.every((c, x) => same(runs(g.map((r) => r[x])), c))) n++;
      return;
    }
    for (const l of fit[y]) go(y + 1, [...g, l]);
  };
  go(0, []);
  return n;
}
export function puzzle(N = 5) {
  for (;;) {
    const g = Array.from({ length: N }, () => Array.from({ length: N }, () => +(rnd(100) < 58)));
    const rows = g.map(runs),
      cols = g[0].map((_, x) => runs(g.map((r) => r[x])));
    if (
      ![...rows, ...cols].some((r) => r[0] === 0) &&
      rows.filter((r) => r[0] === N).length < 2 &&
      solutions(rows, cols) === 1
    )
      return { g, rows, cols };
  }
}
