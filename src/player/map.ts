import type { XY } from '../shared/types.ts';
import geo from '../../data/geo.json';
import places from '../../data/places.json';
import cityList from '../../data/cities.txt';
// The world as shapes, for the games with maps. geo.json holds the borders as arcs, which neighbours share: whole steps of
// a hundredth of a degree, each one from the point before. A land is [name, ring, ring, …], a ring is a list of arcs,
// and ~n is arc n the other way round. Lands without a name are only drawn.
export type Dot = XY;
export type Land = { n: string; rings: Dot[][] };
let lands: Land[];
// Russia goes on past 180 degrees instead of starting again at the other end of the map.
const whole = (r: Dot[]) => {
  let by = 0;
  return r.map(([x, y], i) => {
    if (i && Math.abs(x - r[i - 1][0]) > 180) by += x < 0 ? 360 : -360;
    return [x + by, y] as Dot;
  });
};
export function world(): Land[] {
  if (lands) return lands;
  const arcs = geo.arcs.map((a) => {
    const out: Dot[] = [];
    for (let i = 0, x = 0, y = 0; i < a.length; i += 2) out.push([(x += a[i]) / 100, (y += a[i + 1]) / 100]);
    return out;
  });
  lands = (geo.lands as [string, ...number[][]][]).map(([n, ...rings]) => ({
    n,
    rings: rings.map((r) =>
      whole(
        r.flatMap((i, k) => {
          const a = i < 0 ? [...arcs[~i]].reverse() : arcs[i];
          return k ? a.slice(1) : a;
        }),
      ),
    ),
  }));
  return lands;
}
export const land = (n: string) => world().find((l) => l.n === n);
// Countries most people have seen on a map. The others are for hard gifts.
export const KNOWN =
  'Poland|Germany|France|Spain|Portugal|Italy|United Kingdom|Ireland|Norway|Sweden|Finland|Denmark|Iceland|Netherlands|Belgium|Switzerland|Austria|Czechia|Slovakia|Hungary|Romania|Bulgaria|Greece|Croatia|Ukraine|Belarus|Lithuania|Latvia|Estonia|Russia|Türkiye|Egypt|Morocco|Algeria|Libya|Tunisia|Nigeria|Kenya|Ethiopia|Tanzania|Madagascar|South Africa|Democratic Republic of the Congo|Somalia|China|India|Japan|South Korea|North Korea|Mongolia|Kazakhstan|Iran|Iraq|Saudi Arabia|Pakistan|Afghanistan|Thailand|Vietnam|Indonesia|Philippines|Israel|Sri Lanka|United States of America|Canada|Mexico|Cuba|Brazil|Argentina|Chile|Peru|Colombia|Venezuela|Bolivia|Australia|New Zealand|Papua New Guinea'.split(
    '|',
  );
let level = '';
export type Spot = { n: string; pl?: string; country: string; at?: Dot; hard?: boolean; whole?: boolean };
export const CITIES: Spot[] = cityList
  .trim()
  .split('\n')
  .flatMap((l) => {
    if (l[0] === '[') {
      level = l;
      return [];
    }
    const [names, rest] = l.split(' = '),
      [en, pl] = names.split(' | '),
      [country, lat, lon] = rest.split(' ; ');
    return [{ n: en, pl, country, at: [+lon, +lat], hard: level === '[hard]' }];
  });
const spin = (a: number) => (a * Math.PI) / 180;
// Mercator, like on most maps
const up = (lat: number) => (Math.log(Math.tan(Math.PI / 4 + spin(lat) / 2)) * 180) / Math.PI;
const down = (y: number) => ((2 * Math.atan(Math.exp(spin(y))) - Math.PI / 2) * 180) / Math.PI;
// West, south, east, north
const VIEWS: Record<string, [number, number, number, number]> = {
  Europe: [-25, 34, 45, 71.5],
  Africa: [-26, -36, 58, 38],
  Asia: [25, -12, 150, 56],
  'North America': [-136, 6, -52, 62],
  'South America': [-86, -56, -32, 14],
  Oceania: [110, -48, 180, 1],
  World: [-170, -57, 180, 78],
};
const WIDE = 1000;
export type View = ReturnType<typeof view>;
export function view(name: string) {
  const [w, s, e, n] = VIEWS[name],
    k = WIDE / (e - w);
  return {
    name,
    w: WIDE,
    h: Math.round((up(n) - up(s)) * k),
    put: ([lon, lat]: Dot): Dot => [(lon - w) * k, (up(n) - up(Math.max(-85, Math.min(85, lat)))) * k],
    back: ([x, y]: Dot): Dot => [x / k + w, down(up(n) - y / k)],
    has: ([lon, lat]: Dot) => lon > w && lon < e && lat > s && lat < n,
  };
}
const biggest = (l: Land) => l.rings[0];
const box = (r: Dot[]) => {
  const x = r.map((p) => p[0]),
    y = r.map((p) => p[1]);
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
};
export const middle = (n: string): Dot => {
  const [a, b, c, d] = box(biggest(land(n)!));
  return [(a + c) / 2, (b + d) / 2];
};
// A point of the country near its middle: Norway and Vietnam bend around theirs.
export const heart = (n: string) => {
  const at = middle(n);
  return isIn(at, n) ? at : nearest(at, n);
};
const line = (points: Dot[]) => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'z';
// Every land that shows in a view: [name, path]
export const drawn = (v: View) =>
  world().flatMap((l) => {
    const rings = l.rings.filter((r) => r.some((p) => v.has(p)));
    return rings.length ? [[l.n, rings.map((r) => line(r.map(v.put))).join('')]] : [];
  });
