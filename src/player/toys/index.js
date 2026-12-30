import { h } from '../../shared/dom.js';
import { tr } from '../../shared/i18n.js';
import { empty } from '../../shared/lively.js';
import { S, save, HITS, hit, total, next, needs, line } from '../state.js';
import { road } from '../road.js';
import { pause, paused } from '../loop.js';
import * as toy from './engine.js';
// In every landscape something sleeps that can be played with. Nothing on the page says so. It moves a little now and
// then, and whoever clicks it wakes it up: the page fades away, and it comes back when nobody plays any more.
// Five hits give a hundredth of the points for the last reward each. After that the world itself shows that it is over.
const GAMES = {
  neutral: () => import('./midnight.js'),
  paper: () => import('./paper.js'),
  arcade: () => import('./arcade.js'),
  birthday: () => import('./birthday.js'),
  love: () => import('./love.js'),
  christmas: () => import('./christmas.js'),
  halloween: () => import('./halloween.js'),
  spring: () => import('./spring.js'),
  thanks: () => import('./thanks.js'),
  graduation: () => import('./graduation.js'),
  wedding: () => import('./wedding.js'),
  anniversary: () => import('./anniversary.js'),
  baby: () => import('./baby.js'),
  parents: () => import('./parents.js'),
  home: () => import('./home.js'),
};
// The things in the landscape that a game draws itself, so that nothing stands there twice
const ALL = '[data-act]',
  OWN = {
    neutral: '[data-act]:not([data-act=shake])',
    christmas: '[data-act=hop]',
    paper: '[data-act]:not([data-act=swing]), .string',
    birthday: '[data-act=hop]',
    love: `${ALL}, rect.c`,
    halloween: '[data-act]:has(ellipse)',
    spring: ALL,
    thanks: ALL,
    graduation: ALL,
    wedding: '[data-act=light], [data-act]:has(.string)',
    anniversary: `${ALL}, rect.c, .string`,
    baby: ALL,
    parents: ALL,
    home: '[data-act=hop], [data-act=light]',
  };
const app = document.getElementById('app'),
  body = document.body,
  // Back in the creator or on the start page the landscape is an ordinary one again.
  over = () => !!app.querySelector('.steps, .welcome'),
  there = () => (always ? !over() : !!app.querySelector('.games'));
let scene,
  always = false,
  stopped = false,
  run,
  dock,
  made = 0;

function clear() {
  // Whoever clears draws the page as well.
  made = 0;
  toy.unmount();
  scene?.classList.remove('lively');
  scene?.querySelectorAll('.toyed').forEach((e) => e.classList.remove('toyed'));
  scene = null;
}
// The bar with the points stays in sight while the page is gone.
function raise() {
  const way = road(total()),
    pts = h('p');
  dock = h('div', { className: 'toy-bar', ariaHidden: 'true' }, way, pts);
  dock.show = (n) => {
    const now = next();
    way.fill(n);
    pts.textContent = now ? tr` ${n} of ${needs(now)} points`.trim() : '';
  };
  dock.show(total());
  body.append(dock);
}
// `redraw` draws the page with the games again, with the points that came in. The present to try from the start page has
// a single game and hardly ever that page, so there it can be woken `everywhere`, also behind the game.
export async function toys(redraw, everywhere = false) {
  always = everywhere;
  const place = document.getElementById('scene'),
    get = GAMES[place?.dataset.of];
  if (scene === place && run === S.run) return;
  clear();
  scene = place;
  run = S.run;
  // Behind a picture of the giver's own there is nothing to play with.
  if (!get) return;
  const { default: game } = await get();
  if (scene !== place || run !== S.run || !place.isConnected) return;
  place.classList.add('lively');
  const own = OWN[place.dataset.of];
  if (own) place.querySelectorAll(`:is(.land, .sky) :is(${own})`).forEach((e) => e.classList.add('toyed'));
  if (place.dataset.of !== 'baby') place.querySelectorAll('.sky .toyed').forEach((e) => e.classList.remove('toyed'));
  toy.mount(game, place, S.toys || 0, {
    each: hit(),
    there,
    over,
    clear,
    hit(n) {
      // Another tab may have been further. No more than five ever count.
      S.toys = Math.min(HITS, Math.max(S.toys || 0, n));
      save();
      made++;
    },
    // The points are at the bar, except for `left` that are still on their way.
    landed: (left) => dock?.show(total() - left * hit()),
    goal() {
      const r = dock?.querySelector('.bar').getBoundingClientRect(),
        most = Math.max(...line().map(needs));
      return r ? [r.x + r.width * (next() ? Math.min(1, total() / most) : 1), r.y + r.height / 2] : [0, 0];
    },
    woke(on) {
      body.classList.toggle('toying', on);
      app.inert = on;
      // The clock of a game that it was woken behind waits.
      if (on) {
        stopped = !paused();
        if (stopped) pause(true);
      } else if (stopped) {
        stopped = false;
        pause(false);
      }
      dock?.remove();
      dock = null;
      if (on) {
        from = scrollY;
        raise();
      } else if (made) {
        made = 0;
        if (there()) redraw();
      }
    },
  });
}
let from = 0;
// All of it listens before anybody else does. What belongs to a game that is awake never reaches the page behind it.
const on = (kind, f) =>
  addEventListener(
    kind,
    (e) => {
      if (!toy.playing()) return;
      e.stopPropagation();
      f?.(e);
    },
    { capture: true, passive: false },
  );
on('pointerdown', toy.down);
on('pointermove', toy.moved);
on('pointerup', toy.up);
on('pointercancel', toy.lose);
on('contextmenu', (e) => e.preventDefault());
on('keydown', toy.key);
on('keyup', toy.keyUp);
on('click');
on('dblclick');
// Whoever scrolls wants the page back.
addEventListener('scroll', () => toy.playing() && Math.abs(scrollY - from) > 4 && toy.doze(), { passive: true });
addEventListener('blur', () => toy.playing() && toy.lose());
addEventListener('resize', toy.resized);
// Asleep, it only hears a tap on empty space, right where it lies. The map covers the landscape.
const near = (e) => there() && !e.target.closest?.('.trail') && empty(e.target) && toy.touches(e);
// Not on `click`, because Safari on a phone doesn't send one for empty space. A finger that scrolls ends in pointercancel.
let press;
addEventListener(
  'pointerdown',
  (e) => (press = e.isPrimary && !e.button && !toy.playing() && near(e) ? e : null),
  true,
);
addEventListener(
  'pointerup',
  (e) => {
    const p = press;
    press = null;
    if (!p || p.pointerId !== e.pointerId || toy.playing() || !near(e)) return;
    if (Math.hypot(e.clientX - p.clientX, e.clientY - p.clientY) > 12) return;
    e.stopPropagation();
    toy.begin(e);
  },
  true,
);
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && !toy.playing() && near(e)) toy.hover(e);
});
