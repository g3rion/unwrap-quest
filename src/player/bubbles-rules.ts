import type { XY } from '../shared/types.ts';
import { rnd } from '../shared/dom.ts';
// A place is [row, column] here.
export type Field = (number | null)[][];
// Rows of bubbles, every other row moved by half a bubble. A bubble is 1 wide, a row TALL high. The board is a list of
// rows with a colour or null in each place, and odd rows have one place fewer.
export const W = 9,
  TALL = 0.87,
  ROWS = 12;
export const long = (r: number) => W - (r % 2);
export const place = (r: number, c: number): XY => [c + 0.5 + (r % 2) / 2, r * TALL + 0.5];
export const GUN: XY = [W / 2, ROWS * TALL + 0.9];
export const fill = (rows: number, colours: number) =>
  (Array.from({ length: ROWS }, (_, r) => Array.from({ length: long(r) }, () => (r < rows ? 0 : null))) as Field).map(
    (row, r, all) =>
      row.map((x, c) => {
        if (x === null) return null;
        // Half of them take the colour of the one before, so that there are groups to hit.
        const before = c ? row[c - 1] : null;
        return (row[c] = before !== null && rnd(2) ? before : rnd(colours));
      }),
  );
export const beside = (r: number, c: number): XY[] => {
  const s = r % 2 ? 0 : -1;
  return (
    [
      [r, c - 1],
      [r, c + 1],
      [r - 1, c + s],
      [r - 1, c + s + 1],
      [r + 1, c + s],
      [r + 1, c + s + 1],
    ] as XY[]
  ).filter(([y, x]) => y >= 0 && y < ROWS && x >= 0 && x < long(y));
};
// Where a bubble shot at `angle` (0 is straight up) ends: the path with its bounces, and the place it takes.
export function fly(b: Field, angle: number) {
  let [x, y] = GUN,
    dx = Math.sin(angle) * 0.05;
  const dy = -Math.cos(angle) * 0.05,
    path: XY[] = [[x, y]];
  for (let k = 0; k < 4000; k++) {
    x += dx;
    y += dy;
    if (x < 0.5 || x > W - 0.5) {
      x = Math.max(0.5, Math.min(W - 0.5, x));
      dx = -dx;
      path.push([x, y]);
    }
    let hit = y <= 0.5;
    for (let r = Math.max(0, Math.floor(y / TALL) - 2); !hit && r < Math.min(ROWS, y / TALL + 1); r++)
      for (let c = 0; !hit && c < long(r); c++)
        if (b[r][c] !== null) {
          const [a, d] = place(r, c);
          hit = Math.hypot(a - x, d - y) < 0.86;
        }
    if (!hit) continue;
    path.push([x, y]);
    let to: XY | null = null,
      near = 9;
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < long(r); c++) {
        if (b[r][c] !== null) continue;
        const [a, d] = place(r, c),
          far = Math.hypot(a - x, d - y);
        if (far < near) ((near = far), (to = [r, c]));
      }
    return { path, to };
  }
  return { path, to: null };
}
const group = (b: Field, from: XY[], ok: (colour: number) => boolean): XY[] => {
  const seen = new Set(from.map(String)),
    q = [...from];
  while (q.length)
    for (const n of beside(...q.pop()!))
      if (!seen.has(String(n)) && b[n[0]][n[1]] !== null && ok(b[n[0]][n[1]]!)) {
        seen.add(String(n));
        q.push(n);
      }
  return [...seen].map((s) => s.split(',').map(Number) as XY);
};
// Puts a bubble there. Three or more of a colour burst, and what hangs on nothing any more falls down.
export function put(b: Field, [r, c]: XY, colour: number) {
  const now = b.map((row) => [...row]);
  now[r][c] = colour;
  const burst = group(now, [[r, c]], (x) => x === colour);
  if (burst.length < 3) return { b: now, burst: [], fall: [] };
  for (const [y, x] of burst) now[y][x] = null;
  const held = new Set(
      group(
        now,
        now[0].map((x, i) => [0, i] as XY).filter(([, i]) => now[0][i] !== null),
        () => true,
      ).map(String),
    ),
    fall: XY[] = [];
  now.forEach((row, y) =>
    row.forEach((x, i) => {
      if (x !== null && !held.has(y + ',' + i)) fall.push([y, i]);
    }),
  );
  for (const [y, x] of fall) now[y][x] = null;
  return { b: now, burst, fall };
}
// The colours of the field that would burst something, wherever they are shot
export function useful(b: Field) {
  const out = new Set<number>(),
    all = colours(b);
  for (let a = -1.3; a <= 1.3; a += 0.06) {
    const { to } = fly(b, a);
    if (to) for (const x of all) if (!out.has(x) && put(b, to, x).burst.length) out.add(x);
  }
  return [...out];
}
export const count = (b: Field) => b.flat().filter((x) => x !== null).length;
export const colours = (b: Field) => [...new Set(b.flat().filter((x) => x !== null))] as number[];
