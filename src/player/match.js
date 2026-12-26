import { tr } from '../shared/i18n.js';
import { norm } from '../shared/text.js';
import { P, W } from './state.js';
// Reads a typed answer: typos are corrected, and swapped letters count as one typo.
export const lev = (a, b) => {
  const d = [[...Array(b.length + 1).keys()]];
  for (let i = 1; i <= a.length; i++) {
    d[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
};
// `both` also gives the length when only the first letter is new.
export const start = (t, tried = [], both = false) => {
  const w = norm(t),
    k = Math.max(
      0,
      ...tried.map((x) => {
        x = norm(x);
        let i = 0;
        while (i < w.length && x[i] === w[i]) i++;
        return i;
      }),
    );
  return k && k < w.length - 1
    ? tr`It starts with ${w.slice(0, k + 1).toUpperCase()}, and it has ${w.length} letters.`
    : k
      ? tr`It has ${w.length} letters.`
      : both
        ? tr`It starts with ${w[0].toUpperCase()}, and it has ${w.length} letters.`
        : tr`It starts with ${[...t][0].toUpperCase()}.`;
};
export function fix(g, list) {
  const n = norm(g);
  if (!n) return null;
  for (const e of list) if (e.some((x) => norm(x) === n)) return { e, typo: false };
  const real =
      W &&
      g
        .trim()
        .split(/\s+/)
        .every((w) => W.has(norm(w))),
    max = real ? (n.length >= 5 ? 1 : 0) : n.length >= 10 ? 3 : n.length >= 6 ? 2 : n.length >= 4 ? 1 : 0;
  let best = null,
    d = max + 1;
  for (const e of list)
    for (const x of e) {
      const a = norm(x);
      if (Math.abs(a.length - n.length) > max || a.replace(/\D/g, '') !== n.replace(/\D/g, '')) continue;
      const k = lev(n, a);
      if (k < d) {
        d = k;
        best = e;
      }
    }
  return best && { e: best, typo: true };
}
export const names = () =>
  (names.l =
    names.l ||
    [...P.emoji, ...P.clues, ...P.pixel]
      .map((x) => x.n)
      .concat(
        P.dive.flatMap((p) => p.t.flat()),
        P.flags.map((f) => f.n),
      ));
export const read = (g, right, list) => {
  const a = fix(g, [right]);
  if (a && !a.typo) return { ok: true };
  const b = fix(g, list);
  if (b && !b.typo && !right.some((x) => norm(x) === norm(b.e[0]))) return { name: b.e[0] };
  if (a) return { ok: true, typo: right[0] };
  return b ? { name: b.e[0], typo: b.e[0] } : {};
};
export const was = (g, r) => (r.typo ? tr`Read “${g}” as ${r.typo}. ` : '');
