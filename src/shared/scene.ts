import { h } from './dom.ts';
// The place a theme plays in: something big in the sky, and three rows of land in front of each other, on a sheet of
// 1600 by 500 that stands on the bottom of the window. The colours come from the theme: a, b and c in style.css.
const p = (c: string, d: string, more = '') => `<path class="${c}" d="${d}" ${more}/>`;
const o = (c: string, x: number, y: number, r: number) => `<circle class="${c}" cx="${x}" cy="${y}" r="${r}"/>`;
const r = (c: string, x: number, y: number, w: number, hh: number, rx = 0) =>
  `<rect class="${c}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="${rx}"/>`;
// Something that reacts to a click. What it does is in lively.ts.
const act = (how: string, inner: string) => `<g data-act="${how}">${inner}</g>`;
const put = (x: number, y: number, s: number, inner: string) =>
  `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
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
const land = (rows: string[], ...on: string[]) => rows.map((d, i) => p('abc'[i], d) + (on[i] || '')).join('');
const fir = (x: number, y: number, s: number, c: string) =>
  act('shake', put(x, y, s, p(c, 'M0-120l34 46H20l30 42H28l32 44H-60l32-44h-22l30-42h-14z') + r(c, -7, 10, 14, 22)));
const HEART = 'M0 34C-60-6-40-44-20-44-8-44 0-34 0-26 0-34 8-44 20-44 40-44 60-6 0 34z';
const flower = (x: number, y: number, s: number, c: string) =>
  act(
    'shake',
    put(
      x,
      y,
      s,
      r('c', -2, 0, 4, 60) +
        [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})">${o(c, 0, -11, 9)}</g>`).join('') +
        o('glow', 0, 0, 6),
    ),
  );
const balloon = (x: number, y: number, s: number, c: string) =>
  act(
    'pop',
    put(
      x,
      y,
      s,
      p(c, 'M0 0c-34-6-46-44-40-68C-34-92-16-100 0-100s34 8 40 32C46-44 34-6 0 0zM-7 10L0-2 7 10z') +
        p('string', 'M0 10c-10 40 12 70 0 120'),
    ),
  );
