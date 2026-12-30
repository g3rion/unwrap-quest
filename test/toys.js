// Robots that play the small games in the landscape, for test/toys.mjs. Time only passes when a robot lets it pass, and
// chance is the same every time, so whatever goes wrong goes wrong again.
import '../src/style.css';
import { scene, sceneThemes } from '../src/shared/scene.js';
import { setTheme } from '../src/shared/theme.js';
import * as toy from '../src/player/toys/engine.js';
import neutral from '../src/player/toys/midnight.js';
import paper from '../src/player/toys/paper.js';
import arcade from '../src/player/toys/arcade.js';
import birthday from '../src/player/toys/birthday.js';
import love from '../src/player/toys/love.js';
import christmas from '../src/player/toys/christmas.js';
import halloween from '../src/player/toys/halloween.js';
import spring from '../src/player/toys/spring.js';
import thanks from '../src/player/toys/thanks.js';
import graduation from '../src/player/toys/graduation.js';
import wedding from '../src/player/toys/wedding.js';
import anniversary from '../src/player/toys/anniversary.js';
import baby from '../src/player/toys/baby.js';
import parents from '../src/player/toys/parents.js';
import home from '../src/player/toys/home.js';
const GAMES = {
  neutral,
  paper,
  arcade,
  birthday,
  love,
  christmas,
  halloween,
  spring,
  thanks,
  graduation,
  wedding,
  anniversary,
  baby,
  parents,
  home,
};
let seed = 1;
window.requestAnimationFrame = () => 1;
performance.now = () => 1000;
Math.random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
let G,
  said = [],
  log = [];
const t = {
    // `s` seconds, and a picture now and then, because drawing can fail as well
    run(s) {
      const n = Math.round(s / toy.STEP);
      for (let i = 0; i < n; i++) {
        toy.tick(toy.STEP);
        if (i % 12 === 0) toy.paint(1);
      }
      toy.paint(1);
    },
    // Somebody is there, so it doesn't fall asleep.
    here: () => toy.moved({ pointerType: 'touch' }),
    press: (a, b) => G.down({ timeStamp: 0, pointerId: 1 }, a, b),
    move: (a, b) => Object.assign(toy.hand, { x: a, y: b }),
    up() {
      if (!toy.hand.on) return;
      toy.hand.on = false;
      G.thrown(0, 0);
    },
    toss(vx, vy) {
      const p = G.probe(),
        r = p.rest || p.bob;
      if (p.bob && p.bob.s !== 'hang') return;
      Object.assign(toy.hand, { x: r.x, y: r.y });
      G.thrown(vx, vy);
    },
    tap: (a, b) => G.down({ timeStamp: 0 }, a, b),
  },
  P = () => G.probe(),
  // About right, like a person
  R = () => Math.random() + Math.random() - 1,
  run = (s) => {
    for (; s > 1; s--) {
      t.here();
      t.run(1);
    }
    t.here();
    t.run(s);
  },
  loose = (vx, vy) => {
    const s = 1 + R() * 0.2,
      a = R() * 0.14;
    return [s * (vx * Math.cos(a) - vy * Math.sin(a)), s * (vx * Math.sin(a) + vy * Math.cos(a))];
  },
  throwAt = (r, aim, g, lo = 0.6, hi = 0.9) => {
    const T = lo + Math.random() * (hi - lo);
    return loose((aim[0] - r.x) / T, (aim[1] - r.y) / T - (g / 2) * T);
  };