const inside = ([x, y]: Dot, ring: Dot[]) => {
  let on = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on;
  }
  return on;
};
export const isIn = (at: Dot, n: string) => land(n)!.rings.filter((r) => inside(at, r)).length % 2 === 1;
// The nearest point of a country, for a tap next to it
export const nearest = (at: Dot, n: string) => {
  let best: Dot,
    d = Infinity;
  for (const r of land(n)!.rings)
    for (const p of r) {
      const k = km(at, p);
      if (k < d) ((d = k), (best = p));
    }
  return best!;
};
export const km = ([a, b]: Dot, [c, d]: Dot) => {
  const x = Math.sin(spin(b)) * Math.sin(spin(d)) + Math.cos(spin(b)) * Math.cos(spin(d)) * Math.cos(spin(a - c));
  return 6371 * Math.acos(Math.max(-1, Math.min(1, x)));
};
// Which way to go from one place to another, from 0 (north) clockwise to 7 (north-west)
export const heading = ([a, b]: Dot, [c, d]: Dot) => {
  const t = spin(c - a),
    y = Math.sin(t) * Math.cos(spin(d)),
    x = Math.cos(spin(b)) * Math.sin(spin(d)) - Math.sin(spin(b)) * Math.cos(spin(d)) * Math.cos(t);
  return Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) / 45) % 8;
};
// How far from the rest an island may lie, in widths of the country. Hawaii and Galápagos are too far.
const REACH: Record<string, number> = { 'United States of America': 0, Malaysia: 0.8 };
// A country on its own, as big as fits into `size`: the main land and what lies near it. Nobody knows France by Guiana.
export function outline(n: string, size = 300) {
  const l = land(n)!,
    [w, s, e, t] = box(biggest(l)),
    lon0 = spin((w + e) / 2),
    lat0 = spin((s + t) / 2),
    room = Math.max(e - w, t - s) * (REACH[n] ?? 0.2),
    mine = [l.rings[0]],
    left = l.rings.slice(1).map((r) => {
      const x = box(r)[0],
        by = x < w - 180 ? 360 : x > w + 180 ? -360 : 0;
      return r.map(([a, b]): Dot => [a + by, b]);
    });
  for (let more = true; more;) {
    more = false;
    for (const r of left) {
      if (mine.includes(r)) continue;
      const [a, b, c, d] = box(r);
      if (
        mine.some((m) => {
          const [a2, b2, c2, d2] = box(m);
          return Math.max(a - c2, a2 - c, b - d2, b2 - d) < room;
        })
      )
        more = mine.push(r) as unknown as boolean;
    }
  }
  // A flat map around its middle: north is up, and nothing is stretched.
  const flat = mine.map((r) =>
      r.map(([a, b]): Dot => {
        const p = spin(a) - lon0,
          q = spin(b),
          c = Math.sin(lat0) * Math.sin(q) + Math.cos(lat0) * Math.cos(q) * Math.cos(p),
          f = Math.sqrt(2 / (1 + c));
        return [
          f * Math.cos(q) * Math.sin(p),
          -f * (Math.cos(lat0) * Math.sin(q) - Math.sin(lat0) * Math.cos(q) * Math.cos(p)),
        ];
      }),
    ),
    [a, b, c, d] = box(flat.flat()),
    f = size / Math.max(c - a, d - b),
    x0 = (size - (c - a) * f) / 2,
    y0 = (size - (d - b) * f) / 2;
  return flat.map((r) => line(r.map(([x, y]): Dot => [(x - a) * f + x0, (y - b) * f + y0]))).join('');
}
// A country with a shape of its own: big enough to have one, and not a handful of islands.
const DUST = 'Kiribati|Fiji|Vanuatu|Solomon Islands|Bahamas|Faroe Islands|Cabo Verde|Comoros|French Polynesia'.split(
  '|',
);
let shaped: string[] | undefined;
export const shapes = () =>
  (shaped ||= world()
    .filter((l) => {
      if (!l.n || DUST.includes(l.n)) return false;
      const [a, b, c, d] = box(biggest(l));
      return Math.max(c - a, d - b) > 0.8;
    })
    .map((l) => l.n));
export const partOf = (n: string) => (places as Record<string, string>)[n];
// What to look for on a map: cities, and countries that aren't too small to hit.
export const spots = (hard?: boolean): Spot[] => [
  ...CITIES.filter((c) => hard || !c.hard),
  ...(hard ? shapes() : KNOWN).filter((n) => n !== 'Russia').map((n) => ({ n, country: n, whole: true })),
];
