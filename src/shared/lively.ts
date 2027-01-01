import { type Theme, THEMES } from './theme.ts';
import { h } from './dom.ts';
import { sign } from './art.ts';
// The things in the landscape behind the page react when somebody clicks them, like on the start page. scene.ts marks
// them with data-act. The page itself gets every click first: only one on empty space goes through to the landscape.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
  mouse = matchMedia('(hover:hover)').matches,
  EASE = 'cubic-bezier(.3,.7,.3,1)';
const rnd = (a: number, b: number) => a + Math.random() * (b - a),
  one = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const box = () => document.getElementById('scene');
// What flies off a thing on the map lies in front of the page, not behind it.
let front = false;
const air = () => {
  if (!front) return box();
  let e = document.querySelector('.place.front');
  if (!e) document.body.append((e = h('div', { className: 'place front', ariaHidden: 'true' })));
  return e;
};
const COLOURS = ['#ffd27f', '#8ee0ae', '#8fd6de', '#f0a0ac', '#c3a6f0'];
// Small pieces of what drifts down in this theme. They fly up and fall, or with `down` they just come off.
function shed(
  x: number,
  y: number,
  n: number,
  { down = false, wide = 20, what }: { down?: boolean; wide?: number; what?: string[] } = {},
) {
  const t = THEMES[document.body.dataset.theme!] || ({} as Theme),
    signs = what || t.fall || (t.snow ? ['❄', '•', '•'] : null);
  for (let i = 0; i < n; i++) {
    const e = h('i', { className: 'bit' }, signs ? sign(one(signs)) : ''),
      far = down ? rnd(-30, 30) : rnd(-110, 110),
      up = down ? 0 : rnd(40, 120),
      turn = rnd(-260, 260);
    e.style.left = x + rnd(-wide, wide) + 'px';
    e.style.top = y + rnd(-wide, wide) * 0.4 + 'px';
    if (signs) e.style.color = what ? '' : t.tint || '#eaf0e8';
    else e.style.background = one(COLOURS);
    e.style.fontSize = rnd(13, 24) + 'px';
    if (!signs) e.classList.add('paper');
    air()!.append(e);
    e.animate(
      [
        { transform: 'none', opacity: 1, easing: 'cubic-bezier(.2,.7,.5,1)' },
        {
          transform: `translate(${far * 0.6}px, ${-up}px) rotate(${turn * 0.5}deg)`,
          opacity: 1,
          offset: 0.35,
          easing: 'cubic-bezier(.5,0,.9,.6)',
        },
        { transform: `translate(${far}px, ${rnd(90, 200)}px) rotate(${turn}deg)`, opacity: 0 },
      ],
      { duration: rnd(900, 1700) },
    ).onfinish = () => e.remove();
  }
}
const sway = (a: number) => [0, a, -a * 0.8, a * 0.5, -a * 0.25, 0].map((r) => ({ transform: `rotate(${r}deg)` }));
// What each kind of thing does. `r` is its place on the screen, x and y the click.
type Thing = SVGGraphicsElement;
const ACTS: Record<string, (e: Thing, r: DOMRect, x?: number, y?: number) => void> = {
  // Trees and flowers
  shake(e: Thing, r: DOMRect) {
    e.animate(sway(7), { duration: 800, easing: 'ease-in-out' });
    shed(r.x + r.width / 2, r.y + r.height * 0.3, 7, { down: true, wide: r.width * 0.4 });
  },
  // Things that hang
  swing(e: Thing) {
    e.style.transformOrigin = '50% 0';
    e.animate(sway(16), { duration: 1300, easing: 'ease-in-out' });
  },
  hop(e: Thing, r: DOMRect) {
    e.animate(
      [
        { transform: 'scale(1.08, .86)', offset: 0.12 },
        { transform: 'translateY(-55%) scale(.95, 1.08) rotate(4deg)', offset: 0.42, easing: 'ease-in' },
        { transform: 'scale(1.1, .88)', offset: 0.7 },
        { transform: 'none' },
      ],
      { duration: 700, easing: 'ease-out' },
    );
    shed(r.x + r.width / 2, r.y + r.height * 0.3, 10);
  },
  // Up into the air, round and round, and back
  toss(e: Thing, r: DOMRect) {
    e.style.transformOrigin = '50% 50%';
    e.animate(
      [
        { transform: 'none', easing: EASE },
        { transform: 'translateY(-210%) rotate(360deg)', offset: 0.5, easing: 'cubic-bezier(.6,0,.8,.5)' },
        { transform: 'translateY(0) rotate(720deg)' },
      ],
      { duration: 1500 },
    );
    shed(r.x + r.width / 2, r.y, 8);
  },
  beat(e: Thing, r: DOMRect) {
    e.style.transformOrigin = '50% 50%';
    e.animate(
      [1, 1.16, 1, 1.1, 1].map((k) => ({ transform: `scale(${k})` })),
      { duration: 800, easing: 'ease-in-out' },
    );
    shed(r.x + r.width / 2, r.y + r.height / 2, 9);
  },
  spin(e: Thing, r: DOMRect) {
    e.style.transformOrigin = '50% 50%';
    e.animate([{ transform: 'none' }, { transform: 'rotate(380deg)', offset: 0.75 }, { transform: 'rotate(360deg)' }], {
      duration: 1500,
      easing: EASE,
    });
    shed(r.x + r.width / 2, r.y + r.height / 2, 10);
  },
  // The lights go off one after another, and on again.
  light(e: Thing, r: DOMRect, x?: number, y?: number) {
    const all = [...e.querySelectorAll('.glow')],
      near = all.find((g) => {
        const b = g.getBoundingClientRect();
        return Math.hypot(b.x + b.width / 2 - x!, b.y + b.height / 2 - y!) < Math.max(16, b.width);
      });
    if (near) near.classList.toggle('off');
    else {
      const off = all.some((g) => !g.classList.contains('off'));
      all.forEach((g, i) => setTimeout(() => g.classList.toggle('off', off), calm ? 0 : i * 110));
    }
    e.animate(sway(0.8), { duration: 420 });
  },
  pop(e: Thing, r: DOMRect) {
    e.style.transformOrigin = '50% 30%';
    e.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: 'scale(1.25)', opacity: 1, offset: 0.06 },
        { transform: 'scale(1.5)', opacity: 0, offset: 0.09 },
        { transform: 'translateY(60%) scale(0)', opacity: 0, offset: 0.6 },
        { transform: 'translateY(0) scale(1.05)', opacity: 1, offset: 0.92 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 3200, easing: 'ease-out' },
    );
    setTimeout(() => shed(r.x + r.width / 2, r.y + r.height * 0.3, 16), 180);
  },
  // Off to the right, and back in from the left
  fly(e: Thing, r: DOMRect) {
    const out = innerWidth - r.x + 60,
      back = -(r.x + r.width + 60),
      // CSS lengths inside a drawing are its own units.
      k = e.getBBox().width / r.width;
    e.animate(
      [
        { transform: 'none', easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: `translate(${out * k}px, ${-140 * k}px) rotate(-8deg)`, offset: 0.4, easing: 'step-end' },
        { transform: `translate(${back * k}px, ${-60 * k}px)`, offset: 0.41, easing: 'cubic-bezier(.1,.4,.4,1)' },
        { transform: 'none' },
      ],
      { duration: 5200 },
    );
  },
  rain(e: Thing, r: DOMRect) {
    e.style.transformOrigin = '50% 50%';
    e.animate([{ transform: 'none' }, { transform: 'scale(1.08, .9)' }, { transform: 'none' }], { duration: 500 });
    shed(r.x + r.width / 2, r.y + r.height * 0.8, 9, { down: true, wide: r.width * 0.35 });
  },
};
// A star that falls from where somebody clicked in the sky
function fall(x: number, y: number) {
  const e = h('i', { className: 'meteor' }),
    way = Math.random() < 0.5 ? -1 : 1;
  e.style.left = x + 'px';
  e.style.top = y + 'px';
  box()!.append(e);
  const turn = `rotate(${way > 0 ? 28 : 152}deg)`;
  e.animate(
    [
      { transform: `${turn} scaleX(.1)`, opacity: 1 },
      { transform: `${turn} translateX(130px) scaleX(1)`, opacity: 1, offset: 0.5 },
      { transform: `${turn} translateX(330px) scaleX(.2)`, opacity: 0 },
    ],
    { duration: 850, easing: 'ease-out' },
  ).onfinish = () => e.remove();
}
const things = () => [...document.querySelectorAll<Thing>('#scene [data-act]:not(.toyed), .trail [data-act]')];
// What lies under the pointer. The one in front wins, and a small one beats what is around it.
const at = (x: number, y: number) => {
  let best: Thing | undefined, size: number;
  for (const e of things()) {
    const r = e.getBoundingClientRect(),
      s = r.width * r.height;
    if (x < r.x || y < r.y || x > r.right || y > r.bottom || (best && s > size! * 1.6)) continue;
    [best, size] = [e, s];
  }
  return best;
};
const busy = new WeakSet<Thing>();
function act(e: Thing, x?: number, y?: number) {
  const name = e.dataset.act!;
  if (busy.has(e) || (calm && name !== 'light')) return;
  busy.add(e);
  front = !!e.closest('.trail');
  setTimeout(() => busy.delete(e), ({ fly: 5200, pop: 3200, light: 300 } as Record<string, number>)[name] || 800);
  ACTS[name](e, e.getBoundingClientRect(), x, y);
}
// Empty space, on every page that shows the landscape
export const empty = (e: Element) =>
  !document.querySelector('.welcome, body.waiting, .veil') &&
  (e === document.documentElement ||
    e === document.body ||
    e.id === 'app' ||
    e.matches?.('.games, .band, .gamegrid, .trail, .hud, #app > :is(p, h1, h2)'));
document.addEventListener('click', (x) => {
  if (!box() || !empty(x.target as Element)) return;
  const e = at(x.clientX, x.clientY);
  if (e) return act(e, x.clientX, x.clientY);
  front = !!(x.target as Element).closest('.trail');
  if (calm) return;
  if (!front && box()!.querySelector('.stars') && x.clientY < innerHeight * 0.55) fall(x.clientX, x.clientY);
  else shed(x.clientX, x.clientY, 6, { wide: 8 });
});
if (mouse) {
  let due = 0;
  addEventListener('pointermove', (x) => {
    if (due) return;
    due = requestAnimationFrame(() => {
      due = 0;
      if (!box()) return;
      const on = empty(x.target as Element) && at(x.clientX, x.clientY);
      for (const e of things()) e.classList.toggle('near', e === on);
      document.documentElement.classList.toggle('reach', !!on);
    });
  });
}
// Now and then something moves by itself on the page with the games, so that the place is alive.
if (!calm)
  setInterval(() => {
    if (document.hidden || !document.querySelector('.games')) return;
    const e = one(things().filter((e) => !['pop', 'light'].includes(e.dataset.act!)));
    if (e) act(e);
  }, 11000);
