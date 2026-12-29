export type Pegs = number[][];
// Three pegs with discs, the largest one lowest. `pegs` is a list of pegs, each with its discs from the bottom up.
export const start = (n: number): Pegs => [Array.from({ length: n }, (_, i) => n - i), [], []];
export const can = (pegs: Pegs, a: number, b: number) =>
  a !== b && pegs[a].length > 0 && !(pegs[b].at(-1)! < pegs[a].at(-1)!);
export const move = (pegs: Pegs, a: number, b: number): Pegs =>
  pegs.map((p, i) => (i === a ? p.slice(0, -1) : i === b ? [...p, pegs[a].at(-1)!] : p));
// The next step on the shortest way to have everything on the last peg, from any position
export function next(pegs: Pegs) {
  const n = pegs.flat().length,
    on = (d: number) => pegs.findIndex((p) => p.includes(d));
  let to = 2,
    step: [number, number] | null = null;
  for (let d = n; d; d--) {
    const at = on(d);
    if (at === to) continue;
    step = [at, to];
    to = 3 - at - to;
  }
  return step;
}
export function left(pegs: Pegs) {
  let k = 0;
  for (let p = pegs, s: [number, number] | null; (s = next(p)); k++) p = move(p, ...s);
  return k;
}
