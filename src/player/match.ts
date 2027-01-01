import { tr } from '../shared/i18n.ts';
import { norm, plain } from '../shared/text.ts';
import { P, W, inPolish } from './state.ts';
import { kinds } from './kinds.ts';
type Found = { e: string[]; typo: boolean } | null;
// What was read: `ok` when it's right, or else the `name` of what it is. `typo` is what it was corrected to.
export type Reading = { ok?: boolean; name?: string; typo?: string; of?: string };
// Reads a typed answer: typos are corrected, and swapped letters count as one typo.
export const lev = (a: string, b: string) => {
  const d = [[...Array(b.length + 1).keys()]];
  for (let i = 1; i <= a.length; i++) {
    d[i] = [i];
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + ((a[i - 1] !== b[j - 1]) as unknown as number),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
};
// How far along `text` somebody is who has typed `v`, with how many mistakes. One letter too many is one mistake, and what
// follows still counts as right. `marks` says for every letter up to there if it is right, `extra` where one was put in.
export const follow = (v: string, text: string) => {
  const d = Array.from({ length: v.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= text.length; j++) d[0][j] = j;
  for (let i = 1; i <= v.length; i++)
    for (let j = 1; j <= text.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + ((v[i - 1] !== text[j - 1]) as unknown as number),
      );
      if (i > 1 && j > 1 && v[i - 1] === text[j - 2] && v[i - 2] === text[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  const row = d[v.length];
  let at = 0;
  for (let j = 1; j <= text.length; j++)
    if (row[j] < row[at] || (row[j] === row[at] && Math.abs(j - v.length) < Math.abs(at - v.length))) at = j;
  const marks: boolean[] = Array(at).fill(false),
    extra = new Set<number>();
  for (let i = v.length, j = at; i || j;) {
    if (i && j && v[i - 1] === text[j - 1] && d[i][j] === d[i - 1][j - 1]) ((marks[--j] = true), i--);
    else if (i > 1 && j > 1 && v[i - 1] === text[j - 2] && v[i - 2] === text[j - 1] && d[i][j] === d[i - 2][j - 2] + 1)
      ((i -= 2), (j -= 2));
    else if (i && j && d[i][j] === d[i - 1][j - 1] + 1) (i--, j--);
    else if (i && d[i][j] === d[i - 1][j] + 1) (extra.add(j), i--);
    else j--;
  }
  return { at, wrong: row[at], marks, extra };
};
// `both` also gives the length when only the first letter is new.
export const start = (t: string, tried: string[] = [], both = false) => {
  const n = norm(t),
    // With its Polish letters, if there are any
    w = plain(t.toLowerCase()) === n ? t.toLowerCase() : n,
    k = Math.max(
      0,
      ...tried.map((x) => {
        x = norm(x);
        let i = 0;
        while (i < n.length && x[i] === n[i]) i++;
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
// One thing or many of it is the same answer.
// In Polish only the stem of the last word has to be the same: kot, koty and kotów.
const END =
  /(?<=...)(iego|ego|iej|ej|ami|iami|ach|iach|owie|owi|iom|om|iem|em|iow|ow|ych|ich|ym|im|ie|ia|iu|io|y|i|a|e|o|u)$/;
const one = (n: string) =>
  inPolish()
    ? n.replace(END, '')
    : n.length < 4
      ? n
      : n.replace(/ies$/, 'y').replace(/(?<=[sxz]|ch|sh)es$|(?<!s)s$/, '');
export function fix(g: string, list: string[][]): Found {
  const n = norm(g);
  if (!n) return null;
  for (const e of list) if (e.some((x) => norm(x) === n)) return { e, typo: false };
  for (const e of list) if (e.some((x) => one(norm(x)) === one(n))) return { e, typo: false };
  const real =
      P &&
      g
        .trim()
        .split(/\s+/)
        .every((w) => W.has(norm(w))),
    max = real ? (n.length >= 5 ? 1 : 0) : n.length >= 10 ? 3 : n.length >= 6 ? 2 : n.length >= 4 ? 1 : 0;
  let best: string[] | null = null,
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
  /\b(animals?|birds?|fish|insects?|sea|trees?|flowers?|plants?|fruits?|vegetables?|foods?|drinks?|spices?|herbs?|cheeses?|ingredients?|furniture|instruments?|handbag|toolbox|clothing|clothes|appliances?|transport|vehicles?|breed|part of a car|inside the human body|muscles?|exercises?|make-up bag|plug into|toys?|jobs?|sports?|colou?rs?|creatures?|Middle Ages|cyberattack|composers?)\b/i;
const NAMES =
  /\b(films?|movies?|books?|songs?|bands?|brands?|countr(y|ies)|cit(y|ies)|characters?|games?|team|won|Pok[eé]mon|moons|Hollow|zodiac|reindeer)\b/i;
// Here the name comes first: Nike Air Max, Walter White, Fiat 500.
const FIRST = /\b(brand|by first name|console)\b/i;
// Words around a name that say nothing new.
const FRONT =
  /^(the|a|an|my|some|sir|lady|lord|king|queen|emperor|empress|god|goddess|saint|st|dr|mr|mrs|house|pope)$/i;
const BACK =
  /^(trees?|cheeses?|flowers?|dogs?|puppy|terrier|hound|plants?|bush|fish|sauce|slices?|leaves|leaf|seeds?|powder|chunks|rings|herb|spice|cars?|band|group|games?|browser|language|protocol|linux|os|distro|attacks?|malware|sports?|machine|muscles?|exercises?|dance|cream|bird|king|god|goddess|family|series|show|film|movie|pokemon|tower|castle)$/i;
// The last word of these is something else.
const OTHER = new Set(
  `guinea pig,sea horse,sea cow,sea dog,sea bear,sea elephant,sea pig,sea spider,prairie dog,hot dog,koala bear,ant bear,water bear,ant lion,sea wolf,red panda,flying fox,horse fly,fruit fly,butter fly,dragon fly,fire fly,sea star,sweet potato,black pepper,cayenne pepper,sichuan pepper,water chestnut,horse radish,poison ivy,shoe horn,car horn,mouth organ,flower bed,water bed,river bed,sea bed,truck bed,test bed,car seat,electric chair,wheel chair,sedan chair,time table,pool table,water table,search engine,cable car,dining car,tea bag,sleeping bag,punching bag,bean bag,horse shoe,snow shoe,brake shoe,tree house,green house,table tennis,american football,gaelic football,australian football,table football,beach volleyball,ice hockey,street hockey,water polo,bicycle polo,crazy golf,disc golf,sky diving,scuba diving,wind surfing,kite surfing,ice skating,figure skating,egg plant,peanut butter,ice cream,butter milk,coconut milk,coconut,pine apple,custard apple,adams apple,star fruit,dragon fruit,passion fruit,vinegar,ginger ale,root beer,ginger beer,sea grass,lemon grass`
    .split(',')
    .map(norm),
);
const cut = (w: string[], front: boolean, back: boolean) => {
  let a = 0,
    b = w.length;
  while (front && b - a > 1 && FRONT.test(w[a])) a++;
  while (back && b - a > 1 && BACK.test(w[b - 1])) b--;
  return w.slice(a, b).join(' ');
};
// In Polish the thing comes first and what it is like comes after it: "ser żółty" is cheese. Titles still stand in front.
const TITLES =
  /^(pan|pani|król|królowa|cesarz|książę|księżna|święty|święta|św|bóg|bogini|papież|dr|mój|moja|moje|polski|polska|polskie)$/i;
const simplerPl = (g: string, list: string[][]) => {
  let w = g.trim().split(/\s+/);
  const exact = (x: string) => {
    const f = x && fix(x, list);
    return f && !f.typo ? f : null;
  };
  while (w.length > 1 && TITLES.test(w[0])) w = w.slice(1);
  for (let i = w.length; i > 0; i--) {
    const f = exact(w.slice(0, i).join(' '));
    if (f) return f;
  }
  // "żółty ser"
  return w.length === 2 ? exact(w[1]) : null;
};
export function simpler(g: string, list: string[][], prompt: string) {
  if (inPolish()) return simplerPl(g, list);
  const words = g.trim().split(/[\s-]+/),
    exact = (x: string) => {
      const f = x !== g && fix(x, list);
      return f && !f.typo ? f : null;
    },
    kind = (x: string): Found => {
      const k = kinds(x);
      for (const n of k) for (const e of list) if (e.some((y) => norm(y) === n)) return { e, typo: false };
      return null;
    };
  const front = (w: string[]) => [cut(w, true, false), cut(w, false, true), cut(w, true, true)];
  // Titles and the kind of thing it is: "oak tree", "King Arthur", "House Stark", "Republic of Italy"
  for (const x of [...front(words), g.replace(/^.*\b(republic|kingdom) of (the )?/i, '')]) {
    const f = exact(x);
    if (f) return f;
  }
  if (FIRST.test(prompt))
    for (let i = words.length - 1; i > 0; i--) {
      const f = exact(words.slice(0, i).join(' '));
      if (f) return f;
    }
  if (!THINGS.test(prompt) || NAMES.test(prompt)) return null;
  // "ham with cheese", "shrimp from Japan", "iPhone 15"
  const stop = words.findIndex((x, i) => i && /^(with|from|in|on|for|and|or|by|made|\d+)$/i.test(x)),
    w = stop > 0 ? words.slice(0, stop) : words,
    tails: string[] = [];
  for (let i = 0; i < w.length; i++) {
    const tail = w.slice(i).join(' ');
    // These are never their last word, but the list may know them.
    if (i < w.length - 1 && OTHER.has(norm(tail))) return exact(tail);
    tails.push(tail);
  }
  // Everything as it is written first, and only then with typos
  for (const x of tails) {
    const f = exact(x) || kind(x) || exact(cut(x.split(' '), false, true));
    if (f) return f;
  }
  for (const x of tails) {
    const f = x !== g && norm(x).length > 4 && fix(x, list);
    if (f) return f;
  }
  return null;
}
export const names: { (): string[][]; l?: string[][] } = () =>
  (names.l =
    names.l ||
    [...P.emoji, ...P.clues, ...P.pixel]
      .map((x) => x.n)
      .concat(
        P.dive.flatMap((p) => p.t.flat()),
        P.flags.map((f) => f.n),
      ));
// "Golden key" for a key, "Harry Potter and the Goblet of Fire" for Harry Potter: the answer is in there, with little around it.
const within = (g: string, right: string[]) => {
  const w = g.trim().split(/[\s-]+/);
  if (w.length < 2 || w.some((_, i) => OTHER.has(norm(w.slice(i).join(' '))))) return false;
  return right.some((x) => {
    const n = x.split(/[\s-]+/).length,
      room = n > 1 ? 6 : 2;
    if (w.length - n > room || norm(x).length < 3) return false;
    for (let i = 0; i + n <= w.length; i++) if (one(norm(w.slice(i, i + n).join(' '))) === one(norm(x))) return true;
    return false;
  });
};
export const read = (g: string, right: string[], list: string[][], loose = true): Reading => {
  const a = fix(g, [right]);
  if (a && !a.typo) return { ok: true };
  const b = fix(g, list);
  if (b && !b.typo && !right.some((x) => norm(x) === norm(b.e[0]))) return { name: b.e[0] };
  if (a) return { ok: true, typo: right[0] };
  if (loose && !b && within(g, right)) return { ok: true };
  return b ? { name: b.e[0], typo: b.e[0] } : {};
};
export const was = (g: string, r: Reading) => (r.typo ? tr`Read “${g}” as ${r.typo}. ` : '');
// A command as it counts: without sudo, with the letters after a dash in any order. Phones like to start with a capital,
// so the first letter can be either, and so can all of Ctrl+C.
export const cmd = (s: string) =>
  s
    .trim()
    .replace(/^sudo\s+/i, '')
    .replace(/^[A-Z]/, (c) => c.toLowerCase())
    .replace(/^ctrl\b.*/i, (c) => c.toLowerCase())
    .replace(/\s+/g, ' ')
    .replace(/ -([A-Za-z]+)(?= |$)/g, (_, f) => ' -' + [...f].sort().join(''));
