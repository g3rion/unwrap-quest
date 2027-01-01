// The living picture behind the start page, and behind the glass of a gift that isn't open yet. The scenes take turns, and
// each of them looks different through the year and the day.
import { stage, drawBits, clearBits, spark, deal } from './stage.ts';
import { LOOKS, TIMES, seasonOf, quarterOf, timeOf } from './season.ts';
import type { Season, Hour } from './season.ts';
import { mix, clamp } from './paint.ts';
import { valley } from './valley.ts';
import { heap } from './heap.ts';
import { stars } from './stars.ts';
import { city } from './city.ts';
import { sea } from './sea.ts';
import { roomScene as room } from './room.ts';
import { factory } from './factory.ts';
import { water } from './pond.ts';
const SCENES: Record<string, Scene> = { valley, heap, stars, city, sea, room, factory, pond: water },
  still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// What a scene has to know. `size` puts everything in its place again, and without it the background alone is drawn anew.
type Scene = {
  bright?: boolean;
  trail?: boolean;
  settles?: boolean;
  start(): void;
  size?(first?: boolean): void;
  paint?(): void;
  turned(): void;
  hit(): unknown;
  press(): void;
  release?(): void;
  draw(dt: number): void;
};
type Wish = { home?: Element; season?: Season; time?: Hour; scene?: string; plain?: boolean; fresh?: boolean };
let canvas: HTMLCanvasElement | null,
  home: Element | undefined,
  scene: Scene,
  wanted: MutationObserver,
  last: number,
  slow: number,
  seen: number,
  rest: number,
  stuck: number,
  away: boolean,
  tick: number,
  pause: ReturnType<typeof setTimeout>,
  before: { slow: number; density: number } | null,
  enough: boolean,
  old: { c: HTMLCanvasElement; t: number } | null;

// For trying things out: ?look=halloween,night,valley
const asked = () => (new URLSearchParams(location.search).get('look') || '').split(',');
const pick = (options: object) => asked().find((k) => options[k as never]);

