import type { XY } from '../shared/types.ts';
// null is an empty square, a number the shape that lies there
export type Pit = (number | null)[][];
export type Piece = { kind: number; turn: number; x: number; y: number };
// Falling blocks: a pit W wide and H high, and the seven shapes of four squares.
export const W = 9,
  H = 16;
const P = ['1111', '11/11', '010/111', '011/110', '110/011', '100/111', '001/111'].map((s) =>
  s.split('/').map((r) => [...r].map(Number)),
);
const turned = (m: number[][]) => m[0].map((_, x) => m.map((r) => r[x]).reverse());
// Every shape in its four positions, as squares [x, y] from the upper left corner
export const SHAPES = P.map((m) => {
  const out: { w: number; h: number; at: XY[] }[] = [];
  for (let k = 0, t = m; k < 4; k++, t = turned(t))
    out.push({ w: t[0].length, h: t.length, at: t.flatMap((r, y) => r.flatMap((v, x) => (v ? [[x, y] as XY] : []))) });
  return out;
});
export const pit = (): Pit => Array.from({ length: H }, () => Array(W).fill(null));
export const squares = ({ kind, turn, x, y }: Piece) => SHAPES[kind][turn].at.map(([a, b]) => [x + a, y + b]);
export const fits = (g: Pit, p: Piece) =>
  squares(p).every(([x, y]) => x >= 0 && x < W && y < H && (y < 0 || g[y][x] === null));
// Turns it, and moves it a little to the side when a wall is in the way.
export const spin = (g: Pit, p: Piece) => {
  const turn = (p.turn + 1) % 4,
    a = SHAPES[p.kind][p.turn],
    b = SHAPES[p.kind][turn],
    x = p.x + Math.floor((a.w - b.w) / 2),
    y = p.y + a.h - b.h;
  for (const by of [0, -1, 1, -2, 2]) if (fits(g, { ...p, turn, x: x + by, y })) return { ...p, turn, x: x + by, y };
  return p;
};
export const down = (g: Pit, p: Piece) => {
  while (fits(g, { ...p, y: p.y + 1 })) p = { ...p, y: p.y + 1 };
  return p;
};
// Leaves the shape where it is. Full rows go away.
export function lay(g: Pit, p: Piece) {
  const n = g.map((r) => [...r]);
  for (const [x, y] of squares(p)) if (y >= 0) n[y][x] = p.kind;
  const full = n.flatMap((r, y) => (r.every((v) => v !== null) ? [y] : [])),
    rest = n.filter((_, y) => !full.includes(y));
  return { full, g: [...full.map(() => Array(W).fill(null)), ...rest] as Pit, out: squares(p).some(([, y]) => y < 0) };
}
