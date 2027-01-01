import { rnd, shuffle } from '../shared/dom.ts';
// Halls in a dark house. The board has walls as squares of their own, so `size` is odd. A few walls are taken out, so that
// there is more than one way round.
export function maze(size: number) {
  const open: boolean[] = Array(size * size).fill(false),
    at = (x: number, y: number) => y * size + x,
    todo = [[1, 1]];
  open[at(1, 1)] = true;
  while (todo.length) {
    const [x, y] = todo.at(-1)!,
      way = shuffle([
        [2, 0],
        [-2, 0],
        [0, 2],
        [0, -2],
      ]).find(([a, b]) => x + a > 0 && y + b > 0 && x + a < size - 1 && y + b < size - 1 && !open[at(x + a, y + b)]);
    if (!way) {
      todo.pop();
      continue;
    }
    open[at(x + way[0] / 2, y + way[1] / 2)] = open[at(x + way[0], y + way[1])] = true;
    todo.push([x + way[0], y + way[1]]);
  }
  for (let k = 0; k < size / 3; k++) {
    const x = 1 + rnd(size - 2),
      y = 1 + rnd(size - 2);
    if ((x + y) % 2) open[at(x, y)] = true;
  }
  const far = steps(open, size, at(1, 1)),
    end = far.indexOf(Math.max(...far));
  return { open, size, start: at(1, 1), end, best: far[end] };
}
// How many steps away every square is, -1 for walls
export function steps(open: boolean[], size: number, from: number) {
  const d: number[] = Array(open.length).fill(-1),
    q = [from];
  d[from] = 0;
  while (q.length) {
    const i = q.shift()!;
    for (const k of [i - 1, i + 1, i - size, i + size])
      if (open[k] && d[k] < 0) {
        d[k] = d[i] + 1;
        q.push(k);
      }
  }
  return d;
}