const KEYHOLE = o('hole', 100, 84, 19) + p('hole', 'M92 92h16l12 48H80z');
// The rays show only behind a gift that is locked. There the moon is a lock too, and opens together with the one on the page.
const RAYS = Array.from({ length: 12 }, (_, i) => r('flare', 97, i % 2 ? -34 : -52, 6, i % 2 ? 22 : 40, 3)).map(
  (ray, i) => `<g transform="rotate(${i * 30} 100 100)">${ray}</g>`,
);
const MOON = act(
  'spin',
  `<g class="rays">${RAYS.join('')}</g>${o('disc', 100, 100, 92)}<g class="latch">${KEYHOLE}</g>`,
);
type Scene = { sky?: string; stars?: number; top?: string; land: string };
const SCENES: Record<string, Scene> = {
  neutral: {
    sky: MOON,
    stars: 60,
    land: land(
      PEAKS,
      '',
      [
        [90, 1.1],
        [170, 0.8],
        [1400, 0.9],
        [1500, 1.2],
      ]
        .map(([x, s]) => fir(x, 400, s, 'c'))
        .join(''),
      // A tent with somebody awake in it
      act('light', put(1270, 436, 1, p('b', 'M-78 0L0-88 78 0z') + p('glow', 'M-22 0L0-60 22 0z'))) +
        act(
          'hop',
          put(330, 440, 0.9, r('b', -34, -44, 68, 48, 4) + r('two', -5, -44, 10, 48) + r('two', -38, -54, 76, 13, 3)),
        ),
    ),
  },
  paper: {
    sky: MOON,
    land: land(
      HILLS,
      '',
      p('string', 'M1220 230c-90 50-150-40-220 20s-120 20-150 0') +
        act('fly', put(1230, 210, 1, p('c', 'M0 0l130-50-40 100-34-28-20 26-4-36z'))) +
        act(
          'swing',
          put(1470, 400, 1.1, p('three', 'M0-120l40 46-40 60-40-60z') + p('string', 'M0-120v106M-40-74h80')),
        ),
      // Pinwheels and a paper boat
      (
        [
          [190, 1.2, 'two'],
          [290, 0.9, 'one'],
        ] as const
      )
        .map(
          ([x, s, c]) =>
            r('string', x - 2, 380, 4, 90) +
            act(
              'spin',
              put(
                x,
                376,
                s,
                [0, 90, 180, 270]
                  .map((a) => `<g transform="rotate(${a})">${p(a % 180 ? 'three' : c, 'M0 0V-46L30-30z')}</g>`)
                  .join('') + o('hole', 0, 0, 5),
              ),
            ),
        )
        .join('') + act('hop', put(1300, 446, 1.1, p('two', 'M-60-20H60L36 8H-36z') + p('one', 'M0-74L32-22H-32z'))),
    ),
  },
  arcade: {
    sky: act(
      'beat',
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
    ),
    stars: 40,
    // Visitors from an old machine
    top: (
      [
        [1120, 130, 'two'],
        [1260, 210, 'one'],
        [1410, 120, 'three'],
        [250, 150, 'one'],
      ] as const
    )
      .map(([x, y, c]) =>
        act(
          'toss',
          put(
            x,
            y,
            6,
            p(
              c,
              'M2 0h1v1h1v1h3V1h1V0h1v1H8v1h1v1h1v1h1v3h-1V5H9v2H7v1H6V7h1V6H4v1h1v1H4V7H2V5H1v2H0V4h1V3h1V2h1V1H2z',
            ) +
              r('hole', 3, 3, 1, 1) +
              r('hole', 7, 3, 1, 1),
          ),
        ),
      )
      .join(''),
    land:
      p(
        'a',
        'M0 270h70v-70h60v40h90v-90h50v60h80v50h110v-80h70v80h120v-40h80v40h180v-30h90v-70h70v100h110v-60h80v-60h60v90h80v-50h80v50h120v300H0z',
      ) +
      // Windows of the city
      [
        [84, 214, 2],
        [236, 164, 2],
        [454, 184, 2],
        [664, 214, 3],
        [1006, 214, 2],
        [1146, 164, 3],
        [1330, 154, 2],
        [1498, 214, 2],
      ]
        .map(([x, y, n]) =>
          act(
            'light',
            Array.from({ length: n * 3 }, (_, i) => r('glow', x + (i % n) * 18, y + ((i / n) | 0) * 26, 9, 13)).join(
              '',
            ),
          ),
        )
        .join('') +
      p('b', 'M0 300h1600v200H0z') +
      `<g class="grid">${Array.from({ length: 25 }, (_, i) => `<path d="M${800 + (i - 12) * 60} 300L${800 + (i - 12) * 330} 500"/>`).join('')}${[300, 312, 330, 356, 392, 440, 496].map((y) => `<path d="M0 ${y}h1600"/>`).join('')}</g>`,
  },
  birthday: {
    top: Array.from({ length: 20 }, (_, i) => {
      const y = (x: number) => 14 + 70 * (1 - ((x - 800) / 800) ** 2);
      return act(
        'swing',
        p(
          ['one', 'two', 'three'][i % 3],
          `M${i * 80 + 8} ${y(i * 80 + 8)}L${i * 80 + 72} ${y(i * 80 + 72)}L${i * 80 + 40} ${y(i * 80 + 40) + 62}z`,
        ),
      );
    }).join(''),
    land:
      balloon(150, 150, 1.5, 'one') +
      balloon(285, 210, 1.1, 'two') +
      balloon(1430, 130, 1.5, 'three') +
      balloon(1300, 200, 1.1, 'one') +
      land(
        HILLS,
        '',
        act(
          'hop',
          put(1180, 372, 1.2, r('c', -40, -50, 80, 60, 4) + r('two', -46, -62, 92, 16, 3) + r('two', -6, -50, 12, 60)),
        ) +
          act(
            'hop',
            put(420, 372, 1, r('c', -40, -40, 80, 50, 4) + r('one', -46, -52, 92, 16, 3) + r('one', -6, -40, 12, 50)),
          ),
      ),
  },
  love: {
    sky: act('beat', put(100, 108, 2, p('disc', HEART))),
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
        .map(([x, y, s]) => r('c', x - 5 * s, y, 10 * s, 60 * s) + act('beat', put(x, y, s, p('one', HEART))))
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
      // A snowman and presents that somebody left in the snow
      act(
        'hop',
        put(
          300,
          440,
          1.15,
          o('pale', 0, -26, 30) +
            o('pale', 0, -70, 21) +
            o('hole', -7, -74, 2.6) +
            o('hole', 7, -74, 2.6) +
            p('one', 'M0-70l20 5-20 4z') +
            r('hole', -17, -94, 34, 5, 2) +
            r('hole', -11, -112, 22, 20, 2) +
            r('two', -20, -56, 40, 8, 4),
        ),
      ) +
        act(
          'hop',
          put(
            1240,
            436,
            1,
            r('one', -34, -44, 68, 48, 4) + r('three', -5, -44, 10, 48) + r('three', -38, -54, 76, 13, 3),
          ),
        ) +
        act(
          'hop',
          put(
            1320,
            444,
            0.75,
            r('two', -34, -44, 68, 48, 4) + r('three', -5, -44, 10, 48) + r('three', -38, -54, 76, 13, 3),
          ),
        ),
    ),
  },
  halloween: {
    sky: MOON,
    land: land(
      HILLS,
      act(
        'light',
        put(
          1290,
          235,
          1.1,
          p('b', 'M-90 20v-110l-14 6 54-70 34 40v-60l30-40 30 40v100l26-20 40 50-12-2v80z') +
            r('glow', -50, -70, 18, 26) +
            r('glow', 6, -100, 14, 24) +
            r('glow', 40, -30, 18, 24),
        ),
      ),
      act(
        'shake',
        p(
          'c',
          'M250 380c10-70-6-110-60-150 40 10 58 30 66 50 0-50-10-80-30-110 40 30 50 60 52 100 14-30 40-46 76-50-46 30-66 70-60 160z',
        ),
      ) +
        [
          [470, 372],
          [560, 384],
          [1080, 360],
        ]
          .map(([x, y]) => act('hop', p('c', `M${x} ${y}v-50a22 22 0 0 1 44 0v50z`)))
          .join('') +
        [
          [1390, 366, 1],
          [1460, 372, 0.7],
        ]
          .map(([x, y, s]) =>
            act(
              'hop',
              put(
                x,
                y,
                s,
                `<ellipse class="one" rx="44" ry="34"/>` +
                  p('hole', 'M-24-8l10-12 8 12zM6-8l10-12 8 12zM-26 6h52c-6 18-46 18-52 0z') +
                  r('b', -5, -46, 10, 16, 3),
              ),
            ),
          )
          .join(''),
    ),
  },
  spring: {
    sky: act('spin', o('disc', 100, 100, 92)),
    land: land(
      HILLS,
      '',
      '',
      [60, 150, 230, 330, 420, 1130, 1230, 1330, 1420, 1530]
        .map((x, i) => flower(x, 380 + (i % 3) * 14, 1 + (i % 2) * 0.4, ['one', 'two', 'three'][i % 3]))
        .join('') +
        (
          [
            [290, 440, 'one'],
            [1290, 430, 'two'],
            [1480, 440, 'three'],
          ] as const
        )
          .map(([x, y, c]) => act('hop', `<ellipse class="${c}" cx="${x}" cy="${y}" rx="20" ry="27"/>`))
          .join(''),
    ),
  },
  thanks: {
    sky: act(
      'spin',
      Array.from(
        { length: 12 },
        (_, i) => `<path class="ray" d="M94 6L106 6 101 60 99 60z" transform="rotate(${i * 30} 100 100)"/>`,
      ).join('') + o('disc', 100, 100, 58),
    ),
    land: land(
      HILLS,
      '',
      '',
      [70, 170, 250, 350, 1210, 1310, 1400, 1500]
        .map((x, i) =>
          act(
            'shake',
            put(
              x,
              390 + (i % 3) * 12,
              0.8 + (i % 2) * 0.3,
              r('c', -2, 0, 4, 70) +
                p(['one', 'two'][i % 2], 'M0 10c-26 0-26-34-22-50l11 14L0-46l11 20 11-14c4 16 4 50-22 50z'),
            ),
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
          act(
            'toss',
            put(
              x,
              330,
              1.5,
              p('one', 'M0-60L90-26 0 8l-90-34z') +
                p('c', 'M-50-6v32c20 20 80 20 100 0V-6L0 12z') +
                p('string', 'M84-26v50'),
            ),
          ),
        )
        .join(''),
    ),
  },
};
const house = (x: number, y: number, s: number, w: number, tall: number, c: string, roof: string, lit: number[][]) =>
  act(
    'light',
    put(
      x,
      y,
      s,
      r(c, -w / 2, -tall, w, tall + 60) +
        p(roof, `M${-w / 2 - 14} ${-tall}L0 ${-tall - w * 0.55}L${w / 2 + 14} ${-tall}z`) +
        r(roof, w / 4, -tall - w * 0.5, 14, 34) +
        lit
          .map(([a, b]) => r('glow', a - 10, b, 20, 26, 2) + p('bars', `M${a} ${b}v26M${a - 10} ${b + 13}h20`))
          .join('') +
        r('hole', -10, -38, 22, 38, 3),
    ),
  );
