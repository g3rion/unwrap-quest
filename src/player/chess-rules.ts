export type Board = string[];
// Just enough chess for the puzzles: where a piece may go, and whether it is mate. No castling and no en passant.
// A board is 64 letters from a8 to h1. Capitals are White, '.' is empty.
export const board = (fen: string) => [
  ...fen.replace(/\d/g, (n) => '.'.repeat(n as unknown as number)).replaceAll('/', ''),
];
export const square = (name: string) => (8 - (name[1] as unknown as number)) * 8 + name.charCodeAt(0) - 97;
export const white = (p: string) => p !== '.' && p < 'a';
const LINES = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ],
  SLANTS = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ],
  JUMPS = [
    [1, 2],
    [2, 1],
    [-1, 2],
    [-2, 1],
    [1, -2],
    [2, -1],
    [-1, -2],
    [-2, -1],
  ];
// Where the piece on i can go, before asking whether its own king is safe.
function reach(b: Board, i: number) {
  const me = white(b[i]),
    kind = b[i].toLowerCase(),
    x = i % 8,
    y = i >> 3,
    out: number[] = [];
  const on = (a: number, c: number) => a >= 0 && a < 8 && c >= 0 && c < 8;
  if (kind === 'p') {
    const d = me ? -1 : 1;
    if (on(x, y + d) && b[i + 8 * d] === '.') {
      out.push(i + 8 * d);
      if (y === (me ? 6 : 1) && b[i + 16 * d] === '.') out.push(i + 16 * d);
    }
    for (const a of [x - 1, x + 1])
      if (on(a, y + d)) {
        const t = (y + d) * 8 + a;
        if (b[t] !== '.' && white(b[t]) !== me) out.push(t);
      }
    return out;
  }
  const ways = (
    { n: JUMPS, b: SLANTS, r: LINES, q: [...LINES, ...SLANTS], k: [...LINES, ...SLANTS] } as Record<string, number[][]>
  )[kind];
  for (const [dx, dy] of ways)
    for (let a = x + dx, c = y + dy; on(a, c); a += dx, c += dy) {
      const t = c * 8 + a;
      if (b[t] === '.' || white(b[t]) !== me) out.push(t);
      if (b[t] !== '.' || kind === 'n' || kind === 'k') break;
    }
  return out;
}
export const after = (b: Board, from: number, to: number) => {
  const n = [...b];
  n[to] = n[from];
  n[from] = '.';
  if (n[to] === 'P' && to < 8) n[to] = 'Q';
  if (n[to] === 'p' && to > 55) n[to] = 'q';
  return n;
};
const mine = (b: Board, side: boolean) => b.map((_, i) => i).filter((i) => b[i] !== '.' && white(b[i]) === side);
export const check = (b: Board, side: boolean) => {
  const king = b.indexOf(side ? 'K' : 'k');
  return mine(b, !side).some((i) => reach(b, i).includes(king));
};
export const moves = (b: Board, i: number) => reach(b, i).filter((t) => !check(after(b, i, t), white(b[i])));
export const mate = (b: Board, side: boolean) => check(b, side) && !mine(b, side).some((i) => moves(b, i).length);
