import { h } from './dom.js';
// The place a theme plays in: something big in the sky, and three rows of land in front of each other, on a sheet of
// 1600 by 500 that stands on the bottom of the window. The colours come from the theme: a, b and c in style.css.
const p = (c, d, more = '') => `<path class="${c}" d="${d}" ${more}/>`;
const o = (c, x, y, r) => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const r = (c, x, y, w, hh, rx = 0) => `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="${rx}"/>`;
const put = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const HILLS = [
  'M0 250C200 170 380 190 560 240S900 330 1100 230s360-70 500-20v290H0z',
  'M0 340c180-60 360-40 540 10s380 60 560-10 340-70 500-20v180H0z',
  'M0 430c260-60 460-20 700 0s520-60 900-20v90H0z',
];
const PEAKS = [
  'M0 300l150-130 110 90 170-170 190 190 130-90 180 130 190-190 140 130 120-90 220 180v150H0z',
  'M0 380l210-110 170 100 200-130 230 150 180-90 210 90 200-120 200 110v120H0z',
  HILLS[2],
];
const land = (rows, ...on) => rows.map((d, i) => p('abc'[i], d) + (on[i] || '')).join('');
const fir = (x, y, s, c) =>
  put(x, y, s, p(c, 'M0-120l34 46H20l30 42H28l32 44H-60l32-44h-22l30-42h-14z') + r(c, -7, 10, 14, 22));
const HEART = 'M0 34C-60-6-40-44-20-44-8-44 0-34 0-26 0-34 8-44 20-44 40-44 60-6 0 34z';
const flower = (x, y, s, c) =>
  put(
    x,
    y,
    s,
    r('c', -2, 0, 4, 60) +
      [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})">${o(c, 0, -11, 9)}</g>`).join('') +
      o('glow', 0, 0, 6),
  );
const balloon = (x, y, s, c) =>
  put(
    x,
    y,
    s,
    p(c, 'M0 0c-34-6-46-44-40-68C-34-92-16-100 0-100s34 8 40 32C46-44 34-6 0 0zM-7 10L0-2 7 10z') +
      p('string', 'M0 10c-10 40 12 70 0 120'),
  );
