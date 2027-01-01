import { rnd } from '../shared/dom.ts';
// Ships on a sea of n × n. They never touch, not even at a corner.
export const ring = (i: number, n: number) => {
  const x = i % n,
    y = (i / n) | 0,
    out: number[] = [];
  for (let a = -1; a < 2; a++)
    for (let b = -1; b < 2; b++)
      if ((a || b) && x + a >= 0 && y + b >= 0 && x + a < n && y + b < n) out.push((y + b) * n + x + a);
  return out;
};
export function fleet(n: number, lengths: number[]) {
  for (;;) {
    const ships: number[][] = [],
      no = new Set<number>();
    for (const len of lengths)
      for (let k = 0; k < 60; k++) {
        const down = rnd(2),
          x = rnd(down ? n : n - len + 1),
          y = rnd(down ? n - len + 1 : n),
          s = Array.from({ length: len }, (_, j) => (y + (down ? j : 0)) * n + x + (down ? 0 : j));
        if (s.some((i) => no.has(i))) continue;
        ships.push(s);
        for (const i of s) for (const r of [i, ...ring(i, n)]) no.add(r);
        break;
      }
    if (ships.length === lengths.length) return ships;
  }
}
