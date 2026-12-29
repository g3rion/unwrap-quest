// What the start page looks like today. The date and the hour come from this computer's clock.
const DAY = 864e5;
export type Season =
  'winter' | 'christmas' | 'newyear' | 'valentine' | 'spring' | 'easter' | 'summer' | 'autumn' | 'halloween';
export type Hour = 'night' | 'dawn' | 'day' | 'dusk';
// Easter Sunday in the Gregorian calendar (Meeus, Jones and Butcher)
export function easter(year: number) {
  const a = year % 19,
    b = Math.floor(year / 100),
    c = year % 100,
    h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30,
    l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - (c % 4)) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}
// South of the equator the seasons are the other way round. The time zone is enough to tell.
const SOUTH =
  /^(Australia|Antarctica)\/|Auckland|Johannesburg|Maputo|Harare|Windhoek|Sao_Paulo|Buenos_Aires|Argentina|Santiago|Montevideo|Asuncion|Lima|La_Paz/;
export const southern = (zone = Intl.DateTimeFormat().resolvedOptions().timeZone) => SOUTH.test(zone || '');
export function seasonOf(date: Date, south = southern()): Season {
  const m = date.getMonth() + 1,
    d = date.getDate(),
    at = m * 100 + d,
    toEaster = Math.round(
      ((easter(date.getFullYear()) as unknown as number) -
        (new Date(date.getFullYear(), m - 1, d) as unknown as number)) /
        DAY,
    );
  if (at === 1231 || at === 101) return 'newyear';
  if (at >= 1201 && at <= 1230) return 'christmas';
  if (at >= 1024 && at <= 1031) return 'halloween';
  if (at >= 210 && at <= 214) return 'valentine';
  if (toEaster <= 7 && toEaster >= -1) return 'easter';
  return quarterOf(date, south);
}
// The season alone, without the holidays in it
export function quarterOf(date: Date, south = southern()): Season {
  const k = Math.floor(((date.getMonth() + 1) % 12) / 3);
  return (['winter', 'spring', 'summer', 'autumn'] as const)[south ? (k + 2) % 4 : k];
}
// The sun keeps longer hours in summer.
export function timeOf(date: Date, season: string): Hour {
  const h = date.getHours() + date.getMinutes() / 60,
    [up, down] = (
      { summer: [5, 21], spring: [6, 19.5], easter: [6, 19.5], autumn: [6.5, 18] } as Record<string, [number, number]>
    )[season] || [7.5, 16.5];
  if (h < up - 0.5 || h >= down + 1) return 'night';
  if (h < up + 1.5) return 'dawn';
  return h < down - 1 ? 'day' : 'dusk';
}
export const TIMES: Record<Hour, { sky: string[]; dark: number; haze: string; stars: number }> = {
  night: { sky: ['#0a0d18', '#161c38', '#3a3358', '#6b4a4a'], dark: 0.74, haze: '#4a4570', stars: 1 },
  dawn: { sky: ['#1d2850', '#4b4a80', '#a8688a', '#f0ae82'], dark: 0.36, haze: '#b98297', stars: 0.35 },
  day: { sky: ['#1f4f8f', '#3a7cb8', '#7fb5cf', '#d9dcc0'], dark: 0.12, haze: '#8fb9cf', stars: 0 },
  dusk: { sky: ['#171a40', '#44346e', '#a04f6c', '#ee9455'], dark: 0.4, haze: '#8f5a7c', stars: 0.5 },
};
const PLAIN = ['#f2c14e', '#f0736a', '#58c9c9', '#a58bf2', '#7fd48a'];
/* One look for each time of the year:
   far, near, hill   the ground, as it is in daylight
   cap, white        snow on the peaks, snow on everything
   tree              fir, round, heart or bare; `crown` colours it, and it drops `sheds` when somebody shakes it
   falls             what is in the air; `many` pieces of it
   carrier           what the presents fly with
   grows             what comes up where somebody clicks the ground
   stands, walks     the thing on the hill and the animal that passes
   toy               what lies among the presents in the heap
   heap              the colours behind the heap
   glow              the colours of the mist among the stars */
