import { rnd } from '../shared/dom.ts';
// Tiles 1 to n² - 1 in a square, 0 is the gap.
export const near = (g: number[], n: number) => {
  const i = g.indexOf(0),
    x = i % n;
  return [x ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n].filter((k) => k >= 0 && k < n * n);
};
export const move = (g: number[], i: number) => {
  const out = [...g];
  out[g.indexOf(0)] = g[i];
  out[i] = 0;
  return out;
};
// What was moved, without steps there and back again. Played backwards, it's always a way to the end.
export const track = (trail: number[], tile: number) => (trail.at(-1) === tile ? trail.slice(0, -1) : [...trail, tile]);
export const mixed = (n: number, steps: number) => {
  const home = [...Array.from({ length: n * n - 1 }, (_, i) => i + 1), 0];
  for (;;) {
    let g = home,
      trail: number[] = [];
    while (trail.length < steps) {
      const all = near(g, n).filter((i) => g[i] !== trail.at(-1)),
        i = all[rnd(all.length)];
      trail = track(trail, g[i]);
      g = move(g, i);
    }
    if (g.filter((x, i) => x && x === home[i]).length <= n) return { g, trail, home };
  }
};
