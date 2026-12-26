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
// An answer that says more than the list does: "sakura shrimp" is a shrimp. In English the thing itself comes last, so
// words go from the front. Only for prompts about everyday things, because New Mexico isn't Mexico and a film isn't its last word.
const THINGS =
  /\b(animals?|birds?|fish|insects?|sea|trees?|flowers?|plants?|fruits?|vegetables?|foods?|drinks?|spices?|herbs?|cheeses?|ingredients?|furniture|instruments?|handbag|toolbox|clothing|clothes|appliances?|transport|vehicles?|breed|part of a car|inside the human body|exercises?|make-up bag|plug into|toys?|jobs?|sports?|colou?rs?)\b/i;
const NAMES =
  /\b(films?|movies?|books?|songs?|bands?|brands?|countr(y|ies)|cit(y|ies)|characters?|games?|team|won|Pok[eé]mon|Minecraft|zodiac|reindeer)\b/i;
// The last word of these is something else.
const OTHER = new Set(
  `guinea pig,sea horse,sea cow,sea dog,sea bear,sea elephant,sea pig,sea spider,prairie dog,hot dog,koala bear,ant bear,water bear,ant lion,sea wolf,red panda,flying fox,horse fly,fruit fly,butter fly,dragon fly,fire fly,sea star,sweet potato,black pepper,cayenne pepper,sichuan pepper,water chestnut,horse radish,poison ivy,shoe horn,car horn,mouth organ,flower bed,water bed,river bed,sea bed,truck bed,test bed,car seat,electric chair,wheel chair,sedan chair,time table,pool table,water table,search engine,cable car,dining car,tea bag,sleeping bag,punching bag,bean bag,horse shoe,snow shoe,brake shoe,tree house,green house,table tennis,american football,gaelic football,australian football,table football,beach volleyball,ice hockey,street hockey,water polo,bicycle polo,crazy golf,disc golf,sky diving,scuba diving,wind surfing,kite surfing,ice skating,figure skating,egg plant,peanut butter,ice cream,butter milk,coconut milk,coconut,pine apple,custard apple,adams apple,star fruit,dragon fruit,passion fruit,vinegar,ginger ale,root beer,ginger beer,sea grass,lemon grass`
    .split(',')
    .map(norm),
);
export function simpler(g, list, prompt) {
  if (!THINGS.test(prompt) || NAMES.test(prompt)) return null;
  const w = g.trim().split(/[\s-]+/);
  for (let i = 0; i < w.length - 1; i++) if (OTHER.has(norm(w.slice(i).join(' ')))) return null;
  for (let i = 1; i < w.length; i++) {
    const tail = w.slice(i).join(' '),
      f = norm(tail).length > 2 && fix(tail, list);
    if (f) return f;
  }
  return null;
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
