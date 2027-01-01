import { norm } from '../shared/text.ts';
import { P, inPolish } from './state.ts';
import { type Reading, fix, read } from './match.ts';
// Other ways to say a country: one telling word of a longer name (Salvador, Emirates), and the Polish name.
// Words that stand in many names tell nothing.
const DULL = new Set(
  'republic democratic central north south east west northern southern new guinea saint islands island united states state kingdom federated the and of korea congo sudan ireland samoa hong african america federation city great dominican timor'.split(
    ' ',
  ),
);
// Where the official Polish or English name differs from ours.
const MORE: Record<string, string[]> = {
  'Cabo Verde': ['Republika Zielonego Przylądka'],
  Czechia: ['Czechy'],
  'Democratic Republic of the Congo': ['Demokratyczna Republika Konga'],
  'Dominican Republic': ['Dominikana', 'Dominican'],
  England: ['Anglia'],
  Eswatini: ['Suazi'],
  'Federated States of Micronesia': ['Mikronezja'],
  'Holy See': ['Watykan', 'Stolica Apostolska'],
  'Hong Kong': ['Hongkong'],
  Macau: ['Makau'],
  Myanmar: ['Birma', 'Mjanma'],
  Netherlands: ['Niderlandy', 'Holandia'],
  'New Zealand': ['Zealand'],
  'Republic of the Congo': ['Republika Konga', 'Kongo'],
  Scotland: ['Szkocja'],
  'State of Palestine': ['Palestyna'],
  Türkiye: ['Turcja'],
  'United Kingdom': ['Wielka Brytania'],
  'United States of America': ['Stany Zjednoczone', 'Stany', 'Ameryka'],
  Wales: ['Walia'],
};
let made: string[][] | undefined;
// [[our name, another, …], …] for the given countries. Names that would fit two of them are left out.
const polish = new Map<string, string | undefined>();
export function others(countries: string[][]) {
  if (made) return made;
  try {
    const en = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' }),
      pl = new Intl.DisplayNames('pl', { type: 'region', fallback: 'none' }),
      A = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    for (const a of A)
      for (const b of A) {
        const n = en.of(a + b);
        if (n) polish.set(norm(n.replace(/&/g, 'and').replace(/\bSt\. /, 'Saint ')), pl.of(a + b));
      }
  } catch (e) {} // An old browser knows English names only.
  const all = countries.map((n) => [
      n[0],
      ...n.slice(0, 1).flatMap((x) => {
        const w = x.split(/[\s-]+/);
        return w.length > 1 ? w.filter((y) => y.length > 3 && !DULL.has(y.toLowerCase())) : [];
      }),
      ...(n.map((x) => polish.get(norm(x))).filter(Boolean) as string[]),
      ...(MORE[n[0]] || []),
    ]),
    uses = new Map<string, number>();
  for (const n of all) for (const x of new Set(n.map(norm))) uses.set(x, (uses.get(x) || 0) + 1);
  return (made = all.map((n) => [n[0], ...n.slice(1).filter((x) => uses.get(norm(x)) === 1)]));
}
// The name to show for one of our countries
const FIRST: Record<string, string> = {
  Czechia: 'Czechy',
  Netherlands: 'Holandia',
  'Federated States of Micronesia': 'Mikronezja',
  'Hong Kong': 'Hongkong',
};
export const local = (n: string): string =>
  (inPolish() && (FIRST[n] || MORE[n]?.find((x) => x !== 'Dominican' && x !== 'Zealand') || polish.get(norm(n)))) || n;
const PARTS: Record<string, string> = {
  Africa: 'Afryka',
  Antarctica: 'Antarktyda',
  Asia: 'Azja',
  Europe: 'Europa',
  'North America': 'Ameryka Północna',
  Oceania: 'Oceania',
  'South America': 'Ameryka Południowa',
};
export const localPart = (n: string) => (inPolish() && PARTS[n]) || n;
// Reads the name of a country, as read() in match.ts does. `right` are its names, and `also` says if another country
// counts as well.
export function country(g: string, right: string[], also: (name: string) => unknown = () => false) {
  const all = P.flags.map((o) => o.n).concat(Object.keys(P.places).map((x) => [x])),
    full = fix(g, all),
    // Names as they stand go first, then short and Polish ones: Salvador, Salwador.
    short = full && !full.typo ? null : fix(g, others(P.flags.map((o) => o.n))),
    other = short && (!full || !short.typo) ? short.e[0] : null,
    x = also((other || full?.e[0])!) ? ({ ok: true } as Reading) : read(other || g, right, all, false);
  if (other) x.typo = other;
  // The country they mean, by our name for it
  x.of = x.ok ? right[0] : x.name;
  for (const k of ['typo', 'name'] as const) if (x[k]) x[k] = local(x[k] as string);
  return x;
}
