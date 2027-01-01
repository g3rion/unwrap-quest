import type { Style } from './types.ts';
import { ART, artUrl } from './art.ts';
import { h } from './dom.ts';
import { scene } from './scene.ts';
import { tintOf, backOf, shades, cover } from './own.ts';
// An occasion sets the colours (see style.css), the place behind the page (see scene.ts), what drifts down it, and the texts a new gift starts with.
export type Theme = {
  name: string;
  title: string;
  intro: string;
  fall?: string[];
  confetti?: string[];
  snow?: boolean;
  tint?: string;
};
export const THEMES: Record<string, Theme> = {
  neutral: {
    name: 'Midnight',
    title: 'Something is hidden here',
    intro: 'Play small games, collect points and open what’s inside.',
    fall: ['✦', '·', '·'],
    tint: '#f2c14e',
  },
  paper: {
    name: 'Paper, light',
    title: 'Something is hidden here',
    intro: 'Play small games, collect points and open what’s inside.',
  },
  arcade: {
    name: 'Arcade',
    title: 'Insert coin',
    intro: 'Beat the games, bank the points, take the loot.',
    fall: ['▪', '▫', '✦'],
    tint: '#38f5d0',
  },
  birthday: {
    name: 'Birthday',
    title: 'Happy birthday!',
    intro: 'Your presents are locked. Play for points to open them.',
    confetti: ['#ff8fab', '#ffd166', '#7bdff2', '#b8f2a5'],
  },
  love: {
    name: 'For someone you love',
    title: 'This one is for you',
    intro: 'A few games stand between you and a little something from me.',
    fall: ['♥', '♡'],
    tint: '#ff7a9c',
  },
  christmas: {
    name: 'Christmas',
    title: 'Merry Christmas!',
    intro: 'Play the games, light up the string, open your presents.',
    snow: true,
  },
  halloween: {
    name: 'Halloween',
    title: 'Trick or treat?',
    intro: 'The treats are locked away. Win the games to get them out.',
    fall: ['Bat', 'Cobweb'],
    tint: '#ff9a3c',
  },
  spring: {
    name: 'Easter and spring',
    title: 'The hunt is on',
    intro: 'Something is hidden in the grass. Collect points to find it.',
    fall: ['Blossom', 'Flower'],
    tint: '#ffffff',
  },
  thanks: {
    name: 'Thank you',
    title: 'Thank you!',
    intro: 'You did something kind, so here is something for you. Play for points to open it.',
    fall: ['♥', '✿'],
    tint: '#ffb48a',
  },
  graduation: {
    name: 'Well done',
    title: 'You did it!',
    intro: 'One last test, and this one is fun. Win points to open your reward.',
    confetti: ['#f7d774', '#ffffff', '#9db7ff'],
  },
  wedding: {
    name: 'Wedding',
    title: 'To the two of you!',
    intro: 'The rings are on, the cake is cut. Now play together for your present.',
    confetti: ['#fff4e2', '#e8cd97', '#f3c6cf'],
  },
  anniversary: {
    name: 'Anniversary',
    title: 'Another year of us',
    intro: 'We’ve come a long way together. A few games, and there’s something waiting at the end.',
    fall: ['✦', '♥', '·'],
    tint: '#f0b58d',
  },
  baby: {
    name: 'New baby',
    title: 'Welcome, little one!',
    intro: 'Somebody very small has arrived. Play in a quiet moment, and a present is yours.',
    fall: ['☁', '★', '·'],
    tint: '#ffe08a',
  },
  parents: {
    name: 'Mother’s and Father’s Day',
    title: 'For the best one there is',
    intro: 'You’ve always had time to play with me. Today it’s your turn.',
    fall: ['♥', '❀'],
    tint: '#ffb27a',
  },
  home: {
    name: 'New home',
    title: 'Welcome home!',
    intro: 'The boxes can wait a little. Play, and there’s something for the new place.',
    fall: ['✦', '·', '·'],
    tint: '#ffc56b',
  },
};
let stop = () => {};
// The place behind the page: the one of the look, or the giver's own picture.
export function behind(id: string, own?: Partial<Style> | null) {
  const back = backOf(own);
  if (!back) return scene(id);
  const img = h('img', { alt: '' }),
    e = h('div', { className: 'place mine' }, img);
  e.dataset.of = 'own' + back.length + back.slice(-24);
  e.setAttribute('aria-hidden', 'true');
  img.src = back;
  img.decode().then(
    () => {
      const css = getComputedStyle(e),
        color = (v: string) => {
          const c = h('canvas', { width: 1, height: 1 }).getContext('2d')!;
          c.fillStyle = css.getPropertyValue(v).trim();
          c.fillRect(0, 0, 1, 1);
          return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3);
        };
      e.style.setProperty('--veil', Math.round(cover(img, color('--bg'), color('--mut')) * 100) + '%');
    },
    () => {},
  );
  return e;
}
export const paint = (e: HTMLElement, own?: Partial<Style> | null) => {
  const tint = tintOf(own),
    c = (tint && shades(tint)) as ReturnType<typeof shades>;
  for (const [k, v] of [
    ['--hot', c.hot],
    ['--hot-ink', c.ink],
  ])
    tint ? e.style.setProperty(k, v) : e.style.removeProperty(k);
};
// `own` is a gift, or a draft of one: it can make everything a bit bigger, for children, and bring a colour and a picture.
export function setTheme(id: string, own: Partial<Style> = {}) {
  const { kids = false } = own;
  document.body.classList.toggle('kids', kids);
  stop();
  if (!THEMES[id]) id = 'neutral';
  const t = THEMES[id];
  document.body.dataset.theme = id;
  paint(document.body, own);
  const tint = tintOf(own),
    place = backOf(own) ? 'own' + own.back!.length + own.back!.slice(-24) : id;
  const old = document.getElementById('scene');
  if (old && old.dataset.of !== place) {
    // The old place fades away over the new one, and the colours follow (see .turning in style.css).
    old.removeAttribute('id');
    document.body.classList.add('turning');
    setTimeout(() => {
      old.remove();
      document.body.classList.remove('turning');
    }, 600);
  }
  if (old?.dataset.of !== place) {
    const now = behind(id, own);
    now.id = 'scene';
    document.body.prepend(now);
  }
  const kinds = t.fall || t.confetti || (t.snow && ['#eaf0e8']);
  if (!kinds || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = h('canvas', { id: 'fall' }),
    x = c.getContext('2d')!;
  c.setAttribute('aria-hidden', 'true');
  document.getElementById('scene')!.after(c);
  const size = () => {
    // Setting the size wipes the canvas, so only when it has really changed.
    if (c.width === c.offsetWidth && c.height === c.offsetHeight) return;
    c.width = c.offsetWidth;
    c.height = c.offsetHeight;
  };
  size();
  addEventListener('resize', size);
  let live = true;
  stop = () => {
    live = false;
    removeEventListener('resize', size);
    c.remove();
    stop = () => {};
  };
  const f = Array.from({ length: t.snow ? 45 : t.confetti ? 26 : 14 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.8 + Math.random() * 1.7,
    s: 0.00025 + Math.random() * 0.0005,
    p: Math.random() * 6,
    c: kinds[i % kinds.length],
  }));
  const pics = Object.fromEntries(
    kinds.filter((k) => Object.hasOwn(ART, k)).map((k) => [k, h('img', { src: artUrl(k) })]),
  );
  (function draw() {
    if (!live) return;
    if (!document.hidden) {
      x.clearRect(0, 0, c.width, c.height);
      x.globalAlpha = 0.34;
      for (const k of f) {
        k.y += k.s;
        if (k.y > 1.02) {
          k.y = -0.02;
          k.x = Math.random();
        }
        const px = (k.x + Math.sin(k.y * 9 + k.p) * 0.012) * c.width,
          py = k.y * c.height;
        if (t.fall) {
          if (pics[k.c]) {
            const q = 12 + k.r * 7;
            if (pics[k.c].complete) x.drawImage(pics[k.c], px, py - q, q, q);
            continue;
          }
          x.fillStyle = tint || t.tint!;
          x.font = `${10 + k.r * 5}px sans-serif`;
          x.fillText(k.c, px, py);
          continue;
        }
        x.fillStyle = k.c;
        x.beginPath();
        if (t.snow) x.arc(px, py, k.r, 0, 7);
        else x.ellipse(px, py, 5, 3 * Math.abs(Math.sin(k.y * 40 + k.p)) + 0.5, k.p + k.y * 12, 0, 7);
        x.fill();
      }
    }
    requestAnimationFrame(draw);
  })();
}
