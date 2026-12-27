// A valley that follows the year and the hour. Nearly everything in it does something when it is touched.
import { stage, burst, spark, prize, shed, ring, puff, firework, layer, near } from './stage.js';
import { TIMES } from './season.js';
import {
  TAU,
  rnd,
  mix,
  one,
  clamp,
  blend,
  alpha,
  disc,
  heart,
  piece,
  gift,
  pumpkin,
  egg,
  chick,
  snowman,
  CARRIERS,
  COLOURS,
  RAINBOW,
} from './paint.js';
import { BEASTS } from './beasts.js';
let sky, rows, clouds, trees, homes, gifts, air, starry, meteors, sprouts, beast, stand, orb, old, aurora, nextMeteor;
const NIGHT = '#0d1226';
const time = () => TIMES[stage.time];
// A colour in this light, and through this much air
const lit = (c, far = 0) => blend(blend(c, NIGHT, time().dark), time().haze, far);
// Snow and paper keep some of their light in the dark.
const pale = (c, far = 0) => blend(blend(c, '#33406e', time().dark * 0.62), time().haze, far);
const dark = () => stage.time !== 'day';
const ground = (u) => stage.H * (0.865 + 0.022 * Math.sin(u * 7 + 1) + 0.012 * Math.sin(u * 15));
// How far the hill moves with the pointer
const HILL = 40;
const shift = () => [-stage.view.x * HILL, -stage.view.y * HILL * 0.35];
const unit = () => (stage.phone ? 0.62 : clamp(stage.H / 900, 0.8, 1.35));

function peaks(n, seed, lo, hi) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const z = Math.sin(i * 127.1 + seed) * 43758.5;
    return mix(lo, hi, (z - Math.floor(z)) * 0.62 + (i % 2) * 0.38);
  });
}
function paint() {
  village();
  const { W, H, look, phone } = stage,
    t = time(),
    M = 70,
    n = phone ? 6 : 11;
  sky = layer(W, H, (x) => {
    const g = x.createLinearGradient(0, 0, 0, H);
    t.sky.forEach((c, i) => g.addColorStop([0, 0.42, 0.7, 0.95][i], c));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  });
  rows = [
    { pts: peaks(n, 3, 0.6, 0.4), c: look.far, far: 0.34, z: 14, cap: look.cap },
    { pts: peaks(n + 1, 9, 0.76, 0.6), c: look.near, far: 0.16, z: 26, cap: look.white },
  ].map((r) => {
    const last = r.pts.length - 1,
      P = r.pts.map((y, i) => [mix(-60, W + 60, i / last) + M, y * H]);
    return {
      z: r.z,
      P,
      pic: layer(W + 2 * M, H + 40, (x) => {
        let g = x.createLinearGradient(0, H * 0.4, 0, H * 0.92);
        g.addColorStop(0, lit(r.c, r.far));
        g.addColorStop(1, lit(r.c, r.far + 0.4));
        x.fillStyle = g;
        x.beginPath();
        x.moveTo(0, H + 40);
        P.forEach((p) => x.lineTo(...p));
        x.lineTo(W + 2 * M, H + 40);
        x.fill();
        P.forEach(([a, b], i) => {
          const l = P[i - 1],
            q = P[i + 1];
          if (!l || !q || l[1] <= b || q[1] <= b) return;
          // The side that faces away from the light
          g = x.createLinearGradient(0, b, 0, b + (q[1] - b) * 1.25);
          g.addColorStop(0, 'rgba(10,14,40,.26)');
          g.addColorStop(1, 'rgba(10,14,40,0)');
          x.fillStyle = g;
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(...q);
          x.lineTo(q[0], q[1] + (q[1] - b) * 0.4);
          x.lineTo(a - (q[0] - a) * 0.18, q[1] + (q[1] - b) * 0.4);
          x.fill();
          if (!r.cap) return;
          const s = look.white ? 0.4 : 0.24,
            A = [mix(a, l[0], s), mix(b, l[1], s)],
            B = [mix(a, q[0], s), mix(b, q[1], s)],
            w = B[0] - A[0];
          x.fillStyle = pale('#ffffff', r.far * 0.5);
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(...B);
          x.lineTo(A[0] + w * 0.72, mix(A[1], B[1], 0.7) - 9);
          x.lineTo(A[0] + w * 0.5, mix(A[1], B[1], 0.5) + 6);
          x.lineTo(A[0] + w * 0.27, mix(A[1], B[1], 0.3) - 8);
          x.lineTo(...A);
          x.fill();
          x.fillStyle = 'rgba(60,80,140,.16)';
          x.beginPath();
          x.moveTo(a, b);
          x.lineTo(...B);
          x.lineTo(A[0] + w * 0.72, mix(A[1], B[1], 0.7) - 9);
          x.lineTo(a + w * 0.05, mix(A[1], B[1], 0.5));
          x.fill();
        });
      }),
    };
  });
  rows.hill = layer(W + 2 * M, H * 0.24 + 40, (x) => {
    const top = H * 0.8,
      g = x.createLinearGradient(0, H * 0.03, 0, H * 0.2);
    g.addColorStop(0, look.white ? pale(look.hill) : lit(look.hill));
    g.addColorStop(1, look.white ? blend(pale(look.hill), NIGHT, 0.25) : lit(look.hill, 0.02));
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(0, H);
    for (let i = 0; i <= W + 2 * M + 12; i += 12) x.lineTo(i, ground((i - M) / W) - top);
    x.lineTo(W + 2 * M, H);
    x.fill();
    // Tufts of grass, or drifts of snow
    for (let i = 0; i < W / 9; i++) {
      const u = Math.random(),
        v = Math.random();
      const px = u * (W + 2 * M),
        py = ground((px - M) / W) - top + 7 + v * H * 0.12;
      x.strokeStyle = look.white
        ? alpha(pale('#ffffff'), 0.35)
        : alpha(lit(blend(look.hill, i % 2 ? '#ffffff' : '#1c3018', 0.25)), 0.7);
      x.lineWidth = look.white ? 2 : 1.6;
      x.beginPath();
      if (look.white) {
        x.moveTo(px, py);
        x.quadraticCurveTo(px + 12, py - 5, px + rnd(20, 44), py);
      } else
        for (const f of [-3, 0, 3]) {
          x.moveTo(px + f * 0.5, py);
          x.lineTo(px + f * 1.4, py - rnd(4, 8));
        }
      x.stroke();
    }
  });
  rows.hill.top = H * 0.8;
  clouds.forEach((c) => {
    c.pic = layer(c.w, c.w * 0.5, (x) => {
      const w = c.w,
        base = blend(blend('#ffffff', t.sky[1], t.dark * 0.92), t.haze, 0.2);
      for (const [k, off] of [
        [0.16, 0.035],
        [0, 0],
      ]) {
        x.fillStyle = blend(base, '#1a2146', k);
        for (const [a, b, r] of c.puffs) disc(x, a * w, (b + off) * w, r * w);
        x.beginPath();
        x.roundRect(w * 0.1, w * (0.27 + off), w * 0.8, w * 0.13, w * 0.065);
        x.fill();
      }
    });
  });
}
// The houses stand in two groups, side by side, so that every window can be reached. Returns the clearings they need.
function village() {
  const { W, phone } = stage,
    wide = (h) => (h.s * (phone ? 21 : 36 * unit()) * 1.72) / W;
  return [
    [phone ? 0.33 : 0.362, homes.slice(0, 3)],
    [phone ? 0.72 : 0.652, homes.slice(3)],
  ].map(([middle, group]) => {
    const all = group.reduce((sum, h) => sum + wide(h), 0);
    let u = middle - all / 2;
    for (const h of group) {
      h.u = u + wide(h) / 2;
      u += wide(h);
    }
    return [middle - all / 2 - 0.012, middle + all / 2 + 0.012];
  });
}
function plant() {
  const { phone, look, W } = stage,
    n = phone ? 13 : Math.round(clamp(W / 44, 20, 46)),
    // The village keeps its own clearing.
    clear = village();
  trees = [];
  for (let i = 0; i < n; i++) {
    const u = (i + Math.random() * 0.8) / n;
    if (clear.some(([a, b]) => u > a && u < b)) continue;
    const front = Math.random() < 0.42;
    // Nothing grows in front of the thing on the hill.
    if (front && Math.abs(u - stand.u) < 0.045) continue;
    trees.push({
      u,
      s: rnd(0.7, 1.2),
      front,
      kind: look.tree === 'round' && Math.random() < 0.3 ? 'fir' : look.tree,
      crown: one(look.crown),
      load: 1,
      shake: 0,
      hot: 0,
      lights: look.lights && front && Math.random() < 0.55 ? 1 : 0,
      p: rnd(0, 9),
      blobs: [
        [-0.42, -0.98, 0.42],
        [0.42, -0.96, 0.43],
        [0, -1.36, 0.5],
        [0, -0.92, 0.5],
        [-0.26, -1.2, 0.36],
        [0.3, -1.22, 0.36],
      ].map(([a, b, r]) => [a + rnd(-0.06, 0.06), b + rnd(-0.06, 0.06), r * rnd(0.92, 1.1)]),
    });
  }
  // Those further back come first.
  trees.sort((a, b) => a.front - b.front || a.s - b.s);
}
const freshGift = (g = {}, anywhere) => {
  const { W, H, look, phone } = stage,
    up = look.carrier === 'balloons' || look.carrier === 'heart',
    size = rnd(0.8, 1.15) * (phone ? 34 : 48) * (look.carrier === 'basket' ? 0.92 : 1);
  // Beside the text and the tiles, where they can be seen and caught
  const b = stage.blocks[0],
    [l, r] = b ? [b.l - 20, b.r + 20] : [W * 0.24, W * 0.76],
    side = Math.random();
  return Object.assign(g, {
    x: side < 0.45 ? rnd(0.02 * W, l) : side < 0.9 ? rnd(r, 0.98 * W) : rnd(l, r),
    y: anywhere ? rnd(-0.1, 0.75) * H : up ? H + 60 : -40,
    s: size,
    c: one(look.gifts),
    v: rnd(16, 32) * (up ? -1 : 1),
    p: rnd(0, TAU),
    hot: 0,
    dx: -999,
    dy: -999,
  });
};
const flake = (anywhere) => ({
  x: rnd(0, 1) * stage.W,
  y: anywhere ? rnd(0, 1) * stage.H : -12,
  z: rnd(0.45, 1.2),
  p: rnd(0, TAU),
  a: rnd(0, TAU),
  vx: 0,
  vy: 0,
  c: one(COLOURS[stage.look.falls]),
});
const moon = () => {
  const { W, H, phone, view } = stage,
    r = Math.min(W * 0.13, H * 0.135, 118);
  return phone
    ? { x: 0.13 * W - view.x * 6, y: 0.075 * H - view.y * 4, r: r * 0.72 }
    : { x: 0.125 * W - view.x * 8, y: 0.36 * H - view.y * 6, r };
};
const meteor = () => meteors.push({ x: rnd(0.15, 1.1) * stage.W, y: rnd(-0.05, 0.3) * stage.H, l: rnd(90, 200), t: 0 });
const lightsOut = () => homes.every((h) => !h.on[0] && !h.on[1]);