export const NAMES = Object.keys(SCENES);
// Without `home` it's the picture of the start page. With it, it lives in that element for as long as the element does.
export function show(only: Wish = {}) {
  if (canvas?.isConnected && !only.fresh && home === only.home) return measure();
  hide();
  home = only.home;
  const date = new Date(),
    season = (only.season || pick(LOOKS) || (only.plain ? quarterOf : seasonOf)(date)) as Season;
  stage.season = season;
  stage.look = LOOKS[season];
  stage.time = (only.time || pick(TIMES) || timeOf(date, season)) as Hour;
  scene = SCENES[only.scene || pick(SCENES) || deal('scene', NAMES)];
  canvas = document.createElement('canvas');
  canvas.id = 'live';
  canvas.setAttribute('aria-hidden', 'true');
  home ? home.prepend(canvas) : document.body.append(canvas);
  light();
  stage.x = canvas.getContext('2d')!;
  stage.now = 0;
  clearBits();
  seen = slow = rest = stuck = 0;
  away = false;
  before = old = null;
  enough = false;
  stage.density = Math.min(devicePixelRatio || 1, 2);
  size(true);
  scene.start();
  // Without motion the presents have to be down already.
  if (still && scene.settles) for (let i = 0; i < 160; i++) draw(0.04);
  listen(addEventListener);
  // The picture belongs to the start page. When another screen takes its place, it goes.
  wanted = new MutationObserver(() => (home ? home.isConnected : document.querySelector('#app .doors')) || hide());
  wanted.observe(document.getElementById('app')!, { childList: true, subtree: !!home });
  if (!still) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
  last = performance.now();
  frame(last);
}
export function hide() {
  if (!canvas) return;
  const old = canvas;
  canvas = null;
  cancelAnimationFrame(tick);
  clearTimeout(pause);
  wanted.disconnect();
  listen(removeEventListener);
  document.body.style.cursor = '';
  delete document.body.dataset.sky;
  if (still || home) return old.remove();
  old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).onfinish = () => old.remove();
}
// One picture to keep, for the jigsaw: a scene that has been moving for a while, as a data: address.
export function snap({
  scene: name,
  season,
  time,
  w,
  h,
}: {
  scene: string;
  season: Season;
  time: Hour;
  w: number;
  h: number;
}) {
  hide();
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  Object.assign(stage, { season, look: LOOKS[season], time, now: 0, x: c.getContext('2d'), density: 1 });
  Object.assign(stage, { W: w, H: h, phone: w < 700, words: null, blocks: [] });
  Object.assign(stage.mouse, { x: -999, y: -999 });
  clearBits();
  scene = SCENES[name];
  scene.start();
  for (let i = 0; i < 90; i++) scene.draw(0.04);
  return c.toDataURL('image/jpeg', 0.9);
}
function size(first?: boolean) {
  const { density: d } = stage;
  stage.W = canvas!.offsetWidth || innerWidth;
  stage.H = canvas!.offsetHeight || innerHeight;
  stage.phone = stage.W < 700;
  canvas!.width = stage.W * d;
  canvas!.height = stage.H * d;
  measure();
  if (!first) (scene.size || scene.paint)!.call(scene);
}
// Presents can lie on the tiles and on whatever else is on the page.
function measure() {
  const box = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { l: r.left, t: r.top, r: r.right, b: r.bottom };
    },
    doors = document.querySelector('#app .doors'),
    until = home && document.querySelector('#app .until'),
    intro = document.querySelector('#app .intro');
  stage.blocks = [];
  stage.words = null;
  if (intro) {
    const b = box(intro),
      top = document.querySelector('#app .welcome .brand, #app .welcome h1');
    stage.words = { ...b, t: top ? box(top).t : b.t };
  }
  if (until && !stage.phone) return stage.blocks.push(box(until));
  if (!doors || stage.phone) return;
  const edges = [...doors.querySelectorAll('.door')].map(box);
  if (!edges.length) return;
  stage.blocks.push({
    l: Math.min(...edges.map((e) => e.l)),
    r: Math.max(...edges.map((e) => e.r)),
    t: intro ? box(intro).t : edges[0].t,
    b: Math.max(...edges.map((e) => e.b)),
  });
  for (const e of document.querySelectorAll('#app .welcome > :is(.ways, .row)')) {
    const b = box(e);
    if (b.b - b.t > 6 && b.r - b.l < stage.W * 0.7) stage.blocks.push(b);
  }
}
function frame(t: number) {
  const dt = Math.min(0.04, Math.max(0.001, (t - last) / 1000));
  // A computer that can't keep up gets a coarser picture instead of a slow one. Time in another tab doesn't count.
  const took = away ? 0 : Math.min(1500, t - last - rest);
  away = false;
  stuck = took > 400 ? stuck + 1 : 0;
  if ((seen += took) > 1000) {
    slow = mix(slow || 16, took, 1 - Math.exp(-took / 320));
    // When that didn't help, the screen itself is slow, and the picture gets its detail back.
    if (before && seen > 2000) {
      if (slow < 60 && slow > before.slow * 0.85) {
        stage.density = before.density;
        size();
        enough = true;
      }
      before = null;
    } else if (!before && !enough && seen > 1600 && slow > 27 && stage.density > 0.75) {
      before = { slow, density: stage.density };
      stage.density = Math.max(0.75, stage.density * (slow > 60 ? 0 : 0.7));
      slow = seen = 0;
      size();
    }
  }
  last = t;
  draw(dt);
  if (still) return;
  // Behind the glass nothing waits for a click, so there the picture can stand still when even that is too much.
  if (home && stuck > 1) return;
  // And one that still can't gets a break after every frame, so that the page itself answers at once.
  rest = slow > 60 ? Math.min(slow, 900) : 0;
  const next = () => (tick = requestAnimationFrame(frame));
  if (rest) pause = setTimeout(next, rest);
  else next();
}
stage.turn = () => {
  const order = Object.keys(TIMES) as Hour[],
    c = document.createElement('canvas');
  c.width = canvas!.width;
  c.height = canvas!.height;
  c.getContext('2d')!.drawImage(canvas!, 0, 0);
  old = { c, t: 1 };
  stage.time = order[(order.indexOf(stage.time) + 1) % order.length];
  light();
  scene.turned();
};
// Dark words don't exist here, but over a bright sky the light ones get a stronger shadow.
const light = () => {
  if (!home) document.body.dataset.sky = stage.time !== 'night' && scene.bright ? 'day' : 'dark';
};
let since = 0;
function draw(dt: number) {
  const { mouse, view, W, H, density: d, x } = stage;
  stage.now += dt;
  if ((since += dt) > 0.4) {
    since = 0;
    measure();
  }
  const on = mouse.x > -900;
  view.x = mix(view.x, on ? clamp((mouse.x / W - 0.5) * 2, -1, 1) : 0, Math.min(1, dt * 3));
  view.y = mix(view.y, on ? clamp((mouse.y / H - 0.5) * 2, -1, 1) : 0, Math.min(1, dt * 3));
  mouse.vx *= 1 - Math.min(1, dt * 5);
  mouse.vy *= 1 - Math.min(1, dt * 5);
  x.setTransform(d, 0, 0, d, 0, 0);
  x.globalAlpha = 1;
  scene.draw(dt);
  // Another hour fades in over the one before.
  if (old && (old.t -= dt * 0.9) > 0) {
    x.globalAlpha = old.t;
    x.drawImage(old.c, 0, 0, W, H);
    x.globalAlpha = 1;
  } else old = null;
  drawBits(dt);
}
const onPage = (e: Event) =>
    (e.target as Element).closest?.(
      'a, button, input, select, textarea, summary, label, dialog, .ways, .until, polygon',
    ),
  at = (e: PointerEvent) => {
    stage.mouse.x = e.clientX;
    stage.mouse.y = e.clientY;
  };
