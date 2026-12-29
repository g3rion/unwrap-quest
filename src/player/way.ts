import type { XY } from '../shared/types.ts';
// Where things lie on the map. The way winds from one side to the other and down, with `n` places in a row, and runs
// through every place. Gives the places as [x, y], the way as many short steps, and how far along it each place lies.
export function winding(count: number, n: number, wide: number, high: number, side: number) {
  const gap = (wide - side * 2) / Math.max(1, n - 1),
    at = Array.from({ length: count }, (_, i): XY => {
      const row = Math.floor(i / n),
        col = row % 2 ? n - 1 - (i % n) : i % n;
      return [side + col * gap, row * high + high * 0.42 + Math.sin(i * 1.7 + row) * high * 0.07];
    }),
    // It comes in from the edge and swings out a little where it turns.
    knots: XY[] = [[2, at[0][1] + 6]],
    mine: number[] = [];
  at.forEach((p, i) => {
    mine.push(knots.length);
    knots.push(p);
    if (i % n === n - 1 && i < count - 1) {
      const right = Math.floor(i / n) % 2 === 0;
      knots.push([right ? wide - side * 0.32 : side * 0.32, (p[1] + at[i + 1][1]) / 2]);
    }
  });
  const steps = [knots[0]],
    far = [0],
    until = [0];
  for (let i = 0; i < knots.length - 1; i++) {
    const [a, b, c, d] = [knots[i - 1] || knots[i], knots[i], knots[i + 1], knots[i + 2] || knots[i + 1]];
    for (let k = 1; k <= 12; k++) {
      const t = k / 12,
        q = [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3),
        ),
        last = steps.at(-1)!;
      far.push(far.at(-1)! + Math.hypot(q[0] - last[0], q[1] - last[1]));
      steps.push(q as XY);
    }
    until.push(far.at(-1)!);
  }
  return { at, steps, far, until: mine.map((i) => until[i]), gap };
}
// The point this far along the way
export function along({ steps, far }: { steps: XY[]; far: number[] }, l: number): XY {
  const i = Math.max(
      1,
      far.findIndex((x) => x >= l),
    ),
    end = l >= far.at(-1)! ? far.length - 1 : i,
    t = l >= far.at(-1)! ? 1 : (l - far[end - 1]) / (far[end] - far[end - 1] || 1);
  return [0, 1].map((j) => steps[end - 1][j] + (steps[end][j] - steps[end - 1][j]) * t) as XY;
}
// Games in a row with the rewards among them: each one stands as far along as the points it needs. Gives indexes: a game
// is its number, a reward is ~number.
export function stops(games: number, needs: number[]) {
  const most = Math.max(...needs, 1),
    order = needs.map((n, i) => [n, i]).sort((a, b) => a[0] - b[0]),
    out: number[] = [];
  let g = 0;
  for (const [n, i] of order) {
    const until = i === order.at(-1)![1] ? games : Math.round((n / most) * games);
    while (g < until) out.push(g++);
    out.push(~i);
  }
  return out;
}
// How far along the way somebody with these points is. `marks` are [points, distance] of the rewards in order.
export function reached(marks: XY[], pts: number) {
  let [p, l] = [0, 0];
  for (const [q, m] of marks) {
    if (pts < q) return l + ((m - l) * (pts - p)) / (q - p);
    [p, l] = [q, m];
  }
  return l;
}