export const valley = {
  trail: true,
  light: () => (stage.time === 'day' ? 'day' : 'dark'),
  start() {
    const { W, H, phone, look } = stage;
    clouds = Array.from({ length: phone ? 2 : 4 }, (_, i) => ({
      u: (i + rnd(0.1, 0.8)) / (phone ? 2 : 4),
      v: rnd(0.05, 0.26),
      w: rnd(120, 230) * (phone ? 0.6 : 1),
      speed: rnd(4, 10),
      rain: 0,
      hot: 0,
      puffs: Array.from({ length: 6 }, (_, k) => [
        0.2 + k * 0.12,
        0.26 - Math.sin((k / 5) * Math.PI) * rnd(0.06, 0.11),
        rnd(0.09, 0.15),
      ]),
    }));
    starry = Array.from({ length: phone ? 90 : 190 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.75,
      r: rnd(0.5, 1.9),
      p: rnd(0, TAU),
      v: rnd(0.6, 2.2),
    }));
    homes = Array.from({ length: 5 }, (_, i) => ({
      u: 0,
      s: [1, 0.82, 1.15, 0.9, 1.1][i],
      wall: ['#a9785a', '#c9a37a', '#8f6a5a', '#b98a62', '#9a7466'][i],
      roof: ['#a8483d', '#5f6f8f', '#a8483d', '#8a5a3c', '#a8483d'][i],
      on: dark() ? [1, 1] : [0, 0],
      glow: [0, 0],
      ph: rnd(0, 9),
      hot: 0,
    }));
    gifts = Array.from({ length: { christmas: phone ? 4 : 7 }[stage.season] || (phone ? 3 : 4) }, () =>
      freshGift({}, true),
    );
    air = Array.from({ length: Math.round(look.many * (phone ? 0.5 : 1)) }, () => flake(true));
    meteors = [];
    sprouts = [];
    nextMeteor = 2;
    beast = null;
    this.beast = rnd(3, 7);
    this.quiet = 0;
    this.flash = this.gust = 0;
    this.show = 1.5;
    old = null;
    orb = { turn: 0, goal: 0, hot: 0, taps: 0 };
    stand = { u: phone ? 0.9 : 0.785, hits: 0, hat: 0, hv: 0, grow: 1, on: 1, spin: 0, push: 0, hot: 0, ghost: 0 };
    aurora = document.createElement('canvas');
    aurora.width = 120;
    aurora.height = 70;
    plant();
    this.size();
    if (look.grows !== 'snowman' && W > 0 && H > 0)
      for (let i = 0; i < (phone ? 3 : 7); i++) this.sprout(rnd(0.03, 0.97) * W, rnd(0.93, 0.985) * H, true);
  },
  size: paint,
  spot(u, low = 4) {
    const [ox, oy] = shift();
    return [u * stage.W + ox, ground(u) + oy + low];
  },
  treeAt(t) {
    const [ox, oy] = shift(),
      { phone, W } = stage;
    return t.front
      ? { x: t.u * W + ox * 1.2, y: ground(t.u) + 26 * unit() + oy, s: t.s * (phone ? 44 : 78 * unit()) }
      : { x: t.u * W + ox, y: ground(t.u) + 7 + oy, s: t.s * (phone ? 34 : 56 * unit()) };
  },
  hit() {
    const { W, H, mouse } = stage,
      my = mouse.y,
      touch = stage.phone ? 1.5 : 1;
    for (const g of gifts) if (near(g.dx, g.dy, g.s * 0.95)) return { gift: g };
    const s = [...sprouts].reverse().find((q) => near(...this.sproutAt(q), 22 * touch));
    if (s) return { sprout: s };
    if (beast && near(beast.sx, beast.sy - 14, 34 * touch)) return { beast };
    const [sx, sy] = this.spot(stand.u, 14),
      tall = this.tall();
    if (near(sx, sy - tall * 0.5, tall * 0.62)) return { stand };
    const close = homes
      .map((h) => {
        const [x, y] = this.spot(h.u),
          k = this.homeSize(h);
        return { home: h, far: Math.hypot(x - mouse.x, y - k * 0.6 - mouse.y) / k };
      })
      .sort((a, b) => a.far - b.far)[0];
    if (close.far < 1.05 * touch) return { home: close.home };
    for (const t of [...trees].reverse()) {
      const at = this.treeAt(t);
      if (Math.abs(mouse.x - at.x) < at.s * 0.42 && my < at.y + at.s * 0.1 && my > at.y - at.s * 1.6)
        return { tree: t };
    }
    const m = moon();
    if (near(m.x, m.y, m.r)) return { orb };
    for (const c of clouds)
      if (Math.abs(mouse.x - c.x - c.w / 2) < c.w * 0.45 && Math.abs(my - c.y - c.w * 0.24) < c.w * 0.18)
        return { cloud: c };
    if (my > ground(mouse.x / W) + 6 && my < H) return { soil: true };
  },
  press() {
    const { mouse, look } = stage,
      hit = this.hit() || {};
    if (hit.gift) {
      const g = hit.gift;
      burst(g.dx, g.dy, 34, [g.c, '#ffffff', '#f2c14e']);
      if (look.carrier === 'bat') shed('bat', g.dx, g.dy - g.s, 2);
      if (look.carrier === 'heart') shed('heart', g.dx, g.dy - g.s * 1.4, 7);
      prize(g.dx, g.dy);
      freshGift(g);
    } else if (hit.tree) this.shakeTree(hit.tree);
    else if (hit.home) this.knock(hit.home);
    else if (hit.stand) this.touchStand();
    else if (hit.beast) this.scare();
    else if (hit.orb) this.turnOrb();
    else if (hit.cloud) {
      const c = hit.cloud;
      if (c.rain > 0 && !look.white) {
        this.flash = 1;
        c.bolt = 0.28;
        c.path = Array.from({ length: 7 }, (_, i) => [(i % 2 ? 1 : -1) * rnd(4, 18), i / 6]);
      }
      c.rain = 5;
      c.hot = 1;
    } else if (hit.sprout) this.pickSprout(hit.sprout);
    else if (hit.soil) this.sprout(mouse.x, mouse.y);
    else if (look.fireworks || stage.season === 'newyear') firework(mouse.x, mouse.y);
    else {
      for (let i = 0; i < 12; i++) spark(mouse.x + rnd(-10, 10), mouse.y + rnd(-10, 10));
      // The wind blows away from where the sky was touched.
      for (const f of air) {
        const dx = f.x - mouse.x,
          dy = f.y - mouse.y,
          d = Math.hypot(dx, dy) || 1;
        if (d > 260) continue;
        f.vx += (dx / d) * (1 - d / 260) * 320;
        f.vy += (dy / d) * (1 - d / 260) * 320;
      }
    }
  },
  shakeTree(t) {
    const at = this.treeAt(t),
      { look } = stage,
      what = t.kind === 'fir' && !look.white ? null : look.sheds,
      // What falls has the colour of the tree it falls from.
      c = lit(t.kind === 'fir' ? '#4a7a52' : t.crown),
      own = what === 'snow' || what === 'bat' ? undefined : [c, blend(c, '#ffffff', 0.22), blend(c, '#1a1030', 0.15)];
    t.shake = 1;
    if (look.lights && t.kind === 'fir') t.lights = t.lights ? 0 : 1;
    if (what === 'bat') shed('bat', at.x, at.y - at.s, 5, at.s * 0.3, at.s * 0.3);
    else if (what) {
      const n = Math.round((stage.phone ? 14 : 34) * (0.25 + t.load));
      for (let i = 0; i < 3; i++)
        shed(what, at.x, at.y - at.s * (0.35 + i * 0.42), n / 3, at.s * (0.44 - i * 0.1), at.s * 0.16, own);
      t.load = Math.max(0, t.load - (what === 'snow' ? 1 : 0.5));
    } else shed('needle', at.x, at.y - at.s * 0.7, 9, at.s * 0.3, at.s * 0.4, own);
    // The neighbours feel it.
    for (const q of trees) if (q !== t && Math.abs(q.u - t.u) < 0.03) q.shake = Math.max(q.shake, 0.4);
  },
  knock(h) {
    const [x, y] = this.spot(h.u),
      k = this.homeSize(h),
      side = stage.mouse.x < x ? 0 : 1,
      before = lightsOut();
    if (stage.mouse.y < y - k * 0.95) {
      for (let i = 0; i < 5; i++) puff(x + k * 0.37 + rnd(-3, 3), y - k * 1.5 - i * 6, k * rnd(0.16, 0.3));
      return;
    }
    // One window at a time. In the smallest houses, on a phone, both.
    if (k < 26) h.on = h.on[0] ? [0, 0] : [1, 1];
    else h.on[side] = h.on[side] ? 0 : 1;
    if (!before && lightsOut() && dark()) for (let i = 0; i < 7; i++) meteor();
  },
  homeSize: (h) => h.s * (stage.phone ? 21 : 36 * unit()),
  tall() {
    return { snowman: 66, pumpkin: 46, fire: 40, mill: 112 }[stage.look.stands] * unit();
  },
  touchStand() {
    const s = stand,
      [x, y] = this.spot(s.u, 14),
      tall = this.tall(),
      kind = stage.look.stands;
    if (kind === 'snowman') {
      if (s.grow < 0.9) return;
      s.hv = 260;
      if (++s.hits < 3) return shed('snow', x, y - tall * 0.5, 12, 14, 18);
      s.hits = 0;
      s.grow = 0;
      shed('snow', x, y - tall * 0.5, 70, tall * 0.3, tall * 0.45);
      prize(x, y - tall, 'key');
    } else if (kind === 'fire') {
      s.on = s.on ? 0 : 1;
      if (s.on) burst(x, y - 16, 26, ['#ffb45a', '#ffe37a', '#ff6a4a'], 0.6);
      else for (let i = 0; i < 6; i++) puff(x, y - 12 - i * 5, 9);
    } else if (kind === 'mill') {
      // A gust: the sails race, and everything in the air flies off.
      s.push += 11;
      this.gust = 1;
      for (const f of air) {
        f.vx += rnd(160, 420);
        f.vy -= rnd(20, 90);
      }
    } else {
      s.on = s.on ? 0 : 1;
      s.ghost = 1.8;
      shed('bat', x, y - tall * 0.6, 3);
    }
  },
  scare() {
    const b = beast;
    b.hop = 1;
    b.fast = 2.4;
    for (let i = 0; i < 7; i++) spark(b.sx + rnd(-12, 12), b.sy - rnd(4, 26));
    if (b.kind === 'hedgehog') b.ball = 2.2;
    if (b.kind === 'reindeer') prize(b.sx, b.sy - 40, undefined, 13);
    if (b.kind === 'cat') shed('bat', b.sx, b.sy - 20, 2);
  },
  turnOrb() {
    const m = moon();
    orb.goal += TAU / 4;
    ring(m.x, m.y, '#ffe9b0', m.r * 1.9);
    if (++orb.taps % 4) {
      if (dark()) for (let i = 0; i < 5; i++) meteor();
      else burst(m.x, m.y, 18, ['#f2c14e', '#ffe9b0', '#fff'], 1.1);
      return;
    }
    // A whole turn of the key, and the hour moves on.
    burst(m.x, m.y, 46, ['#f2c14e', '#ffe9b0', '#fff'], 1.4);
    prize(m.x, m.y, 'key', 24);
    const c = document.createElement('canvas');
    c.width = stage.x.canvas.width;
    c.height = stage.x.canvas.height;
    c.getContext('2d').drawImage(stage.x.canvas, 0, 0);
    old = { c, t: 1 };
    const order = Object.keys(TIMES);
    stage.time = order[(order.indexOf(stage.time) + 1) % order.length];
    document.body.dataset.sky = this.light();
    for (const h of homes) h.on = dark() ? [1, 1] : [0, 0];
    paint();
  },
  // Whatever grows here at this time of the year comes up where the ground was touched.
  sprout(px, py, ready) {
    const { W, look } = stage,
      [ox, oy] = shift();
    if (sprouts.length > 22) sprouts.shift();
    sprouts.push({
      u: (px - ox) / W,
      low: py - oy,
      kind: look.grows,
      s: rnd(0.8, 1.25) * (stage.phone ? 0.8 : 1),
      c: one(
        {
          egg: look.gifts,
          flower: ['#f0736a', '#f7d774', '#ffffff', '#c3a6f0', '#f7a8b8'],
          mushroom: ['#c8443f', '#b87a45'],
        }[look.grows] || ['#e8607f'],
      ),
      t: ready ? 9 : 0,
      p: rnd(0, 9),
      on: 1,
      flip: Math.random() < 0.5 ? -1 : 1,
    });
    sprouts.sort((a, b) => a.low - b.low);
    if (ready) return;
    if (look.white) shed('snow', px, py, 14, 12, 4);
    else shed('needle', px, py, 6, 12, 4, [lit(look.hill), lit(blend(look.hill, '#ffffff', 0.25))]);
  },
  sproutAt(s) {
    const [ox, oy] = shift();
    return [s.u * stage.W + ox, s.low + oy - 10];
  },
  pickSprout(s) {
    const [x, y] = this.sproutAt(s);
    if (s.kind === 'pumpkin') {
      s.on = s.on ? 0 : 1;
      s.t = 0.2;
      return;
    }
    if (s.kind === 'egg') {
      burst(x, y, 16, [s.c, '#ffffff'], 0.5);
      return Object.assign(s, { kind: 'chick', t: 0.15, p: 0, way: s.flip });
    }
    sprouts.splice(sprouts.indexOf(s), 1);
    if (s.kind === 'snowman') shed('snow', x, y, 26, 9, 12);
    else if (s.kind === 'rose') shed('heart', x, y, 7, 8, 8);
    else burst(x, y, 14, [s.c, '#ffffff'], 0.5);
  },

  draw(dt) {
    const { x, W, H, now, view, look } = stage,
      t = time(),
      hit = this.hit() || {},
      calm = Math.min(1, dt * 8);
    this.quiet = mix(this.quiet, lightsOut() && dark() ? 1 : 0, Math.min(1, dt * 1.6));
    x.drawImage(sky.c, 0, 0, W, H);
    if (t.stars > 0.3 && !(look.fireworks && stage.time !== 'night'))
      this.aurora(t.stars * (look.white ? 1 : 0.35) * (1 + this.quiet));
    if (t.stars) {
      x.fillStyle = '#ffffff';
      for (const s of starry) {
        x.globalAlpha = Math.min(1, (0.35 + 0.6 * Math.abs(Math.sin(now * s.v + s.p))) * t.stars * (1 + this.quiet));
        disc(x, s.x * W - view.x * 4, s.y * H - view.y * 3, s.r * (1 + 0.35 * this.quiet));
      }
      x.globalAlpha = 1;
      if ((nextMeteor -= dt) < 0) {
        nextMeteor = this.quiet > 0.5 ? rnd(0.3, 1.2) : rnd(3, 8);
        meteor();
      }
    }
    this.meteors(dt);
    this.orb(dt, hit.orb);
    this.clouds(dt, hit.cloud);
    if (this.flash > 0) {
      x.fillStyle = `rgba(235,240,255,${this.flash * 0.35})`;
      x.fillRect(0, 0, W, H);
      this.flash -= dt * 3;
    }
    for (const r of rows) x.drawImage(r.pic.c, -70 - view.x * r.z, -view.y * r.z * 0.35, r.pic.w, r.pic.h);
    for (const g of gifts) this.gift(g, dt, hit.gift === g);
    const sway = (q) => {
      q.shake = Math.max(0, q.shake - dt * 0.9);
      q.hot = mix(q.hot, hit.tree === q ? 1 : 0, calm);
      q.load = Math.min(1, q.load + dt / 45);
    };
    trees.forEach(sway);
    for (const q of trees) if (!q.front) this.tree(q);
    for (const h of homes) this.home(h, dt, hit.home === h);
    const [ox, oy] = shift();
    x.drawImage(rows.hill.c, -70 + ox, rows.hill.top + oy, rows.hill.w, rows.hill.h);
    this.beastly(dt);
    this.stands(dt, !!hit.stand);
    for (const q of trees) if (q.front) this.tree(q);
    for (const s of [...sprouts]) this.sprouted(s, dt);
    this.weather(dt);
    this.wind(dt);
    if (look.fireworks && dark() && (this.show -= dt) < 0) {
      this.show = rnd(0.7, 2.6);
      const b = stage.blocks[0],
        at = b ? one([rnd(0.04, 0.9) * b.l, mix(b.r, W, rnd(0.1, 0.96))]) : rnd(0.08, 0.92) * W;
      firework(at, rnd(0.08, 0.42) * H);
    }
    if (old && (old.t -= dt * 0.9) > 0) {
      x.globalAlpha = old.t;
      x.drawImage(old.c, 0, 0, W, H);
      x.globalAlpha = 1;
    } else old = null;
  },
  aurora(power) {
    const { x, W, H, now, view } = stage,
      w = aurora.width,
      h = aurora.height,
      a = aurora.getContext('2d');
    a.clearRect(0, 0, w, h);
    a.globalCompositeOperation = 'lighter';
    [
      ['88,201,180', 0.17, 0.17],
      ['140,110,240', 0.27, 0.15],
      ['88,170,240', 0.1, 0.11],
    ].forEach(([c, y, o], k) => {
      const tall = h * 0.3;
      for (let i = 0; i < w; i++) {
        const u = (i / w) * 5,
          v =
            h * y + Math.sin(u * 1.3 + now * 0.22 + k * 2) * h * 0.05 + Math.sin(u * 2.7 - now * 0.17 + k) * h * 0.025,
          p = o * power * (0.55 + 0.45 * Math.sin(u * 2.1 + now * 0.5 + k * 1.7)),
          q = a.createLinearGradient(0, v - tall * 0.55, 0, v + tall * 0.3);
        q.addColorStop(0, `rgba(${c},0)`);
        q.addColorStop(0.72, `rgba(${c},${p})`);
        q.addColorStop(1, `rgba(${c},0)`);
        a.fillStyle = q;
        a.fillRect(i, v - tall * 0.55, 1, tall * 0.85);
      }
    });
    x.save();
    x.globalCompositeOperation = 'lighter';
    x.imageSmoothingQuality = 'high';
    x.drawImage(aurora, 0, -view.y * 4 - 4, W, H + 8);
    x.restore();
  },
  meteors(dt) {
    const { x, W, H } = stage;
    x.lineWidth = 2.4;
    x.lineCap = 'round';
    meteors = meteors.filter((m) => (m.t += dt * 1.3) < 1);
    for (const m of meteors) {
      const a = m.x - m.t * W * 0.3,
        b = m.y + m.t * H * 0.28,
        q = x.createLinearGradient(a, b, a + m.l, b - m.l * 0.55);
      q.addColorStop(0, `rgba(255,244,214,${Math.sin(m.t * Math.PI)})`);
      q.addColorStop(1, 'rgba(255,244,214,0)');
      x.strokeStyle = q;
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(a + m.l, b - m.l * 0.55);
      x.stroke();
    }
  },
  // The moon at night, the sun by day. Both have a keyhole.
  orb(dt, hot) {
    const { x, now } = stage,
      m = moon(),
      sun = stage.time === 'day',
      low = stage.time === 'dawn' || stage.time === 'dusk';
    orb.hot = mix(orb.hot, hot ? 1 : 0, Math.min(1, dt * 6));
    orb.turn = mix(orb.turn, orb.goal, Math.min(1, dt * 5));
    const [inner, outer] = sun ? ['#fff6cf', '#ffd24a'] : low ? ['#ffe9b8', '#ff9f5a'] : ['#ffe29a', '#dda63a'];
    let g = x.createRadialGradient(m.x, m.y, m.r * 0.6, m.x, m.y, m.r * (2.7 + orb.hot));
    g.addColorStop(0, alpha(blend(outer, '#ffffff', 0.15), 0.42 + 0.3 * orb.hot));
    g.addColorStop(1, alpha(blend(outer, '#ffffff', 0.15), 0));
    x.fillStyle = g;
    x.fillRect(m.x - m.r * 4, m.y - m.r * 4, m.r * 8, m.r * 8);
    x.save();
    x.translate(m.x, m.y);
    if (sun || low) {
      x.save();
      x.rotate(now * 0.06 + orb.turn * 0.5);
      x.fillStyle = alpha(blend(outer, '#ffffff', 0.3), 0.32 + 0.25 * orb.hot);
      for (let i = 0; i < 14; i++) {
        x.rotate(TAU / 14);
        const l = m.r * (1.34 + 0.09 * Math.sin(now * 1.7 + i * 2.2) + 0.12 * orb.hot);
        x.beginPath();
        x.moveTo(-m.r * 0.11, -m.r * 1.1);
        x.lineTo(0, -l);
        x.lineTo(m.r * 0.11, -m.r * 1.1);
        x.fill();
      }
      x.restore();
    }
    g = x.createRadialGradient(-m.r * 0.3, -m.r * 0.35, m.r * 0.1, 0, 0, m.r);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    x.fillStyle = g;
    disc(x, 0, 0, m.r);
    if (!sun && !low) {
      x.fillStyle = '#c48f2c55';
      for (const [a, b, c] of [
        [-0.55, -0.3, 0.16],
        [0.5, -0.48, 0.12],
        [0.58, 0.3, 0.19],
        [-0.42, 0.52, 0.11],
      ])
        disc(x, a * m.r, b * m.r, c * m.r);
    }
    x.rotate(orb.turn);
    x.fillStyle = sun ? '#8a5a1c' : '#171a2c';
    disc(x, 0, -m.r * 0.16, m.r * 0.21);
    x.beginPath();
    x.moveTo(-m.r * 0.09, -m.r * 0.08);
    x.lineTo(m.r * 0.09, -m.r * 0.08);
    x.lineTo(m.r * 0.21, m.r * 0.42);
    x.lineTo(-m.r * 0.21, m.r * 0.42);
    x.fill();
    x.restore();
  },
  clouds(dt, hot) {
    const { x, W, H, view, look } = stage;
    for (const c of clouds) {
      c.u += (c.speed * dt) / W;
      if (c.u * W > W + 60) {
        c.u = -c.w / W - 0.05;
        c.v = rnd(0.05, 0.26);
      }
      c.hot = mix(c.hot, hot === c ? 1 : 0, Math.min(1, dt * 6));
      c.x = c.u * W - view.x * 7;
      c.y = c.v * H - view.y * 5;
      if (c.rain > 0) {
        c.rain -= dt;
        const n = look.white ? 0.5 : 1;
        if (Math.random() < n)
          if (look.white) shed('snow', c.x + c.w / 2, c.y + c.w * 0.36, 1, c.w * 0.32, 4);
          else {
            c.drops ||= [];
            for (let i = 0; i < 2; i++) c.drops.push([rnd(0.15, 0.85) * c.w, 0]);
          }
      }
      if (c.drops?.length) {
        x.strokeStyle = 'rgba(190,220,255,.6)';
        x.lineWidth = 1.6;
        x.beginPath();
        c.drops = c.drops.filter((d) => (d[1] += dt * 620) < H * 0.84 - c.y);
        for (const [a, b] of c.drops) {
          x.moveTo(c.x + a - b * 0.06, c.y + c.w * 0.34 + b);
          x.lineTo(c.x + a - b * 0.06 - 1, c.y + c.w * 0.34 + b + 13);
        }
        x.stroke();
      }
      if (c.bolt > 0) {
        c.bolt -= dt;
        x.strokeStyle = '#fff6c4';
        x.lineWidth = 3.5;
        x.beginPath();
        x.moveTo(c.x + c.w / 2, c.y + c.w * 0.3);
        for (const [a, b] of c.path) x.lineTo(c.x + c.w / 2 + a, c.y + c.w * 0.3 + b * H * 0.42);
        x.stroke();
      }
      const s = 1 + c.hot * 0.05;
      x.globalAlpha = dark() ? 0.78 : 0.94;
      x.drawImage(c.pic.c, c.x - (c.w * (s - 1)) / 2, c.y, c.w * s, c.w * 0.5 * s);
      x.globalAlpha = 1;
    }
  },
  gift(g, dt, hot) {
    const { x, W, H, now, view, look } = stage;
    g.hot = mix(g.hot, hot ? 1 : 0, Math.min(1, dt * 9));
    g.y += g.v * dt * (1 - 0.8 * g.hot);
    g.x += (Math.sin(now * 0.5 + g.p) * 7 + (look.carrier === 'basket' ? 9 : 0) + stage.mouse.vx * 0.006) * dt;
    if (g.y > H + 150 || g.y < -60 - g.s * 3 * (g.v < 0) - 60 || g.x > W + 120) freshGift(g);
    g.dx = g.x - view.x * 24;
    g.dy = g.y - view.y * 10;
    x.save();
    x.translate(g.dx, g.dy);
    x.rotate(Math.sin(now * 1.1 + g.p) * (look.carrier === 'basket' ? 0.05 : 0.14));
    x.scale(1 + 0.13 * g.hot, 1 + 0.13 * g.hot);
    CARRIERS[look.carrier](x, g.s, g.c, now + g.p);
    gift(x, g.s, g.c, g.hot);
    x.restore();
  },
  tree(t) {
    const { x, now, look } = stage,
      at = this.treeAt(t),
      s = at.s,
      far = t.front ? 0 : 0.18,
      lean =
        Math.sin(now * 0.9 + at.x * 0.01) * 0.012 + Math.sin(t.shake * 26) * t.shake * 0.09 + stage.mouse.vx * 0.00001,
      c = blend(lit(t.kind === 'fir' && look.tree !== 'fir' ? '#4a7a52' : t.crown, far), '#ffffff', t.hot * 0.12);
    x.save();
    x.translate(at.x, at.y);
    x.transform(1, 0, -lean * 1.6, 1, 0, 0);
    x.fillStyle = lit('#5a3d30', far);
    if (t.kind === 'fir') {
      x.fillRect(-s * 0.06, -s * 0.06, s * 0.12, s * 0.26);
      const tiers = [
        [-0.02, 0.45, 0.66],
        [-0.42, 0.36, 0.62],
        [-0.8, 0.26, 0.72],
      ];
      tiers.forEach(([b, w, h], i) => {
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(0, (b - h) * s);
        x.lineTo(w * s, b * s);
        x.quadraticCurveTo(0, (b + 0.09) * s, -w * s, b * s);
        x.fill();
        // The shaded half
        x.fillStyle = 'rgba(8,12,34,.2)';
        x.beginPath();
        x.moveTo(0, (b - h) * s);
        x.lineTo(w * s, b * s);
        x.quadraticCurveTo(w * 0.5 * s, (b + 0.05) * s, w * 0.12 * s, (b + 0.045) * s);
        x.fill();
        if (!look.white || t.load < 0.03) return;
        x.globalAlpha = Math.min(1, t.load * 1.5);
        x.fillStyle = pale('#ffffff', far);
        const d = 0.5 * (0.5 + 0.5 * t.load);
        x.beginPath();
        x.moveTo(0, (b - h) * s);
        x.lineTo(w * d * s, (b - h * (1 - d)) * s);
        x.quadraticCurveTo(
          w * 0.28 * s,
          (b - h * (1 - d) - 0.05) * s,
          w * 0.16 * s,
          (b - h * (1 - d) + 0.07 + i * 0.01) * s,
        );
        x.quadraticCurveTo(0, (b - h * (1 - d) - 0.05) * s, -w * 0.2 * s, (b - h * (1 - d) + 0.06) * s);
        x.quadraticCurveTo(-w * 0.32 * s, (b - h * (1 - d) - 0.04) * s, -w * d * s, (b - h * (1 - d)) * s);
        x.fill();
        x.globalAlpha = 1;
      });
      if (t.lights) this.bulbs(s, t);
    } else if (t.kind === 'bare') {
      x.strokeStyle = c;
      x.lineCap = 'round';
      const branch = (l, w, a, deep) => {
        x.save();
        x.rotate(a);
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(0, 0);
        x.quadraticCurveTo(l * 0.12, -l * 0.5, 0, -l);
        x.stroke();
        x.translate(0, -l * 0.96);
        if (deep) {
          branch(l * 0.66, w * 0.6, -0.55 - (t.p % 0.3), deep - 1);
          branch(l * 0.7, w * 0.6, 0.42 + (t.p % 0.25), deep - 1);
        }
        x.restore();
      };
      x.translate(0, s * 0.2);
      branch(s * 0.62, s * 0.11, 0, 3);
      if (t.front && Math.sin(now * 0.7 + t.p) > -0.6) {
        // Somebody is watching.
        x.fillStyle = '#ffd34d';
        const blink = Math.abs(Math.sin(now * 0.45 + t.p)) > 0.04 ? 1 : 0.1;
        for (const f of [-1, 1]) {
          x.beginPath();
          x.ellipse(f * s * 0.05, -s * 0.42, s * 0.03, s * 0.036 * blink, 0, 0, TAU);
          x.fill();
        }
      }
    } else {
      x.beginPath();
      x.moveTo(-s * 0.09, s * 0.2);
      x.quadraticCurveTo(-s * 0.04, -s * 0.3, -s * 0.05, -s * 0.8);
      x.lineTo(s * 0.05, -s * 0.8);
      x.quadraticCurveTo(s * 0.04, -s * 0.3, s * 0.1, s * 0.2);
      x.fill();
      // A tree that was shaken has less on it for a while.
      const full = 0.72 + 0.28 * t.load;
      if (t.kind === 'heart') {
        x.save();
        x.translate(0, -s * 0.98);
        x.scale(full, full);
        x.fillStyle = blend(c, '#1a1030', 0.18);
        heart(x, s * 0.68);
        x.translate(-s * 0.03, -s * 0.05);
        x.fillStyle = c;
        heart(x, s * 0.6);
        x.restore();
      } else {
        x.fillStyle = blend(c, '#1a1030', 0.2);
        for (const [a, b, r] of t.blobs) disc(x, a * s * full * 0.88, b * s * 0.86 + s * 0.05, r * s * full * 0.84);
        x.fillStyle = c;
        for (const [a, b, r] of t.blobs) disc(x, a * s * full * 0.84 - s * 0.03, b * s * 0.86, r * s * full * 0.76);
        x.fillStyle = blend(c, '#ffffff', 0.09);
        for (const [a, b, r] of t.blobs.slice(2, 5))
          disc(x, a * s * 0.8 - s * 0.1, b * s * 0.86 - s * 0.08, r * s * full * 0.4);
      }
    }
    x.restore();
  },
  bulbs(s, t) {
    const { x, now } = stage;
    for (let i = 0; i < 9; i++) {
      const row = Math.floor(i / 3),
        u = ((i % 3) - 1) * (0.32 - row * 0.09) + (row % 2) * 0.05,
        v = -0.1 - row * 0.41 + Math.abs((i % 3) - 1) * 0.05,
        c = RAINBOW[(i + Math.floor(t.p)) % 5],
        on = 0.45 + 0.55 * Math.sin(now * 2.6 + i * 1.9 + t.p);
      x.fillStyle = alpha(c, 0.24 * on);
      disc(x, u * s, v * s, s * 0.1);
      x.fillStyle = blend(c, '#ffffff', 0.35 * on);
      disc(x, u * s, v * s, s * 0.032);
    }
    x.fillStyle = '#ffe37a';
    x.save();
    x.translate(0, -s * 1.52);
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10 - TAU / 4,
        r = s * (i % 2 ? 0.045 : 0.1);
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    x.fill();
    x.restore();
  },
  home(h, dt, hot) {
    const { x, now, look } = stage,
      [px, py] = this.spot(h.u),
      s = this.homeSize(h);
    h.hot = mix(h.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    x.save();
    x.translate(px, py);
    x.scale(1 + h.hot * 0.06, 1 + h.hot * 0.06);
    x.fillStyle = lit(h.wall, 0.1);
    x.fillRect(-s * 0.6, -s * 0.8, s * 1.2, s * 1.1);
    x.beginPath();
    x.moveTo(-s * 0.6, -s * 0.78);
    x.lineTo(0, -s * 1.36);
    x.lineTo(s * 0.6, -s * 0.78);
    x.fill();
    x.fillStyle = lit('#6a4a42', 0.1);
    x.fillRect(s * 0.28, -s * 1.5, s * 0.18, s * 0.5);
    x.strokeStyle = look.white ? pale('#ffffff', 0.05) : lit(h.roof, 0.05);
    x.lineWidth = s * 0.17;
    x.lineCap = x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(-s * 0.72, -s * 0.72);
    x.lineTo(0, -s * 1.36);
    x.lineTo(s * 0.72, -s * 0.72);
    x.stroke();
    if (look.white) x.fillRect(s * 0.26, -s * 1.54, s * 0.22, s * 0.07);
    x.fillStyle = lit('#4a3230', 0.1);
    x.beginPath();
    x.roundRect(-s * 0.1, -s * 0.34, s * 0.2, s * 0.5, [s * 0.1, s * 0.1, 0, 0]);
    x.fill();
    if (look.lights)
      for (let i = 0; i < 7; i++) {
        const u = (i / 6) * 2 - 1;
        x.fillStyle = blend(RAINBOW[i % 5], '#ffffff', 0.3 + 0.3 * Math.sin(now * 3 + i * 2 + h.ph));
        disc(x, u * s * 0.66, -s * 1.3 + Math.abs(u) * s * 0.62, s * 0.045);
      }
    const flicker = 0.86 + 0.14 * Math.sin(now * 2.3 + h.ph);
    [-0.34, 0.34].forEach((u, i) => {
      h.glow[i] = mix(h.glow[i], h.on[i], Math.min(1, dt * 9));
      const l = h.glow[i] * flicker;
      if (l > 0.02) {
        const q = x.createRadialGradient(u * s, -s * 0.44, 0, u * s, -s * 0.44, s * 1.5);
        q.addColorStop(0, `rgba(255,196,92,${0.3 * l * (dark() ? 1 : 0.5)})`);
        q.addColorStop(1, 'rgba(255,196,92,0)');
        x.fillStyle = q;
        x.fillRect(u * s - s * 1.5, -s * 2, s * 3, s * 3);
      }
      x.fillStyle = blend(lit('#4d5f80', 0.1), '#ffcf6b', clamp(l, 0, 1));
      x.fillRect(u * s - s * 0.14, -s * 0.6, s * 0.28, s * 0.3);
      x.fillStyle = lit('#5a4038', 0.1);
      x.fillRect(u * s - s * 0.015, -s * 0.6, s * 0.03, s * 0.3);
      x.fillRect(u * s - s * 0.14, -s * 0.465, s * 0.28, s * 0.03);
    });
    // Smoke, while somebody is at home
    if (h.on[0] || h.on[1])
      for (let i = 0; i < 4; i++) {
        const k = (now * 0.16 + h.ph + i * 0.25) % 1;
        x.fillStyle = `rgba(222,226,244,${0.2 * (1 - k)})`;
        disc(
          x,
          s * 0.37 + Math.sin(k * 5 + h.ph) * s * 0.2 + k * s * 0.4,
          -s * 1.56 - k * s * 1.7,
          s * (0.09 + k * 0.27),
        );
      }
    x.restore();
  },
  beastly(dt) {
    const { x, W, look } = stage;
    if (!beast) {
      if ((this.beast -= dt) > 0) return;
      const way = Math.random() < 0.5 ? 1 : -1;
      beast = { kind: look.walks, way, u: way > 0 ? -0.05 : 1.05, hop: 0, fast: 1, step: 0, ball: 0, stop: rnd(3, 7) };
    }
    const b = beast;
    b.stop -= dt;
    // Now and then it stands still and looks around.
    const go = b.stop < 0 && b.stop > -1.8 && b.fast < 1.2 ? 0 : 1;
    if (b.stop < -1.8) b.stop = rnd(4, 9);
    b.fast = mix(b.fast, 1, dt * 0.35);
    b.ball = Math.max(0, b.ball - dt);
    b.go = mix(b.go ?? 1, go, Math.min(1, dt * 6));
    const v = (stage.phone ? 20 : 34) * b.fast * b.go * (b.kind === 'hedgehog' && !b.ball ? 0.55 : 1);
    b.u += (v * b.way * dt) / W;
    b.step += (v * dt) / 9;
    b.hop = Math.max(0, b.hop - dt * 1.7);
    const [px, py] = this.spot(b.u, 12 * unit()),
      jump = Math.sin(b.hop * Math.PI) * 38;
    b.sx = px;
    b.sy = py - jump;
    x.save();
    x.translate(px, py - jump);
    const k = unit() * (stage.phone ? 1.1 : 1);
    x.scale(b.way * k, k);
    BEASTS[b.kind](x, b, (c) => blend(c, NIGHT, time().dark * 0.62), stage.now);
    x.restore();
    if (b.u < -0.08 || b.u > 1.08) {
      beast = null;
      this.beast = rnd(6, 14);
    }
  },
  stands(dt, hot) {
    const { x, now, look } = stage,
      s = stand,
      [px, py] = this.spot(s.u, 14),
      tall = this.tall();
    s.hot = mix(s.hot, hot ? 1 : 0, Math.min(1, dt * 8));
    s.grow = Math.min(1, s.grow + dt * (s.grow < 0.05 ? 0.02 : 0.4));
    x.save();
    x.translate(px, py);
    x.scale(1 + s.hot * 0.05, 1 + s.hot * 0.05);
    if (look.stands === 'snowman') {
      s.hv -= 700 * dt;
      s.hat = Math.max(0, s.hat + s.hv * dt);
      if (!s.hat) s.hv = Math.max(0, s.hv);
      const g = clamp((s.grow - 0.03) / 0.9, 0.02, 1);
      x.scale(1, g);
      snowman(x, tall * 0.55, s.hat / g);
    } else if (look.stands === 'fire') this.fire(tall, s, dt);
    else if (look.stands === 'mill') this.mill(tall, s, dt);
    else {
      s.ghost = Math.max(0, s.ghost - dt);
      if (s.ghost) {
        const k = 1 - s.ghost / 1.8;
        x.save();
        x.globalAlpha = Math.sin(k * Math.PI) * 0.9;
        x.translate(Math.sin(k * 9) * 14, -tall * 0.7 - k * 120);
        x.fillStyle = '#eef1ff';
        x.beginPath();
        x.arc(0, 0, 19, Math.PI, 0);
        x.lineTo(19, 28);
        for (let i = 0; i < 4; i++) x.quadraticCurveTo(19 - i * 9.5 - 4.7, i % 2 ? 34 : 18, 19 - (i + 1) * 9.5, 28);
        x.fill();
        x.fillStyle = '#2a1c3f';
        disc(x, -6, -1, 3);
        disc(x, 6, -1, 3);
        disc(x, 0, 8, 3.6);
        x.restore();
      }
      s.glow = mix(s.glow ?? 1, s.on, Math.min(1, dt * 7));
      const l = s.glow * (0.85 + 0.15 * Math.sin(now * 7));
      this.halo(0, -tall * 0.45, tall * 2, `255,170,60`, 0.34 * l);
      x.translate(0, -tall * 0.4);
      pumpkin(x, tall * 0.5, l);
    }
    x.restore();
  },
  halo(px, py, r, c, o) {
    const { x } = stage,
      q = x.createRadialGradient(px, py, 0, px, py, r);
    q.addColorStop(0, `rgba(${c},${o})`);
    q.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = q;
    x.fillRect(px - r, py - r, r * 2, r * 2);
  },
  fire(tall, s, dt) {
    const { x, now } = stage;
    s.glow = mix(s.glow ?? 1, s.on, Math.min(1, dt * 5));
    this.halo(
      0,
      -tall * 0.4,
      tall * 3.4,
      '255,160,70',
      (dark() ? 0.36 : 0.14) * s.glow * (0.88 + 0.12 * Math.sin(now * 9)),
    );
    for (const [c, w, h, p] of [
      ['#ff6a3a', 0.42, 1.15, 0],
      ['#ffa63f', 0.3, 0.85, 2],
      ['#ffe37a', 0.17, 0.52, 4],
    ]) {
      const k = s.glow,
        b = Math.sin(now * 8 + p) * 0.1,
        top = -tall * h * k * (1 + 0.1 * Math.sin(now * 11 + p));
      if (k < 0.03) break;
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(-tall * w, 0);
      x.quadraticCurveTo(-tall * w * 1.1, top * 0.5, tall * b, top);
      x.quadraticCurveTo(tall * w * 1.2, top * 0.45, tall * w, 0);
      x.fill();
    }
    x.lineCap = 'round';
    x.lineWidth = tall * 0.17;
    for (const [a, b, c] of [
      [-1, 1, '#6a4634'],
      [1, -1, '#7d5540'],
    ]) {
      x.strokeStyle = lit(c);
      x.beginPath();
      x.moveTo(a * tall * 0.52, tall * 0.08);
      x.lineTo(b * tall * 0.42, -tall * 0.1);
      x.stroke();
    }
    if (s.on && Math.random() < 0.1) {
      const [px, py] = this.spot(stand.u, 14);
      spark(px + rnd(-9, 9), py - tall, '#ffb45a', 1.4);
    }
  },
  mill(tall, s, dt) {
    const { x } = stage;
    s.push *= 1 - Math.min(1, dt * 0.7);
    s.spin += (0.55 + s.push + Math.min(4, Math.abs(stage.mouse.vx) * 0.002)) * dt;
    x.fillStyle = blend('#efe2cc', NIGHT, time().dark * 0.62);
    x.beginPath();
    x.moveTo(-tall * 0.19, tall * 0.06);
    x.lineTo(-tall * 0.12, -tall * 0.68);
    x.lineTo(tall * 0.12, -tall * 0.68);
    x.lineTo(tall * 0.19, tall * 0.06);
    x.fill();
    x.fillStyle = 'rgba(20,16,40,.14)';
    x.beginPath();
    x.moveTo(tall * 0.04, tall * 0.06);
    x.lineTo(tall * 0.03, -tall * 0.68);
    x.lineTo(tall * 0.12, -tall * 0.68);
    x.lineTo(tall * 0.19, tall * 0.06);
    x.fill();
    x.fillStyle = lit('#a8483d');
    x.beginPath();
    x.moveTo(-tall * 0.15, -tall * 0.67);
    x.quadraticCurveTo(0, -tall * 1.0, tall * 0.15, -tall * 0.67);
    x.fill();
    x.fillStyle = dark() ? '#ffcf6b' : lit('#4d5f80');
    x.fillRect(-tall * 0.04, -tall * 0.4, tall * 0.08, tall * 0.1);
    x.fillStyle = lit('#5a4038');
    x.beginPath();
    x.roundRect(-tall * 0.05, -tall * 0.13, tall * 0.1, tall * 0.19, [tall * 0.05, tall * 0.05, 0, 0]);
    x.fill();
    x.translate(0, -tall * 0.74);
    x.rotate(s.spin);
    for (let i = 0; i < 4; i++) {
      x.rotate(TAU / 4);
      x.fillStyle = lit('#6a4a38');
      x.fillRect(-tall * 0.012, -tall * 0.52, tall * 0.024, tall * 0.52);
      x.fillStyle = alpha(pale('#fff6e4'), 0.92);
      x.fillRect(tall * 0.012, -tall * 0.51, tall * 0.115, tall * 0.4);
      x.fillStyle = 'rgba(60,40,50,.25)';
      for (let k = 1; k < 4; k++) x.fillRect(tall * 0.012, -tall * (0.51 - k * 0.1), tall * 0.115, 1);
    }
    x.fillStyle = lit('#3a2a28');
    disc(x, 0, 0, tall * 0.035);
  },
  sprouted(s, dt) {
    const { x, now } = stage,
      [px, y] = this.sproutAt(s),
      py = y + 10;
    s.t += dt;
    const e = Math.min(1, s.t * 2.6),
      up = e < 1 ? 1 + Math.sin(e * Math.PI) * 0.35 - (1 - e) * (1 - e) : 1,
      day = (c) => blend(c, NIGHT, time().dark * 0.55),
      k = 14 * s.s * Math.max(0.05, up);
    if (s.kind === 'chick') {
      // It hops away over the hill.
      s.u += (s.way * 26 * dt) / stage.W;
      s.p += dt;
      if (s.u < -0.05 || s.u > 1.05) return sprouts.splice(sprouts.indexOf(s), 1);
      x.save();
      x.translate(px, py - 8 - Math.abs(Math.sin(s.p * 6)) * 11);
      x.scale(s.way, 1);
      chick(x, 11 * s.s);
      return x.restore();
    }
    x.save();
    x.translate(px, py);
    x.scale(s.flip, 1);
    x.rotate(Math.sin(now * 1.2 + s.p) * 0.05);
    if (s.kind === 'snowman') {
      x.scale(1, Math.max(0.05, up));
      snowman(x, 17 * s.s);
    } else if (s.kind === 'egg') {
      x.translate(0, -k * 0.8);
      x.rotate(Math.sin(now * 2 + s.p) * 0.08);
      egg(x, k * 0.95, day(s.c), day('#ffffff'));
    } else if (s.kind === 'pumpkin') {
      s.glow = mix(s.glow ?? 1, s.on, Math.min(1, dt * 8));
      this.halo(0, -k * 0.7, k * 3, '255,170,60', 0.3 * s.glow);
      x.translate(0, -k * 0.75);
      pumpkin(x, k, s.glow);
    } else if (s.kind === 'mushroom') {
      x.fillStyle = day('#f3e6d0');
      x.beginPath();
      x.roundRect(-k * 0.24, -k * 0.9, k * 0.48, k, k * 0.2);
      x.fill();
      x.fillStyle = day(s.c);
      x.beginPath();
      x.moveTo(-k, -k * 0.75);
      x.bezierCurveTo(-k * 0.9, -k * 1.9, k * 0.9, -k * 1.9, k, -k * 0.75);
      x.quadraticCurveTo(0, -k * 0.5, -k, -k * 0.75);
      x.fill();
      if (s.c === '#c8443f') {
        x.fillStyle = day('#ffffff');
        for (const [a, b, r] of [
          [-0.45, -1.05, 0.14],
          [0.05, -1.3, 0.16],
          [0.5, -1.02, 0.12],
        ])
          disc(x, a * k, b * k, r * k);
      }
    } else {
      const high = k * 1.9;
      x.strokeStyle = day('#4f8a48');
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(0, 2);
      x.quadraticCurveTo(3, -high * 0.5, 0, -high);
      x.stroke();
      x.save();
      x.translate(2, -high * 0.4);
      x.rotate(-0.6);
      piece(x, 'petal', k * 0.28, day('#5f9a50'));
      x.restore();
      x.translate(0, -high);
      if (s.kind === 'rose') {
        x.fillStyle = day('#d93f63');
        heart(x, k * 0.52);
        x.fillStyle = day('#ff8fa8');
        heart(x, k * 0.26);
      } else {
        x.fillStyle = day(s.c);
        for (let i = 0; i < 6; i++)
          disc(x, Math.cos((i * TAU) / 6) * k * 0.36, Math.sin((i * TAU) / 6) * k * 0.36, k * 0.24);
        x.fillStyle = day('#f2b33e');
        disc(x, 0, 0, k * 0.24);
      }
    }
    x.restore();
  },
  // Lines in the air, after somebody has touched the windmill
  wind(dt) {
    if (!(this.gust > 0)) return;
    this.gust -= dt * 0.8;
    const { x, W, H } = stage,
      [px] = this.spot(stand.u);
    x.strokeStyle = `rgba(255,255,255,${0.4 * Math.sin(Math.max(0, this.gust) * Math.PI)})`;
    x.lineWidth = 2;
    x.lineCap = 'round';
    x.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = px - 170 + i * 37 + (1 - this.gust) * W * 0.55,
        b = H * (0.58 + ((i * 37) % 23) / 100);
      x.moveTo(a, b);
      x.bezierCurveTo(a + 40, b - 9, a + 70, b + 9, a + 105, b);
      if (i % 3 === 0) x.bezierCurveTo(a + 128, b - 8, a + 122, b - 24, a + 108, b - 15);
    }
    x.stroke();
  },
  // Snow, petals or leaves in the wind of the pointer
  weather(dt) {
    const { x, W, H, now, mouse, look } = stage,
      kind = look.falls;
    if (kind === 'firefly' && !dark()) return this.butterflies(dt);
    for (const f of air) {
      const floats = kind === 'firefly' || kind === 'bat' || kind === 'heart';
      const d = Math.hypot(f.x - mouse.x, f.y - mouse.y);
      if (d < 130) {
        f.vx += mouse.vx * 0.05 * (1 - d / 130);
        f.vy += mouse.vy * 0.05 * (1 - d / 130);
      }
      f.vx *= 1 - Math.min(1, dt * 1.8);
      f.vy *= 1 - Math.min(1, dt * 1.8);
      const drift = kind === 'bat' ? 60 * (f.p > 3 ? 1 : -1) : Math.sin(now * 0.8 + f.p) * 14;
      f.x += (drift + f.vx) * f.z * dt;
      f.y +=
        ((floats
          ? kind === 'heart'
            ? -18
            : Math.sin(now * 1.1 + f.p * 2) * 16
          : { snow: 34, petal: 26, leaf: 30 }[kind]) +
          f.vy) *
        f.z *
        dt;
      f.a += dt * 0.7 * f.z;
      if (f.y > H + 14) Object.assign(f, { y: -12, x: rnd(0, W) });
      if (f.y < -16) Object.assign(f, { y: kind === 'firefly' ? 0.6 * H : H + 10, x: rnd(0, W) });
      if (f.x < -24) f.x = W + 20;
      if (f.x > W + 24) f.x = -20;
      if (kind === 'firefly') {
        if (f.y < H * 0.5) f.y += dt * 40;
        const l = Math.max(0, Math.sin(now * 1.3 + f.p * 3));
        x.fillStyle = `rgba(255,232,138,${0.2 * l})`;
        disc(x, f.x, f.y, 9 * f.z);
        x.fillStyle = `rgba(255,244,190,${l})`;
        disc(x, f.x, f.y, 2 * f.z);
        continue;
      }
      x.save();
      x.globalAlpha = kind === 'heart' ? 0.5 : kind === 'bat' ? 0.9 : 0.82;
      x.translate(f.x, f.y);
      if (kind !== 'bat' && kind !== 'heart') x.rotate(f.a);
      if (kind === 'petal' || kind === 'leaf') x.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(f.a * 1.7)));
      piece(x, kind, { snow: 2.4, petal: 4, leaf: 4.4, heart: 5, bat: 6 }[kind] * f.z, f.c, now + f.p);
      x.restore();
    }
  },
  butterflies(dt) {
    const { x, W, H, now, mouse } = stage;
    air.slice(0, stage.phone ? 4 : 9).forEach((f, i) => {
      const flee = near(f.x, f.y, 90) ? 1 : 0;
      f.vx = mix(f.vx, Math.sin(now * 0.7 + f.p * 4) * 46 + flee * Math.sign(f.x - mouse.x) * 220, Math.min(1, dt * 3));
      f.vy = mix(f.vy, Math.cos(now * 0.9 + f.p * 3) * 26 + (H * 0.8 - f.y) * 0.12 - flee * 200, Math.min(1, dt * 3));
      f.x = (f.x + f.vx * dt + W) % W;
      f.y = clamp(f.y + f.vy * dt, H * 0.1, H * 0.96);
      x.save();
      x.translate(f.x, f.y);
      x.rotate(clamp(f.vx / 90, -0.7, 0.7));
      const flap = 0.3 + 0.7 * Math.abs(Math.sin(now * 9 + f.p)),
        c = RAINBOW[i % 5];
      for (const g of [1, -1]) {
        x.save();
        x.scale(g * flap, 1);
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(0, -1);
        x.bezierCurveTo(4, -15, 18, -14, 15, -5);
        x.quadraticCurveTo(13, 1, 0, 1);
        x.fill();
        x.fillStyle = blend(c, '#1a1030', 0.22);
        x.beginPath();
        x.moveTo(0, 0);
        x.bezierCurveTo(9, 0, 13, 6, 8, 10);
        x.quadraticCurveTo(3, 11, 0, 2);
        x.fill();
        x.fillStyle = '#ffffffb0';
        disc(x, 10.5, -7.5, 2);
        x.restore();
      }
      x.fillStyle = '#2a2030';
      x.beginPath();
      x.ellipse(0, 0, 1.5, 6.5, 0, 0, TAU);
      x.fill();
      x.strokeStyle = '#2a2030';
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(-3.5, -11);
      x.lineTo(0, -6);
      x.lineTo(3.5, -11);
      x.stroke();
      x.restore();
    });
  },
};