const HANDLERS = {
  pointermove(e: PointerEvent) {
    const { mouse } = stage,
      far = mouse.x < -900 ? 0 : Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y);
    if (far) {
      mouse.vx = mix(mouse.vx, (e.clientX - mouse.x) * 60, 0.3);
      mouse.vy = mix(mouse.vy, (e.clientY - mouse.y) * 60, 0.3);
    }
    at(e);
    if (still) return;
    if (far > 5 && !onPage(e) && scene.trail) spark(mouse.x, mouse.y);
    document.body.style.cursor = !onPage(e) && scene.hit() ? 'pointer' : '';
  },
  pointerdown(e: PointerEvent) {
    if (e.button || onPage(e)) return;
    at(e);
    // Without this a throw would select the text it passes.
    if (e.pointerType === 'mouse') e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur?.();
    stage.mouse.down = true;
    scene.press();
    if (still) draw(0.001);
  },
  pointerup(e: PointerEvent) {
    stage.mouse.down = false;
    scene.release?.();
    if (e.pointerType !== 'mouse') stage.mouse.x = stage.mouse.y = -999;
  },
  pointercancel() {
    stage.mouse.down = false;
    scene.release?.();
    stage.mouse.x = stage.mouse.y = -999;
  },
  visibilitychange() {
    away = true;
  },
  resize() {
    // On phones the bars of the browser come and go while scrolling. The canvas keeps its size then (see #live).
    if (canvas!.offsetWidth === stage.W && canvas!.offsetHeight === stage.H) return measure();
    size();
    if (still || (home && stuck > 1)) draw(0.001);
  },
};
const listen = (how: (k: string, f: (e: any) => void) => void) =>
  Object.entries(HANDLERS).forEach(([k, f]) => how(k, f));
