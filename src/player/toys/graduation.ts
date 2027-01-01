// Well done: the cap goes through the hoop, and an owl keeps an eye on it
import {
  type Toy,
  TAU,
  calm,
  w,
  h,
  x,
  clock,
  hand,
  wk,
  act,
  seed,
  sp,
  nudge,
  clamp,
  mix,
  ease,
  note,
  noise,
  ball,
  oval,
  box,
  shape,
  at,
  drawBits,
  cursor,
  ev,
  wg,
  sk,
  bump,
  come,
  dig,
  to,
  eye,
  stroke,
  snore,
  holdable,
  whee,
  win,
} from './engine.ts';

type Cap = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  s: string;
  t: number;
  in?: boolean;
  done?: boolean;
  aim?: number;
};
const T = { hits: 0 } as Toy;
let caps: Cap[],
  ready: number,
  net: number,
  nv: number,
  look: number,
  shut: number,
  flap: number,
  show2: number,
  rim: number,
  rv: number,
  dark: number;
const land = () => -66;
const post = () => Math.min(w * 0.72, 330);
const ring = () => ({ x: post() - 62, y: -258, r: 31 });
const rest = () => ({ x: -Math.min(w * 0.64, 280), y: -116 });
T.reset = () => {
  T.hits = 0;
  caps = [];
  ready = 1;
  net = 0;
  nv = 0;
  look = -0.6;
  shut = 0;
  flap = 0;
  show2 = 0;
  rim = 0;
  rv = 0;
  dark = 0;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  if (n === 5) {
    show2 = 9;
    dark = 1;
  }
};
T.resized = () => {
  caps = [];
};
holdable(T, rest, () => ready > 0.6);
T.thrown = (vx, vy) => {
  cursor('default');
  ready = 0;
  const q = ring(),
    dx = q.x - hand.x,
    up = hand.y - q.y + 6,
    v = Math.hypot(vx, vy);
  // It has to come down through the ring. A throw that is a bit too flat, too hard or too soft gets some help, a wild one doesn't.
  if (vx > 0 && dx > 30 && v > 260) {
    const low = Math.atan2(2 * up + 0.4 * dx, dx);
    let t = Math.atan2(-vy, vx);
    if (t < low && low - t < 0.8) t = mix(t, low, 0.95);
    const room = dx * Math.tan(t) - up;
    if (t < 1.4 && room > 0) {
      const best = Math.sqrt((500 * dx * dx) / room) / Math.cos(t),
        z = Math.log(v / best),
        n = Math.abs(z) / (z > 0 ? 1.45 : 0.95),
        k = best * Math.exp(z * (n < 1 ? 1 - 0.93 * (1 - n ** 3) : 1));
      vx = k * Math.cos(t);
      vy = -k * Math.sin(t);
    }
  }
  caps.push({ x: hand.x, y: hand.y, px: hand.x, py: hand.y, vx, vy, a: 0, va: clamp(vx / 160, -5, 5), s: 'fly', t: 0 });
  if (caps.length > 8) caps.shift();
  if (Math.hypot(vx, vy) > 300) noise(900, 0.18, 0.05);
};
T.step = (dt) => {
  ready = Math.min(1, ready + dt * 3.2);
  nv += (-170 * net - 7 * nv) * dt;
  net += nv * dt;
  rv += (-420 * rim - 9 * rv) * dt;
  rim += rv * dt;
  shut = Math.max(0, shut - dt);
  flap = Math.max(0, flap - dt * 0.9);
  if (T.hits === 5) {
    const was = show2;
    show2 += dt;
    for (const q of [0.4, 0.8, 1.2, 1.6]) if (was < q && show2 >= q) note(784, 0, 0.12, 0.04);
    if (show2 > 4.2) {
      if (!dark) {
        note(420, 0, 0.5, 0.05, 60);
        noise(1800, 0.12, 0.05);
      }
      dark = Math.min(1, dark + dt * 2.5);
    }
  }
  const R = ring(),
    P = post();
  let see = null;
  for (const c of caps) {
    c.t += dt;
    c.px = c.x;
    c.py = c.y;
    if (c.s === 'lie') {
      if (c.t > 4) c.s = 'gone';
      continue;
    }
    c.vy += 1000 * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.a += c.va * dt;
    see = c;
    for (const s of [-1, 1]) {
      const rx = R.x + s * R.r,
        dx = c.x - rx,
        dy = c.y - R.y,
        d = Math.hypot(dx, dy);
      if (d < 13 && d > 0) {
        const nx = dx / d,
          ny = dy / d,
          vn = c.vx * nx + c.vy * ny;
        if (vn < 0) {
          c.vx -= 1.5 * vn * nx;
          c.vy -= 1.5 * vn * ny;
          c.x = rx + nx * 13;
          c.y = R.y + ny * 13;
          rv += clamp(vn / 60, -5, 5);
          c.va *= -0.6;
          note(330, 0, 0.16, 0.05, 300);
        }
      }
    }
    const bx = P - 24;
    if (c.y > -346 && c.y < -232 && c.px <= bx - 12 && c.x > bx - 12) {
      c.x = bx - 12;
      c.vx *= -0.5;
      rv += 3;
      note(140, 0, 0.12, 0.09, 100);
      noise(300, 0.08, 0.1);
    }
    if (!c.in && c.py < R.y && c.y >= R.y && Math.abs(c.x - R.x) < R.r - 6) {
      c.vx *= 0.3;
      c.vy *= 0.55;
      nv += 9;
      noise(2600, 0.2, 0.07);
      flap = 1;
      c.in = true;
      if (T.hits < 5) win(T, R.x - 6, R.y - 40);
    }
    if (!c.done && (c.x > P + 40 || (c.y > R.y + 60 && !c.in))) {
      c.done = true;
      if (!c.in && (c.y < -330 || Math.abs(c.x - R.x) > 130)) {
        shut = 1.7;
        if (c.x > P) whee();
        else note(300, 0.1, 0.3, 0.04, 210);
      }
    }
    const g = land() - 6;
    if (c.y > g) {
      c.y = g;
      if (c.vy > 130) {
        c.vy *= -0.32;
        c.vx *= 0.5;
        c.va *= 0.4;
        noise(420, 0.06, 0.05);
      } else {
        c.s = 'lie';
        c.t = 0;
      }
      c.aim ??= Math.round(c.a / TAU) * TAU;
    }
    if (c.aim !== undefined) c.a = to(c.a, c.aim, 10, dt);
    if (Math.abs(c.x) > w + 70) c.s = 'gone';
  }
  caps = caps.filter((c) => c.s !== 'gone');
  const g = see || (hand.on ? hand : { x: rest().x });
  look = to(look, clamp((g.x - P) / 150, -1, 1), 7, dt);
};
const cap = () => {
  shape('M-15 0V9C-10 16 10 16 15 9V0z', '#26315a');
  shape('M0-12L30 0 0 11-30 0z', '#f2cf66');
  shape('M0-12L30 0 0 11z', '#d9b14a');
  ball(0, -1, 2.4, '#fff3c4');
  stroke('#fff3c4', 2, () => {
    x.moveTo(0, -1);
    x.lineTo(20, 4);
    x.lineTo(21, 14);
  });
  box(18.4, 13, 5.4, 8, 1.6, '#e8786f');
};
const FONT: Record<string, string> = {
  B: '110101110101110',
  R: '110101110101101',
  A: '010101111101101',
  V: '101101101101010',
  O: '010101101101010',
  0: '111101101101111',
  1: '010110010010111',
  2: '110001010100111',
  3: '110001010001110',
  4: '101101111001001',
  5: '111100110001110',
};
const dots = (text: string, cx: number, cy: number, k: number, c: string) => {
  const wd = text.length * 4 * k - k;
  [...text].forEach((ch, n) =>
    [...FONT[ch]].forEach((b, i) => {
      if (+b) box(cx - wd / 2 + (n * 4 + (i % 3)) * k, cy + Math.floor(i / 3) * k, k * 0.86, k * 0.86, 0.8, c);
    }),
  );
};
// How far it has ducked, kept on the drawing itself
type Peeking = { h?: number };
const owl = () => {
  const P = post(),
    up = Math.sin(Math.PI * Math.min(1, flap * 1.4)) * 9,
    tired = dark === 1 && !hand.on && !caps.some((c) => c.s === 'fly');
  at(P + 2, -432 - up, 0, 1, () => {
    const land2 = wk > 0.95 && wk < 1.6,
      fl = land2 || flap > 0 ? Math.sin(clock * 34) * 0.8 : 0,
      hide = shut > 0.15 ? 1 : 0;
    (owl as Peeking).h = to((owl as Peeking).h || 0, hide, 9, 1 / 60);
    for (const q of [-7, 7])
      stroke('#e8a040', 3, () => {
        x.moveTo(q, 0);
        x.lineTo(q, 4 + up);
      });
    oval(0, -21, 20, 24, '#8a6a4e');
    oval(0, -16, 13, 17, '#d8c0a0');
    for (let i = 0; i < 6; i++)
      shape2(-7 + (i % 3) * 7, -20 + Math.floor(i / 3) * 8, () =>
        stroke('#a88866', 1.8, () => {
          x.moveTo(-2.4, 0);
          x.lineTo(0, 2.6);
          x.lineTo(2.4, 0);
        }),
      );
    at(look * 3, -47, 0, 1, () => {
      shape('M-20-2L-20-24-8-15H8L20-24 20-2z', '#8a6a4e');
      oval(0, -2, 20, 17, '#8a6a4e');
      const f = look * 5;
      for (const s of [-1, 1]) {
        ball(s * 8 + f, -4, 8.6, '#f3e6cf');
        eye(s * 8 + f + look * 1.5, -4, 4.8, look, 0.2, tired ? 0 : flap > 0.25 ? -1 : 1, '#2a1f18');
      }
      shape2(f * 1.25, 2, () => shape('M-3.4-2L3.4-2 0 5z', '#e8a040'));
    });
    for (const s of [-1, 1]) {
      x.save();
      x.scale(s, 1);
      x.translate(17, -30);
      x.rotate(-fl * 0.9 - (owl as Peeking).h! * 2.5 - (land2 || flap > 0 ? 0.7 : 0));
      shape('M0-4C10 4 10 22 1 31-7 22-7 4 0-4z', '#6e523b');
      stroke('#8a6a4e', 1.8, () => {
        x.moveTo(1, 8);
        x.lineTo(1, 22);
      });
      x.restore();
    }
    if (tired) snore(20, -66, '#c9d3ee');
  });
};
const shape2 = (a: number, b: number, f: () => void) => at(a, b, 0, 1, f);
T.host = (a, b) => {
  const r = rest(),
    g = land();
  return Math.abs(a - r.x) < 52 && b > g - 78 && b < g + 12;
};
T.tune = [392, 523, 659, 784];
// 0 the cap hops, 1 tips, 2 a spotlight looks around, 3 somebody opens their eyes in the dark, 4 the cap sparkles
T.takes = { 2: 4, 3: 3 };
T.ember = (k) => {
  const g = land(),
    r = rest();
  if (sp === 1) return;
  if (act === 2) {
    const a = mix(-w * 0.8, w * 0.8, 0.5 - 0.5 * Math.cos(TAU * sp)) * (seed < 0.5 ? 1 : -1),
      v = Math.sin(Math.PI * sp) * k;
    oval(a, g + 18, 84, 11, `rgba(255,240,190,${0.22 * v})`);
    x.beginPath();
    x.moveTo(a * 0.4 - 8, -h);
    x.lineTo(a * 0.4 + 8, -h);
    x.lineTo(a + 80, g + 18);
    x.lineTo(a - 80, g + 18);
    x.closePath();
    const q = x.createLinearGradient(0, -h * 0.75, 0, g);
    q.addColorStop(0, 'rgba(255,240,190,0)');
    q.addColorStop(1, `rgba(255,240,190,${0.1 * v})`);
    x.fillStyle = q;
    x.fill();
  }
  if (act === 3) {
    const o = Math.min(1, nudge * 2.2) * (Math.abs(sp - 0.55) < 0.05 ? Math.abs(sp - 0.55) / 0.05 : 1) * k,
      a = w * (0.25 + 0.5 * seed);
    for (const s of [-1, 1])
      at(a + s * 9, g - 34, 0, 1, () => {
        x.scale(1, Math.max(0.01, o));
        ball(0, 0, 6.5, '#f0d890');
        ball(seed < 0.5 ? -2 : 2, 0, 3, '#1a1410');
      });
  }
  if (act === 4)
    for (let i = 0; i < 3; i++) {
      const t = clamp(sp * 1.9 - i * 0.4, 0, 1);
      at(r.x + [-22, 20, 2][i], g - [58, 62, 76][i], t, Math.sin(Math.PI * t) * k, () =>
        shape('M0-10Q1.4-1.4 10 0 1.4 1.4 0 10-1.4 1.4-10 0-1.4-1.4 0-10z', '#ffe6a8'),
      );
    }
};
T.busy = () => caps.some((c) => c.s === 'fly') || (T.hits === 5 && dark < 1);
T.draw = (al) => {
  const P = post(),
    R = ring(),
    g = land();
  box(-w - 4, g, 2 * w + 8, 90, 0, '#3b2f3c');
  box(-w - 4, g, 2 * w + 8, 5, 0, '#8a6a58');
  for (let i = 0; i < 3; i++) box(-w - 4, g + 20 + i * 19, 2 * w + 8, 1.6, 0, '#2c2330');
  oval(P - 40, g + 18, 110 * sk(0.2, 0.9), 11, 'rgba(255,240,190,.09)');
  oval(rest().x, g + 18, 74 * sk(0, 0.6), 9, 'rgba(255,240,190,.09)');
  // Post, board, scoreboard
  dig(g + 4, h * 0.7, 0.3, 1.2, () => {
    box(P + 2, -340, 11, 340 + g, 2, '#5a6488');
    box(P + 2, -340, 4, 340 + g, 2, '#8a95bd');
    box(P - 16, g - 8, 46, 11, 4, '#3c4568');
    box(P - 24, -346, 9, 114, 3, '#e9edf8');
    box(P - 24, -346, 3, 114, 1.5, '#fff');
    box(P - 24, -300, 9, 34, 0, '#e8786f');
    box(P - 15, -290, 20, 8, 0, '#5a6488');
    const bw = 108,
      sx = Math.min(P + 2, w - bw / 2 - 6) - bw / 2;
    box(P + 2, -372, 9, 34, 0, '#5a6488');
    box(sx, -430, bw, 60, 7, '#141a30');
    stroke('#5a6488', 4, () => x.roundRect(sx, -430, bw, 60, 7));
    if (T.hits < 5 || show2 < 0.6)
      dots(T.hits + '', sx + bw / 2, -421, 8, `rgba(255,209,102,${Math.floor(show2 * 10) % 2 ? 0.25 : 1})`);
    else if (dark < 1) {
      const on = Math.floor(show2 * 5) % 2 || show2 > 3.2;
      dots('BRAVO', sx + bw / 2, -412, 4.9, `rgba(111,207,151,${(on ? 1 : 0.35) * (1 - dark)})`);
      for (let i = 0; i < 9; i++)
        ball(sx + 10 + i * 11, i % 2 ? -424 : -376, 2.2, `hsla(${(i * 40 + clock * 200) % 360},80%,70%,${1 - dark})`);
    }
  });
  come(330, -230, 0.95, 1.75, owl);
  dig(g + 4, h * 0.7, 0.3, 1.2, () => {
    const ry = R.y + rim * 5,
      sway = net * 9;
    stroke('#b83f36', 4, () => {
      x.ellipse(R.x, ry, R.r, 6, 0, Math.PI, TAU);
    });
    for (const c of caps) {
      if (c.in && c.y < R.y + 60) continue;
      x.globalAlpha = c.s === 'lie' ? clamp(4 - c.t, 0, 1) : 1;
      at(mix(c.px, c.x, al), mix(c.py, c.y, al), c.a, 1, cap);
      x.globalAlpha = 1;
    }
    for (const c of caps) if (c.in && c.y < R.y + 60) at(mix(c.px, c.x, al), mix(c.py, c.y, al), c.a, 0.95, cap);
    x.globalAlpha = 0.85;
    for (let i = 0; i <= 6; i++) {
      const t = -1 + i / 3;
      for (const s of [-1, 1])
        stroke('#eef1fb', 1.6, () => {
          x.moveTo(R.x + t * R.r, ry + 4 * Math.sqrt(1 - t * t));
          x.quadraticCurveTo(
            R.x + (t + s * 0.16) * R.r * 0.8 + sway * 0.6,
            ry + 24,
            R.x + clamp(t + s * 0.33, -1, 1) * R.r * 0.62 + sway,
            ry + 46 + net * 7,
          );
        });
    }
    x.globalAlpha = 1;
    stroke('#ee6a5c', 5, () => {
      x.ellipse(R.x, ry, R.r, 6, 0, 0, Math.PI);
    });
    box(R.x + R.r - 1, ry - 3, P - 24 - R.x - R.r + 2, 6, 2, '#ee6a5c');
  });
  const r = rest();
  box(r.x - 36, g - 36, 72, 36, 4, '#6b3f52');
  box(r.x - 36, g - 36, 20, 36, 4, '#87536a');
  box(r.x - 42, g - 42, 84, 9, 3, '#a26a80');
  if (!hand.on)
    for (let i = 0; i < 1; i++)
      at(
        r.x,
        g - 50 - 9 * Math.abs(wg(0)) - 5 * ev(1) - 74 * bump(0, 0.85),
        wg(0) * 0.12 + 0.3 * ev(1) * (seed < 0.5 ? -1 : 1) + (calm ? 0 : TAU * sk(0, 0.85)),
        ease(ready),
        cap,
      );
  else at(hand.x, hand.y, 0, 1, cap);
  drawBits();
};
T.sways = () => dark === 1;
// For the robots in test/toys.mjs
T.probe = () => ({ hits: T.hits, rest: rest(), aim: [ring().x, ring().y - 6], g: 1000, dark, caps: caps.length });
export default T;
