// The living picture behind the start page. There are three scenes, one for each visit in turn, and each of them looks
// different through the year and the day.
import { stage, drawBits, clearBits, spark, deal } from './stage.js';
import { LOOKS, TIMES, seasonOf, timeOf } from './season.js';
import { mix, clamp } from './paint.js';
import { valley } from './valley.js';
import { heap } from './heap.js';
import { stars } from './stars.js';
import { city } from './city.js';
import { sea } from './sea.js';
import { roomScene as room } from './room.js';
import { factory } from './factory.js';
const SCENES = { valley, heap, stars, city, sea, room, factory },
  still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let canvas, scene, wanted, last, slow, frames, tick, before, enough, old;

// For trying things out: ?look=halloween,night,valley
const asked = () => (new URLSearchParams(location.search).get('look') || '').split(',');
const pick = (options) => asked().find((k) => options[k]);

export function show(only = {}) {
  if (canvas && !only.fresh) return measure();
  hide();
  const date = new Date(),
    season = only.season || pick(LOOKS) || seasonOf(date);
  stage.season = season;
  stage.look = LOOKS[season];
  stage.time = only.time || pick(TIMES) || timeOf(date, season);
  scene = SCENES[only.scene || pick(SCENES) || deal('scene', Object.keys(SCENES))];
  canvas = document.createElement('canvas');
  canvas.id = 'live';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  document.body.dataset.sky = light();
  stage.x = canvas.getContext('2d');
  stage.now = 0;
  clearBits();
  frames = slow = 0;
  before = old = null;
  enough = false;
  stage.density = Math.min(devicePixelRatio || 1, 2);
  size(true);
  scene.start();
  listen(addEventListener);
  // The picture belongs to the start page. When another screen takes its place, it goes.
  wanted = new MutationObserver(() => document.querySelector('#app .doors') || hide());
  wanted.observe(document.getElementById('app'), { childList: true });
  if (!still) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
  last = performance.now();
  frame(last);
}
export function hide() {
  if (!canvas) return;
  const old = canvas;
  canvas = null;
  cancelAnimationFrame(tick);
  wanted.disconnect();
  listen(removeEventListener);
  document.body.style.cursor = '';
  delete document.body.dataset.sky;
  if (still) return old.remove();
  old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).onfinish = () => old.remove();
}
function size(first) {
  const { density: d } = stage;
  stage.W = innerWidth;
  stage.H = innerHeight;
  stage.phone = stage.W < 700;
  canvas.width = stage.W * d;
  canvas.height = stage.H * d;
  measure();
  if (!first) (scene.size || scene.paint).call(scene);
}
// Presents can lie on the tiles and on whatever else is on the page.
function measure() {
  const box = (e) => {
      const r = e.getBoundingClientRect();
      return { l: r.left, t: r.top, r: r.right, b: r.bottom };
    },
    doors = document.querySelector('#app .doors'),
    intro = document.querySelector('#app .intro');
  stage.blocks = [];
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
function frame(t) {
  const dt = Math.min(0.04, Math.max(0.001, (t - last) / 1000));
  // A computer that can't keep up gets a coarser picture instead of a slow one.
  if (t - last < 200 && ++frames > 40) {
    slow = mix(slow || 16, t - last, 0.05);
    // When that didn't help, the screen itself is slow, and the picture gets its detail back.
    if (before && frames > 90) {
      if (slow > before.slow * 0.85) {
        stage.density = before.density;
        size();
        enough = true;
      }
      before = null;
    } else if (!before && !enough && slow > 27 && stage.density > 0.75) {
      before = { slow, density: stage.density };
      stage.density = Math.max(0.75, stage.density * 0.7);
      slow = frames = 0;
      size();
    }
  }
  last = t;
  draw(dt);
  if (!still) tick = requestAnimationFrame(frame);
}
stage.turn = () => {
  const order = Object.keys(TIMES),
    c = document.createElement('canvas');
  c.width = canvas.width;
  c.height = canvas.height;
  c.getContext('2d').drawImage(canvas, 0, 0);
  old = { c, t: 1 };
  stage.time = order[(order.indexOf(stage.time) + 1) % order.length];
  document.body.dataset.sky = light();
  scene.turned();
};
// Dark words don't exist here, but over a bright sky the light ones get a stronger shadow.
const light = () => (stage.time === 'day' && scene.bright ? 'day' : 'dark');
let since = 0;
function draw(dt) {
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
const onPage = (e) => e.target.closest?.('a, button, input, select, textarea, summary, label, dialog, .ways'),
  at = (e) => {
    stage.mouse.x = e.clientX;
    stage.mouse.y = e.clientY;
  };
const HANDLERS = {
  pointermove(e) {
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
  pointerdown(e) {
    if (e.button || onPage(e)) return;
    at(e);
    // Without this a throw would select the text it passes.
    if (e.pointerType === 'mouse') e.preventDefault();
    document.activeElement?.blur?.();
    stage.mouse.down = true;
    scene.press();
    if (still) draw(0.001);
  },
  pointerup(e) {
    stage.mouse.down = false;
    scene.release?.();
    if (e.pointerType !== 'mouse') stage.mouse.x = stage.mouse.y = -999;
  },
  pointercancel() {
    stage.mouse.down = false;
    scene.release?.();
    stage.mouse.x = stage.mouse.y = -999;
  },
  resize() {
    size();
    if (still) draw(0.001);
  },
};
const listen = (how) => Object.entries(HANDLERS).forEach(([k, f]) => how(k, f));