const KEYHOLE = o('hole', 100, 84, 19) + p('hole', 'M92 92h16l12 48H80z');
const MOON = o('disc', 100, 100, 92) + KEYHOLE;
const SCENES = {
  neutral: { sky: MOON, stars: 60, land: land(PEAKS) },
  paper: {
    sky: MOON,
    land: land(
      HILLS,
      '',
      put(
        1230,
        210,
        1,
        p('c', 'M0 0l130-50-40 100-34-28-20 26-4-36z') + p('string', 'M-10 20c-90 50-150-40-220 20s-120 20-150 0'),
      ),
    ),
  },
  arcade: {
    sky:
      '<clipPath id="sun"><circle cx="100" cy="100" r="92"/></clipPath><g clip-path="url(#sun)">' +
      [
        [0, 84],
        [90, 20],
        [118, 16],
        [143, 12],
        [165, 9],
        [184, 6],
      ]
        .map(([y, hh]) => r('disc', 0, y, 200, hh))
        .join('') +
      '</g>',
    stars: 40,
    land:
      p(
        'a',
        'M0 270h70v-70h60v40h90v-90h50v60h80v50h110v-80h70v80h120v-40h80v40h180v-30h90v-70h70v100h110v-60h80v-60h60v90h80v-50h80v50h120v300H0z',
      ) +
      p('b', 'M0 300h1600v200H0z') +
      `<g class="grid">${Array.from({ length: 25 }, (_, i) => `<path d="M${800 + (i - 12) * 60} 300L${800 + (i - 12) * 330} 500"/>`).join('')}${[300, 312, 330, 356, 392, 440, 496].map((y) => `<path d="M0 ${y}h1600"/>`).join('')}</g>`,
  },
  birthday: {
    top: Array.from({ length: 20 }, (_, i) => {
      const y = (x) => 14 + 70 * (1 - ((x - 800) / 800) ** 2);
      return p(
        ['one', 'two', 'three'][i % 3],
        `M${i * 80 + 8} ${y(i * 80 + 8)}L${i * 80 + 72} ${y(i * 80 + 72)}L${i * 80 + 40} ${y(i * 80 + 40) + 62}z`,
      );
    }).join(''),
    land:
      balloon(150, 230, 1.5, 'one') +
      balloon(270, 290, 1.1, 'two') +
      balloon(1430, 210, 1.5, 'three') +
      balloon(1320, 290, 1.1, 'one') +
      land(
        HILLS,
        '',
        put(1180, 372, 1.2, r('c', -40, -50, 80, 60, 4) + r('two', -46, -62, 92, 16, 3) + r('two', -6, -50, 12, 60)) +
          put(420, 372, 1, r('c', -40, -40, 80, 50, 4) + r('one', -46, -52, 92, 16, 3) + r('one', -6, -40, 12, 50)),
      ),
  },
  love: {
    sky: put(100, 108, 2, p('disc', HEART)),
    stars: 30,
    land: land(
      HILLS,
      '',
      [
        [180, 330, 1.3],
        [300, 350, 0.9],
        [1330, 320, 1.4],
        [1450, 345, 0.9],
      ]
        .map(([x, y, s]) => put(x, y, s, r('c', -5, 0, 10, 60) + p('one', HEART)))
        .join(''),
    ),
  },
  christmas: {
    sky: MOON,
    stars: 50,
    land: land(
      HILLS,
      [90, 210, 330, 1180, 1300, 1420, 1540]
        .map((x, i) => fir(x, 260 - (i % 3) * 14, 0.8 + (i % 2) * 0.2, 'b'))
        .join(''),
      [40, 170, 460, 1120, 1390, 1530].map((x, i) => fir(x, 372, 1.3 + (i % 3) * 0.25, 'c')).join(''),
    ),
  },
  halloween: {
    sky: MOON,
    land: land(
      HILLS,
      put(
        1290,
        235,
        1.1,
        p('b', 'M-90 20v-110l-14 6 54-70 34 40v-60l30-40 30 40v100l26-20 40 50-12-2v80z') +
          r('glow', -50, -70, 18, 26) +
          r('glow', 6, -100, 14, 24) +
          r('glow', 40, -30, 18, 24),
      ),
      p(
        'c',
        'M250 380c10-70-6-110-60-150 40 10 58 30 66 50 0-50-10-80-30-110 40 30 50 60 52 100 14-30 40-46 76-50-46 30-66 70-60 160z',
      ) +
        [
          [470, 372],
          [560, 384],
          [1080, 360],
        ]
          .map(([x, y]) => p('c', `M${x} ${y}v-50a22 22 0 0 1 44 0v50z`))
          .join('') +
        [
          [1390, 366, 1],
          [1460, 372, 0.7],
        ]
          .map(([x, y, s]) =>
            put(
              x,
              y,
              s,
              `<ellipse class="one" rx="44" ry="34"/>` +
                p('hole', 'M-24-8l10-12 8 12zM6-8l10-12 8 12zM-26 6h52c-6 18-46 18-52 0z') +
                r('b', -5, -46, 10, 16, 3),
            ),
          )
          .join(''),
    ),
  },
  spring: {
    sky: o('disc', 100, 100, 92),
    land: land(
      HILLS,
      '',
      '',
      [60, 150, 230, 330, 420, 1130, 1230, 1330, 1420, 1530]
        .map((x, i) => flower(x, 380 + (i % 3) * 14, 1 + (i % 2) * 0.4, ['one', 'two', 'three'][i % 3]))
        .join('') +
        [
          [290, 440, 'one'],
          [1290, 430, 'two'],
          [1480, 440, 'three'],
        ]
          .map(([x, y, c]) => `<ellipse class="${c}" cx="${x}" cy="${y}" rx="20" ry="27"/>`)
          .join(''),
    ),
  },
  thanks: {
    sky:
      Array.from(
        { length: 12 },
        (_, i) => `<path class="ray" d="M94 6L106 6 101 60 99 60z" transform="rotate(${i * 30} 100 100)"/>`,
      ).join('') + o('disc', 100, 100, 58),
    land: land(
      HILLS,
      '',
      '',
      [70, 170, 250, 350, 1210, 1310, 1400, 1500]
        .map((x, i) =>
          put(
            x,
            390 + (i % 3) * 12,
            0.8 + (i % 2) * 0.3,
            r('c', -2, 0, 4, 70) +
              p(['one', 'two'][i % 2], 'M0 10c-26 0-26-34-22-50l11 14L0-46l11 20 11-14c4 16 4 50-22 50z'),
          ),
        )
        .join(''),
    ),
  },
  graduation: {
    stars: 50,
    top:
      p('beam', 'M180-20L-60 900h460z') +
      p('beam', 'M1420-20l-220 920h460z') +
      p('beam', 'M500-20L620 900h360z') +
      p('beam', 'M1100-20L620 900h360z'),
    land: land(
      HILLS,
      '',
      [230, 1370]
        .map((x) =>
          put(
            x,
            330,
            1.5,
            p('one', 'M0-60L90-26 0 8l-90-34z') +
              p('c', 'M-50-6v32c20 20 80 20 100 0V-6L0 12z') +
              p('string', 'M84-26v50'),
          ),
        )
        .join(''),
    ),
  },
};
const svg = (box, how, inner, name) =>
  `<svg class="${name}" viewBox="${box}" preserveAspectRatio="${how}">${inner}</svg>`;
// The same stars every time, spread by the golden ratio.
const stars = (n) =>
  Array.from({ length: n }, (_, i) =>
    o('star', ((i * 0.618034) % 1) * 1600, ((i * 0.754878) % 1) * 620, 1 + (i % 4) * 0.6),
  ).join('');
export function scene(theme) {
  const s = SCENES[theme],
    e = h('div', { id: 'scene', className: 'place' });
  e.dataset.of = theme;
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML =
    (s.stars ? svg('0 0 1600 700', 'xMidYMin slice', stars(s.stars), 'stars') : '') +
    (s.sky ? svg('0 0 200 200', 'xMidYMid', s.sky, 'sky') : '') +
    (s.top ? svg('0 0 1600 900', 'xMidYMin slice', s.top, 'top-row') : '') +
    svg('0 0 1600 500', 'xMidYMax slice', s.land, 'land');
  return e;
}
export const sceneThemes = Object.keys(SCENES);