const cloud = (x: number, y: number, s: number, c: string) =>
  act('rain', put(x, y, s, p(c, 'M-70 20a26 26 0 0 1 6-51 38 38 0 0 1 72-8 30 30 0 0 1 52 22 20 20 0 0 1 4 37z')));
Object.assign(SCENES, {
  wedding: {
    sky: act(
      'swing',
      '<g class="bands"><circle cx="72" cy="112" r="56"/><circle cx="130" cy="112" r="56"/></g>' +
        p('disc', 'M118 30h24l12 14-24 24-24-24z'),
    ),
    stars: 34,
    land: land(
      HILLS,
      // A church on the hill, and two trees like clouds
      act(
        'light',
        put(
          1270,
          262,
          1.2,
          r('b', -70, -70, 110, 90) +
            p('b', 'M-82-70l67-48 67 48z') +
            r('b', 34, -130, 44, 150) +
            p('b', 'M28-130l28-62 28 62z') +
            r('b', 54, -214, 4, 26) +
            r('b', 47, -207, 18, 4) +
            r('glow', -52, -46, 14, 30, 7) +
            r('glow', -22, -46, 14, 30, 7) +
            r('glow', 49, -108, 14, 26, 7),
        ),
      ),
      [
        [210, 372, 1.1],
        [340, 390, 0.8],
        [1450, 372, 1],
      ]
        .map(([x, y, s]) =>
          act(
            'shake',
            put(x, y, s, r('c', -5, -40, 10, 70) + o('c', 0, -66, 40) + o('c', -28, -48, 26) + o('c', 28, -48, 26)),
          ),
        )
        .join(''),
      // An arch of flowers
      act(
        'shake',
        put(
          300,
          452,
          1,
          p('string', 'M-70 0v-90a70 70 0 0 1 140 0V0', 'style="stroke-width:7"') +
            Array.from({ length: 11 }, (_, i) => {
              const a = Math.PI * (1 + i / 10);
              return o(['one', 'two', 'three'][i % 3], Math.cos(a) * 70, -90 + Math.sin(a) * 70, 11 + (i % 2) * 4);
            }).join(''),
        ),
      ),
    ),
  },
  anniversary: {
    sky: act('beat', o('disc', 100, 100, 92) + p('hole', HEART, 'transform="translate(100 108) scale(1.15)"')),
    stars: 60,
    land: land(
      PEAKS,
      '',
      // A string of lamps between two posts
      r('c', 150, 270, 9, 170) +
        r('c', 1441, 270, 9, 170) +
        p('string', 'M155 276Q470 400 800 372T1445 276') +
        act(
          'light',
          Array.from({ length: 13 }, (_, i) => {
            const t = (i + 1) / 14,
              x = 155 + t * 1290,
              y = 276 + 104 * Math.sin(Math.PI * t) + 2;
            return o('glow', x, y + 9, 8);
          }).join(''),
        ),
      // Two on a bench
      act(
        'beat',
        put(
          1240,
          432,
          1.2,
          r('b', -62, -8, 124, 8, 3) +
            r('b', -62, -34, 124, 8, 3) +
            r('b', -54, 0, 7, 24) +
            r('b', 47, 0, 7, 24) +
            o('one', -16, -58, 13) +
            p('one', 'M-36-4v-22a20 20 0 0 1 38 0V-4z') +
            o('two', 14, -62, 13) +
            p('two', 'M-4-4v-26a20 20 0 0 1 40 0V-4z'),
        ),
      ),
    ),
  },
  baby: {
    sky: act(
      'swing',
      p('disc', 'M128 14a88 88 0 1 0 58 122A74 74 0 0 1 128 14z') +
        p('glow', 'M150 60l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z'),
    ),
    stars: 50,
    top: cloud(250, 150, 1.5, 'b') + cloud(700, 90, 1, 'b') + cloud(1240, 170, 1.7, 'b'),
    land:
      land(
        HILLS,
        '',
        [
          [220, 372, 1],
          [330, 386, 0.8],
        ]
          .map(([x, y, s], i) =>
            act(
              'hop',
              put(
                x,
                y,
                s,
                r(['one', 'two'][i], -34, -48, 68, 68, 8) +
                  p(
                    'hole',
                    i ? 'M-16 4l16-40 16 40h-10l-3-9h-8l-3 9z' : HEART,
                    i ? '' : 'transform="translate(0 -14) scale(.5)"',
                  ),
              ),
            ),
          )
          .join(''),
      ) +
      // A stork with its bundle
      act(
        'fly',
        put(
          1130,
          165,
          1.15,
          p('string', 'M-60 16l-70 14M-56 22l-66 20', 'style="stroke-width:4"') +
            p('c', 'M-26 0c-30-24-46-60-44-98 30 12 62 48 72 90z') +
            p(
              'pale',
              'M-92 6c30-22 84-34 122-14 20-12 34-34 58-34a15 15 0 0 1 4 29c-22 4-34 36-64 44-40 10-92-4-120-25z',
            ) +
            p('pale', 'M-22 2c-10-42 4-84 40-112 6 34 20 70 14 112z') +
            p('b', 'M-22 2c-6-26-3-52 8-74l8 74z') +
            p('one', 'M98-38l50 16-54 4z') +
            o('hole', 88, -30, 3) +
            p('string', 'M142-22l-14 30M142-22l14 30', 'style="stroke-width:3"') +
            p('two', 'M118 6h48c12 44-60 44-48 0z') +
            put(142, 24, 0.24, p('hole', HEART)),
        ),
      ),
  },
  parents: {
    sky: act('spin', o('disc', 100, 100, 86) + p('hole', HEART, 'transform="translate(100 106) scale(.6)"')),
    land: land(
      HILLS,
      '',
      // An old tree with hearts for leaves, and a swing
      act(
        'shake',
        put(
          1290,
          392,
          1.25,
          p('c', 'M-20 40c10-60 8-110-4-150h48c-12 40-14 90-4 150z') +
            o('b', 0, -170, 92) +
            o('b', -72, -128, 58) +
            o('b', 78, -128, 60) +
            [
              [-70, -150],
              [-20, -220],
              [40, -190],
              [90, -140],
              [4, -150],
              [-50, -100],
              [60, -98],
            ]
              .map(([x, y], i) => put(x, y, 0.42, p(['one', 'two', 'three'][i % 3], HEART)))
              .join(''),
        ),
      ) +
        act(
          'swing',
          put(
            1290,
            392,
            1.25,
            p('string', 'M92-80v64M128-84v68', 'style="stroke-width:4"') + r('one', 82, -18, 56, 9, 3),
          ),
        ),
      // Flowers in a mug
      act(
        'shake',
        put(
          330,
          450,
          1.1,
          flower(-22, -96, 1.1, 'one') +
            flower(20, -108, 1.2, 'two') +
            flower(0, -78, 0.9, 'three') +
            r('b', -40, -52, 80, 62, 8) +
            p('string', 'M40-40c34-4 34 40 0 36', 'style="stroke-width:8"') +
            put(0, -22, 0.5, p('one', HEART)),
        ),
      ),
    ),
  },
  home: {
    sky: act(
      'swing',
      '<path class="disc" d="M100 8a46 46 0 0 0-13 90v72l13 16 24-20-12-12 14-14-13-13V98a46 46 0 0 0-13-90z"/>' +
        o('hole', 100, 46, 15),
    ),
    stars: 46,
    // The two small ones stand behind the first hill.
    land:
      house(1010, 262, 0.7, 90, 80, 'b', 'c', [
        [-20, -62],
        [22, -62],
      ]) +
      house(560, 236, 0.6, 90, 70, 'b', 'c', [
        [-20, -56],
        [22, -56],
      ]) +
      land(
        HILLS,
        '',
        house(1300, 392, 1.35, 130, 112, 'c', 'b', [
          [-36, -92],
          [36, -92],
          [38, -44],
        ]) +
          house(1500, 384, 1, 100, 120, 'c', 'b', [
            [-22, -100],
            [24, -100],
            [28, -52],
          ]) +
          fir(1160, 400, 0.9, 'c'),
        // Boxes that nobody has unpacked yet
        (
          [
            [250, 446, 1.1, 'one'],
            [340, 454, 0.8, 'two'],
            [262, 380, 0.75, 'three'],
          ] as const
        )
          .map(([x, y, s, c]) =>
            act('hop', put(x, y, s, r(c, -36, -58, 72, 62, 3) + r('hole', -7, -58, 14, 24) + r('b', -36, -58, 72, 4))),
          )
          .join(''),
      ),
  },
});
const svg = (box: string, how: string, inner: string, name: string) =>
  `<svg class="${name}" viewBox="${box}" preserveAspectRatio="${how}">${inner}</svg>`;
// The same stars every time, spread by the golden ratio.
const stars = (n: number) =>
  Array.from({ length: n }, (_, i) =>
    o('star', ((i * 0.618034) % 1) * 1600, ((i * 0.754878) % 1) * 620, 1 + (i % 4) * 0.6),
  ).join('');
export function scene(theme: string) {
  const s = SCENES[theme],
    e = h('div', { className: 'place' });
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
