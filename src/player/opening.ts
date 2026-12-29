import { art } from '../shared/art.ts';
import { h } from '../shared/dom.ts';
import { D } from './state.ts';
import { fx, move, calm, confetti } from './fx.ts';
// The short scene when a reward opens. Each occasion has its own thing that opens: `lid` comes off, `body` stays,
// `back` stands behind it, and `out` flies out. All drawn on a 200 by 200 sheet, with the opening at the middle.
const rect = (x: number, y: number, w: number, hh: number, fill: string, r = 4) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}" fill="${fill}"/>`;
const path = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const dot = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const present = (a: string, b: string) => ({
  body: rect(62, 112, 76, 62, a) + rect(94, 112, 12, 62, b, 0),
  lid:
    rect(56, 96, 88, 20, a) +
    rect(94, 96, 12, 20, b, 0) +
    path('M100 96c-8-18-30-20-30-8 0 9 18 9 30 8zm0 0c8-18 30-20 30-8 0 9-18 9-30 8z', b),
});
const envelope = (paper: string, edge: string, seal: string) => ({
  back: rect(48, 92, 104, 74, edge, 6),
  body: path('M48 98l52 40 52-40v62a6 6 0 0 1-6 6H54a6 6 0 0 1-6-6z', paper),
  lid: path('M48 96h104l-52 46z', edge, 'stroke="rgba(0,0,0,.18)"') + seal,
  flap: true,
});
type Scene = {
  body: string;
  lid: string;
  back?: string;
  out: string[];
  lift?: number;
  flap?: boolean;
  hinge?: boolean;
  under?: boolean;
};
const SCENES: Record<string, Scene> = {
  neutral: {
    // A padlock. The bow swings up.
    lid: '<path d="M76 104V80a24 24 0 0 1 48 0v24" fill="none" stroke="#aab4c6" stroke-width="12" stroke-linecap="round"/>',
    body: rect(58, 98, 84, 74, '#f2c14e', 12) + dot(100, 128, 9, '#3a2c08') + path('M96 130h8l4 22H92z', '#3a2c08'),
    lift: 16,
    out: ['Sparkle', 'Key', 'Star'],
  },
  paper: { ...envelope('#fffaf0', '#e6d6b8', dot(100, 134, 12, '#b5433f')), out: ['Sparkle', 'Letter', 'Star'] },
  love: {
    ...envelope(
      '#ffe3ea',
      '#f7a9bd',
      path('M100 146c-20-13-16-26-7-26 4 0 7 4 7 6 0-2 3-6 7-6 9 0 13 13-7 26z', '#d62f55'),
    ),
    out: ['Heart', 'Rose'],
  },
  arcade: {
    // A treasure chest made of squares.
    body:
      rect(52, 116, 96, 56, '#8a4f22', 0) +
      rect(52, 116, 96, 8, '#38f5d0', 0) +
      rect(92, 116, 16, 22, '#ffd94a', 0) +
      rect(96, 124, 8, 8, '#5b3210', 0),
    lid: rect(60, 80, 80, 12, '#a8642e', 0) + rect(52, 88, 96, 28, '#a8642e', 0) + rect(52, 108, 96, 8, '#38f5d0', 0),
    hinge: true,
    out: ['Coin', 'Gem', 'Star', 'Alien'],
  },
  birthday: { ...present('#ff8fab', '#ffd166'), out: ['Balloon', 'Cake', 'Sparkle', 'Star'] },
  christmas: {
    // The present slides out from under the tree first.
    ...present('#c8374a', '#f3e2b0'),
    back:
      rect(92, 150, 16, 26, '#6b4526', 0) +
      path('M100 4l34 48h-18l28 42h-22l34 58H44l34-58H56l28-42H66z', '#23714a') +
      dot(88, 48, 5, '#ffcf5c') +
      dot(114, 84, 5, '#ef6b7b') +
      dot(78, 112, 5, '#7fb4ff') +
      dot(124, 132, 5, '#ffcf5c') +
      path('M100-6l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z', '#ffd94a'),
    under: true,
    out: ['Snowflake', 'Star', 'Fir tree', 'Sparkle'],
  },
  halloween: {
    // A cauldron with a lid.
    body:
      path('M54 112h92c8 40-10 62-46 62s-54-22-46-62z', '#2b2338') +
      rect(50, 106, 100, 12, '#47395c', 6) +
      dot(76, 176, 7, '#2b2338') +
      dot(124, 176, 7, '#2b2338'),
    lid: path('M56 106c4-22 84-22 88 0z', '#5a4874') + dot(100, 86, 7, '#ff9a3c'),
    out: ['Bat', 'Pumpkin', 'Ghost', 'Candy'],
  },
  spring: {
    // An egg that cracks.
    body:
      path('M54 122l12 10 12-10 11 10 11-10 11 10 11-10 12 10 12-10c2 34-18 54-46 54s-48-20-46-54z', '#f7d774') +
      dot(84, 152, 6, '#fff') +
      dot(116, 156, 6, '#fff'),
    lid:
      path('M54 122c2-34 24-64 46-64s44 30 46 64l-12 10-12-10-11 10-11-10-11 10-11-10-12 10z', '#ffe9a3') +
      dot(100, 88, 6, '#f79ab5') +
      dot(80, 106, 5, '#8fd6de') +
      dot(121, 106, 5, '#8fd6de'),
    out: ['Chick', 'Blossom', 'Flower', 'Butterfly'],
  },
  thanks: {
    // A jar full of hearts.
    body:
      rect(60, 96, 80, 80, '#2d5a61', 16) +
      (
        [
          [80, 160, '#ff8f7a'],
          [104, 162, '#ffd0a8'],
          [122, 154, '#f2668b'],
          [90, 140, '#f2668b'],
          [114, 136, '#ff8f7a'],
          [78, 122, '#ffd0a8'],
          [100, 118, '#ff8f7a'],
          [121, 116, '#ffd0a8'],
        ] as const
      )
        .map(([x, y, c]) => path(`M${x} ${y + 8}c-14-9-11-18-5-18 3 0 5 3 5 4 0-1 2-4 5-4 6 0 9 9-5 18z`, c))
        .join('') +
      '<rect x="60" y="96" width="80" height="80" rx="16" fill="#cdeef2" fill-opacity=".14" stroke="#cdeef2" stroke-width="4"/>' +
      '<path d="M70 112v42" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>',
    lid: rect(58, 78, 84, 20, '#ffb48a', 6) + rect(58, 88, 84, 4, '#d9824f', 0),
    out: ['Heart', 'Bouquet', 'Sparkle'],
  },
  graduation: { ...present('#27407f', '#f7d774'), out: ['Graduation cap', 'Star', 'Medal', 'Sparkle'] },
};
Object.assign(SCENES, {
  wedding: {
    // A box with two rings.
    back:
      '<g fill="none" stroke-width="7"><circle cx="88" cy="104" r="20" stroke="#f0d48a"/><circle cx="114" cy="104" r="20" stroke="#fff1cf"/></g>' +
      path('M108 74h12l6 7-12 12-12-12z', '#cfeaff'),
    body: rect(52, 112, 96, 58, '#f3e4d8', 12) + rect(52, 112, 96, 10, '#d9b98a', 0) + dot(100, 146, 7, '#d9b98a'),
    lid: path('M52 114V96a30 30 0 0 1 30-26h36a30 30 0 0 1 30 26v18z', '#fbf1e8') + rect(52, 108, 96, 6, '#d9b98a', 0),
    hinge: true,
    out: ['Ring', 'Dove', 'Bouquet', 'Sparkle'],
  },
  anniversary: {
    // A bottle, and the cork flies off.
    body:
      path('M86 66h28v26c0 14 18 18 18 40v40a8 8 0 0 1-8 8H76a8 8 0 0 1-8-8v-40c0-22 18-26 18-40z', '#2c5b45') +
      rect(84, 62, 32, 20, '#e8b070', 3) +
      rect(74, 128, 52, 32, '#f7e6cf', 3) +
      path('M100 153c-15-10-12-19-5-19 3 0 5 3 5 4 0-1 2-4 5-4 7 0 10 9-5 19z', '#b03a52'),
    lid: path('M88 62V46a12 9 0 0 1 24 0v16z', '#d8b48a') + rect(86, 56, 28, 6, '#e8b070', 2),
    out: ['Toast', 'Heart', 'Sparkle', 'Rose'],
  },
  baby: {
    // A toy box with a duck looking out.
    back:
      dot(100, 98, 24, '#ffd94a') +
      dot(108, 92, 3.5, '#3a2c08') +
      path('M120 96l18 5-18 6z', '#ff9a3c') +
      dot(88, 80, 5, '#ffd94a'),
    body:
      rect(56, 112, 88, 62, '#7cc4e8', 8) +
      rect(64, 124, 22, 22, '#fff', 4) +
      rect(90, 138, 22, 22, '#ffe08a', 4) +
      rect(116, 124, 20, 20, '#ffb3c4', 4),
    lid: rect(50, 98, 100, 18, '#a8dcf4', 8) + dot(100, 96, 7, '#ffe08a'),
    out: ['Bottle', 'Teddy', 'Star', 'Baby'],
  },
  parents: {
    // A teapot.
    body:
      path('M60 122c0-14 80-14 80 0 14 30 0 52-40 52s-54-22-40-52z', '#e58a5a') +
      path('M58 132c-20-2-24-18-34-20l-2 9c10 6 14 26 36 28z', '#e58a5a') +
      '<path d="M140 126c30-6 30 34 0 32" fill="none" stroke="#e58a5a" stroke-width="9"/>' +
      path('M100 162c-22-14-17-28-8-28 5 0 8 4 8 6 0-2 3-6 8-6 9 0 14 14-8 28z', '#fff1df'),
    lid: path('M66 116c4-22 64-22 68 0z', '#c96f42') + dot(100, 92, 8, '#fff1df'),
    out: ['Coffee', 'Heart', 'Tulip', 'Sparkle'],
  },
  home: {
    // A small house. The roof comes off.
    body:
      rect(58, 112, 84, 62, '#f0dcc0', 2) +
      rect(90, 136, 22, 38, '#a65f3a', 2) +
      dot(107, 156, 2.5, '#ffe08a') +
      rect(66, 124, 18, 18, '#ffd46a', 2) +
      rect(118, 124, 18, 18, '#ffd46a', 2),
    lid: path('M46 114l54-50 54 50z', '#c8553d') + rect(120, 70, 13, 26, '#8d3b2a', 1),
    out: ['Key', 'Plant', 'House', 'Sparkle'],
  },
});
const g = (inner: string) => {
  const e = h('div', { className: 'part' });
  e.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true">${inner}</svg>`;
  return e;
};
// Plays the scene, then calls `done`. A click or a key before the lid is off opens it at once, and after that it ends the
// scene. So a double click can't run past the best part, nor land on whatever lies underneath. Without motion there's nothing to wait for.
export function opening(names: string[], done: () => void) {
  if (calm) {
    fx('key');
    return done();
  }
  const s = SCENES[D.theme] || SCENES.neutral,
    lid = g(s.lid),
    body = g(s.body),
    glow = h('div', { className: 'glow' }),
    bits = Array.from({ length: 14 }, (_, i) => h('i', {}, art(s.out[i % s.out.length]))),
    name = h('b', { textContent: names.join(', ') }),
    thing = h('div', { className: 'thing' }, s.back && !s.under ? g(s.back!) : null, glow, ...bits, body, lid),
    stage = h('div', { className: 'stage' }, s.under ? g(s.back!) : null, thing),
    veil = h('div', { className: 'veil', role: 'status' }, stage, name);
  let over = false,
    wide = 0;
  let timers: ReturnType<typeof setTimeout>[] = [];
  const at = (ms: number, f: () => void) => timers.push(setTimeout(f, ms));
  const end = () => {
    if (over) return;
    over = true;
    timers.forEach(clearTimeout);
    removeEventListener('keydown', key);
    done();
    // It fades over the page and keeps catching clicks until it is gone.
    veil.onclick = null;
    veil.animate([{ opacity: 1 }, { opacity: 0 }], 260).onfinish = () => veil.remove();
  };
  const skip = () => {
    if (over) return;
    if (wide) return performance.now() - wide > 700 && end();
    timers.forEach(clearTimeout);
    timers = [];
    burst();
  };
  const key = (e: KeyboardEvent) => {
    e.preventDefault();
    if (!e.repeat) skip();
  };
  veil.onclick = skip;
  document.body.append(veil);
  addEventListener('keydown', key);
  veil.animate([{ opacity: 0 }, { opacity: 1 }], 250);
  const late: KeyframeAnimationOptions = { fill: 'both', easing: 'cubic-bezier(.3,1.3,.5,1)' };
  if (s.under)
    move(thing, [{ transform: 'translateY(-6px) scale(.35)' }, { transform: 'translateY(24px) scale(1.05)' }], {
      ...late,
      duration: 500,
      delay: 120,
    });
  else move(thing, [{ transform: 'translateY(-260px)' }, { transform: 'none' }], { ...late, duration: 420 });
  at(600, () => {
    fx('tick');
    const turn = [0, -5, 5, -6, 6, 0].map((d) => ({ rotate: `${d}deg` }));
    move(thing, turn, 320);
  });
  const burst = () => {
    wide = performance.now();
    thing.getAnimations().forEach((a) => a.finish());
    fx('key');
    confetti(120);
    const to = s.flap
      ? [{ transform: 'none' }, { transform: 'rotateX(180deg)' }]
      : s.hinge
        ? [{ transform: 'none' }, { transform: 'translateY(-46px) rotate(-16deg)' }]
        : s.lift
          ? [{ transform: 'none' }, { transform: `translateY(-${s.lift}px) rotate(14deg)` }]
          : [
              { transform: 'none', opacity: 1 },
              { transform: 'translate(70px,-120px) rotate(70deg)', opacity: 0 },
            ];
    move(lid, to, { duration: 600, fill: 'forwards', easing: 'ease-out' });
    move(
      glow,
      [
        { opacity: 0, scale: 0.2 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 500, fill: 'forwards' },
    );
    bits.forEach((b, i) => {
      const a = (Math.PI * (i + 0.5)) / bits.length,
        r = 120 + (i % 3) * 40;
      move(
        b,
        [
          { transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { transform: `translate(${Math.cos(a) * -r}px, ${Math.sin(a) * -r}px) scale(1.2)`, opacity: 0 },
        ],
        { duration: 1100 + (i % 4) * 120, delay: (i % 5) * 40, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'both' },
      );
    });
    move(
      name,
      [
        { opacity: 0, transform: 'translateY(16px) scale(.8)' },
        { opacity: 1, transform: 'none' },
      ],
      { ...late, duration: 350, delay: 150 },
    );
    at(1500, end);
  };
  name.style.opacity = 0 as unknown as string;
  at(950, burst);
}
// The closed thing of a theme, for the screen that waits for the opening date.
export const sceneOf = (theme: string) => {
  const s = SCENES[theme] || SCENES.neutral;
  return { parts: [s.back ? g(s.back) : null, g(s.body), g(s.lid)] };
};
export const sceneNames = Object.keys(SCENES);
