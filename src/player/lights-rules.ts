// A board of n × n lights. A press turns the light and its neighbours over.
export const around = (i: number, n: number) => {
  const x = i % n;
  return [i, x ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n].filter((k) => k >= 0 && k < n * n);
};
export const press = (on: boolean[], i: number, n: number) => {
  const out = [...on];
  for (const k of around(i, n)) out[k] = !out[k];
  return out;
};
// The fewest presses that put every light out, or null. Once the first row of presses is chosen, each row below has to
// put out what is left above it, so there are only 2^n ways to look at.
export function solve(on: boolean[], n: number) {
  let best: number[] | null = null;
  for (let first = 0; first < 1 << n; first++) {
    let b = on;
    const way: number[] = [];
    for (let i = 0; i < n * n; i++)
      if (i < n ? first & (1 << i) : b[i - n]) {
        b = press(b, i, n);
        way.push(i);
      }
    if (!b.some(Boolean) && (!best || way.length < best.length)) best = way;
  }
  return best;
}
