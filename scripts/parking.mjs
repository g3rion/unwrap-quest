// Makes data/parking.txt: 6x6 car parks, solved by a full search. Each line is the board and the fewest moves to get car A out.
import { writeFileSync } from 'node:fs';
const N = 6;
export function solve(cars, max = 40) {
  // cars: {x, y, len, dir} dir 0 across, 1 down. Only the offset along its lane changes.
  const start = cars.map((c) => (c.dir ? c.y : c.x)),
    key = (s) => s.join('');
  let layer = [start];
  const seen = new Set([key(start)]);
  for (let d = 0; d <= max && layer.length; d++) {
    const next = [];
    for (const s of layer) {
      if (s[0] === N - cars[0].len) return d;
      const g = Array(N * N).fill(-1);
      cars.forEach((c, i) => {
        for (let k = 0; k < c.len; k++) g[c.dir ? (s[i] + k) * N + c.x : c.y * N + s[i] + k] = i;
      });
      cars.forEach((c, i) => {
        const at = (p) => g[c.dir ? p * N + c.x : c.y * N + p];
        for (const way of [-1, 1])
          for (let p = s[i] + way; p >= 0 && p + c.len <= N && at(way < 0 ? p : p + c.len - 1) === -1; p += way) {
            const t = [...s];
            t[i] = p;
            const k = key(t);
            if (!seen.has(k)) {
              seen.add(k);
              next.push(t);
            }
          }
      });
    }
    if (seen.size > 30000) return -1;
    layer = next;
  }
  return -1;
}
const rnd = (n) => Math.floor(Math.random() * n),
  want = [
    [4, 6, 40],
    [7, 10, 50],
    [11, 18, 40],
  ],
  got = want.map(() => new Set());
const end = Date.now() + 45000;
while (Date.now() < end && got.some((g, i) => g.size < want[i][2])) {
  const g = Array(N * N).fill('.'),
    cars = [{ x: rnd(3), y: 2, len: 2, dir: 0 }];
  const cells = (c) => Array.from({ length: c.len }, (_, k) => (c.dir ? (c.y + k) * N + c.x : c.y * N + c.x + k));
  cells(cars[0]).forEach((i) => (g[i] = 'A'));
  for (let t = 0; t < 60 && cars.length < 9 + rnd(4); t++) {
    const len = rnd(3) ? 2 : 3,
      dir = rnd(2),
      c = { len, dir, x: rnd(dir ? N : N - len + 1), y: rnd(dir ? N - len + 1 : N) };
    if (!dir && c.y === 2) continue;
    if (cells(c).some((i) => g[i] !== '.')) continue;
    cells(c).forEach((i) => (g[i] = String.fromCharCode(65 + cars.length)));
    cars.push(c);
  }
  const d = solve(cars);
  want.forEach(([lo, hi, n], i) => d >= lo && d <= hi && got[i].size < n && got[i].add(g.join('') + ' ' + d));
}
console.log(got.map((g) => g.size));
if (process.argv[2]) writeFileSync(process.argv[2], got.flatMap((g) => [...g]).join('\n') + '\n');
