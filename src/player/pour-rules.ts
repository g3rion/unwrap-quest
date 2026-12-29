import { shuffle } from '../shared/dom.ts';
// Glasses hold up to four layers, the top one last. A pour moves every layer of the top colour that fits.
export const HIGH = 4;
export const fits = (a, b) => a.length && b.length < HIGH && (!b.length || b.at(-1) === a.at(-1));
export function pour(tubes, i, j) {
  const t = tubes.map((x) => [...x]),
    c = t[i].at(-1);
  while (t[i].at(-1) === c && t[j].length < HIGH) t[j].push(t[i].pop());
  return t;
}
export const done = (t) => t.every((x) => !x.length || (x.length === HIGH && x.every((c) => c === x[0])));
export function solve(start, limit = 20000) {
  const seen = new Set(),
    path = [];
  const go = (t) => {
    if (done(t)) return true;
    const key = t
      .map((x) => x.join(''))
      .sort()
      .join('|');
    if (seen.has(key) || seen.size > limit) return false;
    seen.add(key);
    for (let i = 0; i < t.length; i++) {
      const same = t[i].every((c) => c === t[i][0]);
      for (let j = 0; j < t.length; j++) {
        if (i === j || !fits(t[i], t[j]) || (same && !t[j].length)) continue;
        path.push([i, j]);
        if (go(pour(t, i, j))) return true;
        path.pop();
      }
    }
    return false;
  };
  return go(start) ? path : null;
}
export function deal(colours) {
  for (;;) {
    const all = shuffle(Array.from({ length: colours * HIGH }, (_, i) => i % colours)),
      t = [...Array.from({ length: colours }, (_, i) => all.slice(i * HIGH, i * HIGH + HIGH)), [], []];
    if (!done(t) && solve(t)) return t;
  }
}
