// Lays words into a small crossword. Every word crosses another one, and no two lie side by side.
// Gives { w, h, words: [{ i, x, y, down, no }] } with `i` as the place in the list, or null without any words.
type Laid = { i: number; x: number; y: number; down: boolean; no?: number };
export type Crossing = { score: number; w: number; h: number; words: Laid[] };
export function crossing(list: string[], want: number, size: number, random = Math.random) {
  const mix = (a: number[]) =>
    a
      .map((x) => [random(), x])
      .sort((p, q) => p[0] - q[0])
      .map((x) => x[1]);
  let best: Crossing | null = null;
  for (let go = 0; go < 60; go++) {
    const grid = new Map<number, string>(),
      at = (x: number, y: number) => grid.get(y * 100 + x),
      put: Laid[] = [];
    let x0 = 50,
      x1 = 50,
      y0 = 50,
      y1 = 50;
    const place = (i: number, x: number, y: number, down: boolean) => {
      [...list[i]].forEach((c, k) => grid.set((y + (down ? k : 0)) * 100 + x + (down ? 0 : k), c));
      const n = list[i].length - 1;
      [x0, y0] = [Math.min(x0, x), Math.min(y0, y)];
      [x1, y1] = [Math.max(x1, x + (down ? 0 : n)), Math.max(y1, y + (down ? n : 0))];
      put.push({ i, x, y, down });
    };
    // How many letters it shares, or 0 if it can't lie there
    const fits = (w: string, x: number, y: number, down: boolean) => {
      const n = w.length - 1,
        [dx, dy] = down ? [0, 1] : [1, 0];
      if (Math.max(x1, x + dx * n) - Math.min(x0, x) >= size) return 0;
      if (Math.max(y1, y + dy * n) - Math.min(y0, y) >= size) return 0;
      if (at(x - dx, y - dy) || at(x + dx * (n + 1), y + dy * (n + 1))) return 0;
      let shared = 0;
      for (let k = 0; k <= n; k++) {
        const [a, b] = [x + dx * k, y + dy * k],
          there = at(a, b);
        if (there === w[k]) shared++;
        else if (there || at(a + dy, b + dx) || at(a - dy, b - dx)) return 0;
      }
      return shared;
    };
    const order = mix(list.map((_, i) => i));
    if (!order.length) return null;
    place(order[0], 50, 50, false);
    // Twice through the list, because a word may only fit after a later one.
    for (const i of [...order, ...order]) {
      if (put.length === want) break;
      if (put.some((p) => p.i === i || list[p.i] === list[i])) continue;
      let top = 0,
        where: [number, number, boolean] | undefined;
      for (const p of put)
        [...list[p.i]].forEach((c, k) =>
          [...list[i]].forEach((d, m) => {
            if (c !== d) return;
            const down = !p.down,
              x = p.x + (p.down ? 0 : k) - (down ? 0 : m),
              y = p.y + (p.down ? k : 0) - (down ? m : 0),
              n = fits(list[i], x, y, down) + random() * 0.5;
            if (n >= 1 && n > top) [top, where] = [n, [x, y, down]];
          }),
        );
      if (where) place(i, ...where);
    }
    const score = put.length * 100 - (x1 - x0 + 1) * (y1 - y0 + 1);
    if (!best || score > best.score)
      best = { score, w: x1 - x0 + 1, h: y1 - y0 + 1, words: put.map((p) => ({ ...p, x: p.x - x0, y: p.y - y0 })) };
    if (best && best.words.length === want && go > 12) break;
  }
  if (!best) return null;
  // Numbers run like in every crossword: row by row, and two words from one square share a number.
  const starts = [...new Set(best.words.map((p) => p.y * 100 + p.x))].sort((a, b) => a - b);
  for (const p of best.words) p.no = starts.indexOf(p.y * 100 + p.x) + 1;
  best.words.sort((a, b) => (a.down as unknown as number) - (b.down as unknown as number) || a.no! - b.no!);
  return best;
}
