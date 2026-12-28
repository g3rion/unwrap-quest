// A golfer who tries many shots in the head and takes the one that ends nearest to the hole, around the walls.
import { shoot, W, H, R } from '../src/player/golf-rules.js';
const S = 4;
function map(c) {
  const free = (x, y) =>
      x > 0 &&
      y > 0 &&
      x < W &&
      y < H &&
      ![...(c.walls || []), ...(c.water || [])].some(
        ([a, b, w, h]) => x > a - R && y > b - R && x < a + w + R && y < b + h + R,
      ),
    id = (x, y) => Math.floor(y / S) * 100 + Math.floor(x / S),
    far = new Map([[id(...c.hole), 0]]),
    q = [c.hole];
  while (q.length) {
    const [x, y] = q.shift(),
      d = far.get(id(x, y));
    for (const [dx, dy] of [
      [S, 0],
      [-S, 0],
      [0, S],
      [0, -S],
    ]) {
      const [a, b] = [x + dx, y + dy];
      if (free(a, b) && !far.has(id(a, b))) (far.set(id(a, b), d + S), q.push([a, b]));
    }
  }
  return ([x, y]) => (far.get(id(x, y)) ?? 999) * 0.7 + Math.hypot(x - c.hole[0], y - c.hole[1]) * 0.3;
}
export function golfer(c) {
  const far = map(c);
  return (from) => {
    let best = [1e9];
    for (let a = 0; a < 360; a += 2)
      for (let p = 1; p <= 12; p++) {
        const angle = (a * Math.PI) / 180,
          r = shoot(c, from, angle, p / 12),
          d = r.end === 'in' ? -1 : r.end === 'wet' ? 1e8 : far(r.at);
        if (d < best[0]) best = [d, angle, p / 12, r];
      }
    return { angle: best[1], power: best[2], ...best[3] };
  };
}
