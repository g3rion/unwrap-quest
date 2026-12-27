import { norm } from '../shared/text.js';
import { inPolish } from './state.js';
// Other ways to say a country: one telling word of a longer name (Salvador, Emirates), and the Polish name.
// Words that stand in many names tell nothing.
const DULL = new Set(
  'republic democratic central north south east west northern southern new guinea saint islands island united states state kingdom federated the and of korea congo sudan ireland samoa hong african america federation city great dominican timor'.split(
    ' ',
  ),
);
// Where the official Polish or English name differs from ours.
const MORE = {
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
let made;
// [[our name, another, …], …] for the given countries. Names that would fit two of them are left out.
const polish = new Map();
export function others(countries) {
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
      ...n.map((x) => polish.get(norm(x))).filter(Boolean),
      ...(MORE[n[0]] || []),
    ]),
    uses = new Map();
  for (const n of all) for (const x of new Set(n.map(norm))) uses.set(x, (uses.get(x) || 0) + 1);
  return (made = all.map((n) => [n[0], ...n.slice(1).filter((x) => uses.get(norm(x)) === 1)]));
}
// The name to show for one of our countries
const FIRST = {
  Czechia: 'Czechy',
  Netherlands: 'Holandia',
  'Federated States of Micronesia': 'Mikronezja',
  'Hong Kong': 'Hongkong',
};
export const local = (n) =>
  (inPolish() && (FIRST[n] || MORE[n]?.find((x) => x !== 'Dominican' && x !== 'Zealand') || polish.get(norm(n)))) || n;
const PARTS = {
  Africa: 'Afryka',
  Antarctica: 'Antarktyda',
  Asia: 'Azja',
  Europe: 'Europa',
  'North America': 'Ameryka Północna',
  Oceania: 'Oceania',
  'South America': 'Ameryka Południowa',
};
export const localPart = (n) => (inPolish() && PARTS[n]) || n;