const PLAY = {
  christmas() {
    const p = P();
    while (!P().hatOn) run(0.1);
    t.toss(...throwAt(p.rest, [p.top[0], p.top[1] - 18], 1000));
    run(1.4);
  },
  neutral() {
    while (P().bob.s !== 'hang') run(0.1);
    t.toss(350 + Math.random() * 700, -200 - Math.random() * 300);
    run(1.2);
    if (P().bob.s !== 'float') return;
    let k = 0;
    while (!P().bob.bite && k++ < 900) run(0.05);
    t.tap(0, -100);
    run(2.5);
  },
  paper() {
    const p = P();
    t.toss(...throwAt(p.rest, p.aim, p.g, 0.6, 1));
    run(2);
  },
  halloween() {
    let k = 0;
    while (!P().wide && k++ < 80) run(0.05);
    run(0.15);
    const p = P();
    t.toss(...throwAt(p.rest, p.aim, p.g, 0.55, 0.8));
    run(1.3);
  },
  graduation() {
    const p = P();
    t.toss(...throwAt(p.rest, p.aim, p.g, 0.8, 1.05));
    run(1.6);
  },
  baby() {
    const p = P();
    t.toss(...throwAt(p.rest, p.aim, p.g, 0.7, 1));
    run(1.6);
  },
  home() {
    let k = 0;
    while (P().on < 0 && k++ < 60) run(0.05);
    const p = P(),
      x = p.on < 0 ? p.doors[1] : p.doors[p.on];
    t.toss(...throwAt(p.rest, [x, -76], p.g, 0.7, 0.9));
    run(1.8);
  },
  love() {
    const p = P(),
      q = p.hearts.filter((h) => h[2] === 'drift')[0];
    if (!q) {
      run(0.5);
      return;
    }
    const dx = q[0] - p.rest.x,
      dy = q[1] - p.rest.y,
      v = 1240,
      T = Math.hypot(dx, dy) / v;
    let vx = dx / T,
      vy = dy / T - 260 * T;
    const n = Math.hypot(vx, vy),
      a = R() * 0.07,
      c = Math.cos(a),
      s = Math.sin(a);
    vx /= n;
    vy /= n;
    t.press(p.rest.x, p.rest.y);
    t.move(p.rest.x - 105 * (vx * c - vy * s), p.rest.y - 105 * (vx * s + vy * c));
    run(0.2);
    t.up();
    run(1.5);
  },
  arcade() {
    let k = 0;
    while (P().s !== 'idle' && k++ < 200) run(0.05);
    const p = P(),
      q = p.bugs.filter((z) => z[2] === 'walk');
    const g = q[Math.floor(Math.random() * q.length)] || [0];
    t.press(...p.tip);
    t.move(g[0], -200);
    run(1.6);
    const h = P().bugs.find((z) => z[2] === 'walk' && Math.abs(z[0] - g[0]) < 40) || g;
    t.move(h[0] + R() * 22, -200);
    run(0.7);
    t.up();
    run(6);
  },
  birthday() {
    let p = P();
    const swing = () => {
      const c = P().body,
        from = [c[0] - 190, c[1] + R() * 20];
      t.move(...from);
      run(0.45);
      const v = 900 + Math.random() * 900;
      for (let i = 0; i < 24; i++) {
        t.move(from[0] + (v * i) / 60, from[1]);
        run(1 / 60);
      }
    };
    t.press(p.rest.x, p.rest.y + 40);
    run(0.1);
    swing();
    if (P().ape === 'tired' || P().ape === 'pull') {
      let k = 0;
      while (P().ape === 'pull' && k++ < 60) run(1 / 60);
      if (P().hits < 5) swing();
    }
    t.up();
    run(0.6);
  },
  spring() {
    const p = P();
    const lag = 0.28;
    t.press(p.rest.x, -120);
    const seen = [];
    let aim = p.rest.x;
    for (let i = 0; i < 60; i++) {
      const q = P();
      seen.push(q);
      const o = seen[Math.max(0, seen.length - 1 - Math.round(lag * 20))];
      const e = o.eggs.filter((z) => z[1] < o.rim).sort((a, b) => b[1] - a[1])[0];
      if (e) {
        const dy = o.rim - e[1],
          T = (-e[3] + Math.sqrt(e[3] ** 2 + 2 * 560 * dy)) / 560;
        aim = e[0] + e[2] * T + R() * 22;
      } else if (o.tells.length) aim = o.tells[0];
      t.move(aim, -120);
      run(0.05);
    }
    t.up();
  },
  thanks() {
    const p = P();
    if (!p.bee) return;
    t.press(p.bee[0], p.bee[1]);
    for (let i = 0; i < 60; i++) {
      const q = P(),
        k = q.on;
      if (k >= 0 && q.bee[4] !== 'sip') {
        const g = q.tops[k];
        const far = Math.abs(g[0] - q.bee[0]) > 40;
        t.move(g[0], far ? -290 : g[1] - 6);
      }
      run(0.05);
    }
    t.up();
    run(0.3);
  },
  wedding() {
    const p = P();
    let k = 0;
    while (P().cork < 0.75 && k++ < 40) run(0.05);
    t.press(p.foot.x + 30, p.foot.y - 60);
    const [bx, by] = p.bell;
    const want = 0.55 + Math.random() * 0.45,
      v = 380 + 1080 * want;
    let a = 0.6;
    for (let i = 0; i < 8; i++) {
      const nx = p.foot.x + Math.sin(a) * 104,
        ny = p.foot.y - 12 - Math.cos(a) * 104,
        T = (bx - nx) / (Math.sin(a) * v);
      a = Math.min(1.2, Math.max(0.1, Math.atan2(bx - nx, -(by - ny - 450 * T * T))));
    }
    a += R() * 0.09;
    t.move(p.foot.x + Math.sin(a) * 200, p.foot.y - 12 - Math.cos(a) * 200);
    run(want * 1.25);
    t.up();
    run(2);
  },
  anniversary() {
    const p = P();
    if (!p.flies.length) {
      run(1);
      return;
    }
    const d = p.dark[0] || [0, -250],
      f = p.flies.filter((z) => z[2] === 'free').sort((m, n) => Math.abs(m[0] - d[0]) - Math.abs(n[0] - d[0]))[0];
    if (!f) {
      run(1);
      return;
    }
    t.press(f[0], f[1]);
    let [x, y] = f;
    for (let i = 0; i < 240; i++) {
      const dx = d[0] - x,
        dy = d[1] + 11 - y,
        n = Math.hypot(dx, dy),
        s = Math.min(n, 4);
      if (n > 0.1) {
        x += (dx / n) * s;
        y += (dy / n) * s;
      }
      t.move(x, y);
      run(1 / 40);
      if (!P().led) break;
    }
    t.up();
    run(0.6);
  },
  parents() {
    for (let i = 0; i < 120; i++) {
      const p = P();
      if (
        p.th < 0.05 - 0.55 * Math.min(1, Math.sqrt(p.th ** 2 + p.om ** 2 / 6.6)) - 0.01 &&
        p.om > -0.02 &&
        p.om < 0.6 &&
        p.push <= 0.25
      ) {
        t.press(-150, -150);
        t.up();
      }
      run(0.05);
    }
  },
};
const sound = () => {
  const p = JSON.stringify(P(), (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? 'BROKEN' : v));
  if (p.includes('BROKEN')) throw Error('not a number: ' + p);
};
window.T = {
  names: sceneThemes,
  games: Object.keys(GAMES),
  open(name, hits, s) {
    seed = s;
    said = [];
    log = [];
    toy.unmount();
    setTheme(name);
    document.getElementById('scene')?.remove();
    const place = scene(name);
    place.id = 'scene';
    document.body.append(place);
    G = GAMES[name];
    toy.mount(G, place, hits, {
      each: 15,
      there: () => true,
      over: () => false,
      clear() {},
      hit: (n) => said.push(n),
      landed: (n) => log.push(n),
      goal: () => [200, 20],
      woke() {},
    });
  },
  // Every one of the five small things it does while it sleeps, and nothing counts there.
  sleep() {
    const seen = new Set();
    for (let i = 0; i < 90; i++) {
      t.run(1);
      seen.add(toy.act);
    }
    sound();
    return { seen: seen.size, wk: toy.wk, awake: toy.awake, said };
  },
  // What isn't painted again while it sleeps mustn't change either. Says how many points of the picture did.
  still() {
    const c = document.querySelector('canvas.toy'),
      look = () => {
        toy.paint(1);
        return new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer);
      };
    let a, b;
    // When something stirs in between, once more
    do {
      for (let i = 0; i < 200 && (toy.sp < 1 || toy.wk > 0); i++) t.run(0.1);
      if (!toy.same()) return 'sways';
      a = look();
      t.run(1.3);
      b = look();
    } while (!toy.same());
    return a.reduce((n, v, i) => n + (v !== b[i]), 0);
  },
  // Turned around in the middle, and then all the way
  wake() {
    toy.rouse(0, -100);
    t.run(0.9);
    toy.doze();
    t.run(0.4);
    toy.rouse(40, -60);
    t.run(3);
    return toy.awake && toy.wk === toy.LEN;
  },
  play(name, most) {
    let tries = 0;
    for (; G.hits < 5 && tries < most; tries++) PLAY[name]();
    run(8);
    sound();
    return { tries, hits: G.hits, said, left: log.at(-1) };
  },
  // After the fifth the same play brings nothing more.
  more(name, n) {
    const before = said.length;
    for (let i = 0; i < n; i++) PLAY[name]();
    run(2);
    sound();
    return { hits: G.hits, more: said.length - before };
  },
  // Left alone, it falls asleep, and the hits stay.
  alone() {
    t.run(60);
    sound();
    return { awake: toy.awake, wk: toy.wk, hits: G.hits };
  },
};
document.body.dataset.ready = '1';
