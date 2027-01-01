// The sky that most scenes share: stars, northern lights, clouds, and a moon or a sun with a keyhole that sets the hour.
import { stage, burst, prize, shed, ring, spark, layer, near } from './stage.ts';
import type { Layer } from './stage.ts';
import { TAU, rnd, mix, blend, alpha, disc } from './paint.ts';
import { time, dark } from './light.ts';
type Cloud = {
  u: number; // across and down, from 0 to 1
  v: number;
  w: number;
  speed: number;
  rain: number;
  hot: number;
  puffs: number[][];
  x: number;
  y: number;
  pic: Layer;
  drops?: number[][];
  bolt?: number;
  path?: number[][];
};
type Meteor = { x: number; y: number; l: number; t: number };
type Orb = (s: typeof stage) => { x: number; y: number; r: number };
type Hit = { key?: unknown; cloud?: Cloud } | null | undefined;
let back: Layer,
  clouds: Cloud[],
  dots: { x: number; y: number; r: number; p: number; v: number }[],
  meteors: Meteor[],
  next: number,
  key: { turn: number; goal: number; hot: number; taps: number },
  aurora: HTMLCanvasElement,
  flash: number,
  place: Orb;
const meteor = () => meteors.push({ x: rnd(0.15, 1.1) * stage.W, y: rnd(-0.05, 0.3) * stage.H, l: rnd(90, 200), t: 0 });
const moon = () => place(stage);
// Where it hangs, unless a scene wants it elsewhere
const USUAL: Orb = ({ W, H, phone, view }) => {
  const r = Math.min(W * 0.13, H * 0.135, 118);
  return phone
    ? { x: 0.13 * W - view.x * 6, y: 0.075 * H - view.y * 4, r: r * 0.72 }
    : { x: 0.125 * W - view.x * 8, y: 0.36 * H - view.y * 6, r };
};
export const sky = {
  // How far everything is dark below: 1 lets the stars shine twice as bright.
  quiet: 0,
  shower: (n = 7) => {
    for (let i = 0; i < n; i++) meteor();
  },
  start({ at = USUAL, many = stage.phone ? 2 : 4 } = {}) {
    const { phone } = stage;
    place = at;
    this.quiet = 0;
    clouds = Array.from({ length: many }, (_, i) => ({
      u: (i + rnd(0.1, 0.8)) / many,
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
    })) as Cloud[];
    dots = Array.from({ length: phone ? 90 : 190 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.75,
      r: rnd(0.5, 1.9),
      p: rnd(0, TAU),
      v: rnd(0.6, 2.2),
    }));
    meteors = [];
    next = 2;
    flash = 0;
    key = { turn: 0, goal: 0, hot: 0, taps: 0 };
    aurora = document.createElement('canvas');
    aurora.width = 120;
    aurora.height = 70;
    this.paint();
  },
  paint() {
    const { W, H } = stage,
      t = time();
    back = layer(W, H, (x) => {
      const g = x.createLinearGradient(0, 0, 0, H);
      t.sky.forEach((c, i) => g.addColorStop([0, 0.42, 0.7, 0.95][i], c));
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
    });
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
  },
  hit(): Hit {
    const { mouse } = stage,
      m = moon();
    if (near(m.x, m.y, m.r)) return { key };
    const cloud = clouds.find(
      (c) => Math.abs(mouse.x - c.x - c.w / 2) < c.w * 0.45 && Math.abs(mouse.y - c.y - c.w * 0.24) < c.w * 0.18,
    );
    return cloud && { cloud };
  },
  press(hit: Hit) {
    if (hit?.key) return this.turnKey();
    const c = hit?.cloud;
    if (!c) return;
    if (c.rain > 0 && !stage.look.white) {
      flash = 1;
      c.bolt = 0.28;
      c.path = Array.from({ length: 7 }, (_, i) => [(i % 2 ? 1 : -1) * rnd(4, 18), i / 6]);
    }
    c.rain = 5;
    c.hot = 1;
  },
  turnKey() {
    const m = moon();
    key.goal += TAU / 4;
    ring(m.x, m.y, '#ffe9b0', m.r * 1.9);
    if (++key.taps % 4) {
      if (dark()) this.shower(5);
      else burst(m.x, m.y, 18, ['#f2c14e', '#ffe9b0', '#fff'], 1.1);
      return;
    }
    // A whole turn of the key, and the hour moves on.
    burst(m.x, m.y, 46, ['#f2c14e', '#ffe9b0', '#fff'], 1.4);
    prize(m.x, m.y, 'key', 24);
    stage.turn();
  },
  sparks() {
    const { mouse } = stage;
    for (let i = 0; i < 12; i++) spark(mouse.x + rnd(-10, 10), mouse.y + rnd(-10, 10));
  },
  draw(dt: number, hit?: Hit) {
    const { x, W, H, now, view, look } = stage,
      t = time();
    x.drawImage(back.c, 0, 0, W, H);
    if (t.stars > 0.3 && !(look.fireworks && stage.time !== 'night'))
      this.aurora(t.stars * (look.white ? 1 : 0.35) * (1 + this.quiet));
    if (t.stars) {
      x.fillStyle = '#ffffff';
      for (const s of dots) {
        x.globalAlpha = Math.min(1, (0.35 + 0.6 * Math.abs(Math.sin(now * s.v + s.p))) * t.stars * (1 + this.quiet));
        disc(x, s.x * W - view.x * 4, s.y * H - view.y * 3, s.r * (1 + 0.35 * this.quiet));
      }
      x.globalAlpha = 1;
      if ((next -= dt) < 0) {
        next = this.quiet > 0.5 ? rnd(0.3, 1.2) : rnd(3, 8);
        meteor();
      }
    }
    this.meteors(dt);
    this.orb(dt, hit?.key);
    this.clouds(dt, hit?.cloud);
    if (flash > 0) {
      x.fillStyle = `rgba(235,240,255,${flash * 0.35})`;
      x.fillRect(0, 0, W, H);
      flash -= dt * 3;
    }
  },
  aurora(power: number) {
    const { x, W, H, now, view } = stage,
      w = aurora.width,
      h = aurora.height,
      a = aurora.getContext('2d')!;
    a.clearRect(0, 0, w, h);
    a.globalCompositeOperation = 'lighter';
    (
      [
        ['88,201,180', 0.17, 0.17],
        ['140,110,240', 0.27, 0.15],
        ['88,170,240', 0.1, 0.11],
      ] as const
    ).forEach(([c, y, o], k) => {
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
  meteors(dt: number) {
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
  orb(dt: number, hot: unknown) {
    const { x, now } = stage,
      m = moon(),
      sun = stage.time === 'day',
      low = stage.time === 'dawn' || stage.time === 'dusk';
    key.hot = mix(key.hot, hot ? 1 : 0, Math.min(1, dt * 6));
    key.turn = mix(key.turn, key.goal, Math.min(1, dt * 5));
    const [inner, outer] = sun ? ['#fff6cf', '#ffd24a'] : low ? ['#ffe9b8', '#ff9f5a'] : ['#ffe29a', '#dda63a'];
    let g = x.createRadialGradient(m.x, m.y, m.r * 0.6, m.x, m.y, m.r * (2.7 + key.hot));
    g.addColorStop(0, alpha(blend(outer, '#ffffff', 0.15), 0.42 + 0.3 * key.hot));
    g.addColorStop(1, alpha(blend(outer, '#ffffff', 0.15), 0));
    x.fillStyle = g;
    x.fillRect(m.x - m.r * 4, m.y - m.r * 4, m.r * 8, m.r * 8);
    x.save();
    x.translate(m.x, m.y);
    if (sun || low) {
      x.save();
      x.rotate(now * 0.06 + key.turn * 0.5);
      x.fillStyle = alpha(blend(outer, '#ffffff', 0.3), 0.32 + 0.25 * key.hot);
      for (let i = 0; i < 14; i++) {
        x.rotate(TAU / 14);
        const l = m.r * (1.34 + 0.09 * Math.sin(now * 1.7 + i * 2.2) + 0.12 * key.hot);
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
    x.rotate(key.turn);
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
  clouds(dt: number, hot?: Cloud) {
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
      if (c.bolt! > 0) {
        c.bolt! -= dt;
        x.strokeStyle = '#fff6c4';
        x.lineWidth = 3.5;
        x.beginPath();
        x.moveTo(c.x + c.w / 2, c.y + c.w * 0.3);
        for (const [a, b] of c.path!) x.lineTo(c.x + c.w / 2 + a, c.y + c.w * 0.3 + b * H * 0.42);
        x.stroke();
      }
      const s = 1 + c.hot * 0.05;
      x.globalAlpha = dark() ? 0.78 : 0.94;
      x.drawImage(c.pic.c, c.x - (c.w * (s - 1)) / 2, c.y, c.w * s, c.w * 0.5 * s);
      x.globalAlpha = 1;
    }
  },
};