export type Look = {
  far: string;
  near: string;
  hill: string;
  cap?: boolean;
  white?: boolean;
  tree: 'fir' | 'round' | 'heart' | 'bare';
  crown: string[];
  sheds: string;
  falls: 'snow' | 'petal' | 'leaf' | 'heart' | 'bat' | 'firefly';
  many: number;
  carrier: 'chute' | 'balloons' | 'heart' | 'basket' | 'umbrella' | 'bat';
  grows: string;
  stands: string;
  walks: 'fox' | 'reindeer' | 'bunny' | 'deer' | 'hedgehog' | 'cat';
  lights?: boolean;
  fireworks?: boolean;
  toy: string;
  gifts: string[];
  heap: string[];
  glow: string[];
};
const WINTER: Look = {
  far: '#8c9cc8',
  near: '#64749f',
  hill: '#dfe7f6',
  cap: true,
  white: true,
  tree: 'fir',
  crown: ['#2f5a55', '#3b6a5e'],
  sheds: 'snow',
  falls: 'snow',
  many: 90,
  carrier: 'chute',
  grows: 'snowman',
  stands: 'snowman',
  walks: 'fox',
  toy: 'snowball',
  gifts: PLAIN,
  heap: ['#3d5a86', '#1b2747', '#0b0f1c'],
  glow: ['90,130,230', '70,180,210', '150,120,220'],
};
export const LOOKS: Record<Season, Look> = {
  winter: WINTER,
  christmas: {
    ...WINTER,
    walks: 'reindeer',
    lights: true,
    toy: 'bauble',
    gifts: ['#d9534a', '#f2c14e', '#4fae72', '#f4ead6', '#58a9c9'],
    heap: ['#5a3340', '#20203c', '#0b0e18'],
    glow: ['200,70,80', '60,170,120', '230,170,80'],
  },
  newyear: {
    ...WINTER,
    walks: 'reindeer',
    lights: true,
    toy: 'rocket',
    fireworks: true,
    heap: ['#54407c', '#1f1c42', '#0b0e18'],
    glow: ['230,180,80', '130,100,240', '60,170,210'],
  },
  valentine: {
    ...WINTER,
    far: '#a08bb8',
    near: '#8a6f9c',
    hill: '#ecd9e6',
    tree: 'heart',
    crown: ['#d9617e', '#ee8aa0'],
    sheds: 'heart',
    falls: 'heart',
    many: 22,
    carrier: 'heart',
    grows: 'rose',
    stands: 'mill',
    walks: 'bunny',
    toy: 'heart',
    gifts: ['#e8607f', '#f7a8b8', '#f2c14e', '#b06fd0', '#fff0ea'],
    heap: ['#7a2f52', '#33183c', '#120b1a'],
    glow: ['230,80,130', '160,80,220', '240,140,120'],
  },
  spring: {
    far: '#7f9fb4',
    near: '#6f9f7c',
    hill: '#7fb55f',
    cap: true,
    tree: 'round',
    crown: ['#f3b6cb', '#f7d3dc'],
    sheds: 'petal',
    falls: 'petal',
    many: 34,
    carrier: 'balloons',
    grows: 'flower',
    stands: 'mill',
    walks: 'bunny',
    toy: 'ball',
    gifts: PLAIN,
    heap: ['#3f7466', '#1c3a48', '#0c141f'],
    glow: ['90,200,150', '230,130,180', '90,150,230'],
  },
  summer: {
    far: '#7c98a8',
    near: '#5f8f6a',
    hill: '#6fa24a',
    tree: 'round',
    crown: ['#4f9a52', '#6db35a'],
    sheds: 'leaf',
    falls: 'firefly',
    many: 26,
    carrier: 'basket',
    grows: 'flower',
    stands: 'fire',
    walks: 'deer',
    toy: 'beachball',
    gifts: PLAIN,
    heap: ['#b0653f', '#4a2f5c', '#141226'],
    glow: ['240,150,70', '60,180,200', '220,90,140'],
  },
  autumn: {
    far: '#8d8aa0',
    near: '#a37a55',
    hill: '#b58a48',
    tree: 'round',
    crown: ['#d9772e', '#e8a93a'],
    sheds: 'leaf',
    falls: 'leaf',
    many: 30,
    carrier: 'umbrella',
    grows: 'mushroom',
    stands: 'fire',
    walks: 'hedgehog',
    toy: 'apple',
    gifts: ['#d9772e', '#f2c14e', '#b8473d', '#7f9f52', '#8a6bb0'],
    heap: ['#7a4a2c', '#33233a', '#110e1a'],
    glow: ['230,120,50', '180,70,90', '220,170,70'],
  },
} as Record<Season, Look>;
LOOKS.easter = {
  ...LOOKS.spring,
  grows: 'egg',
  toy: 'egg',
  gifts: ['#f7d774', '#f7a8b8', '#8fd3d8', '#c3a6f0', '#a9dd8f'],
};
LOOKS.halloween = {
  ...LOOKS.autumn,
  far: '#6a5f86',
  near: '#54456e',
  hill: '#4a3a52',
  tree: 'bare',
  crown: ['#3a2c44', '#4a3854'],
  sheds: 'bat',
  falls: 'bat',
  many: 7,
  carrier: 'bat',
  grows: 'pumpkin',
  stands: 'pumpkin',
  walks: 'cat',
  toy: 'pumpkin',
  gifts: ['#f08a2c', '#8b5fd0', '#5fae5a', '#33293f', '#e8dcc0'],
  heap: ['#6b3a1c', '#2e1a40', '#0d0914'],
  glow: ['230,110,30', '120,60,200', '70,160,80'],
};
