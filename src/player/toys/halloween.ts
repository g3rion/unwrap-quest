// Halloween: a pumpkin with a sweet tooth
import {
  type Toy,
  TAU,
  calm,
  w,
  x,
  clock,
  hand,
  wk,
  act,
  seed,
  sp,
  sn,
  rnd,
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
  k01,
  sk,
  rise,
  to,
  shadow,
  terrain,
  stroke,
  snore,
  lead,
  holdable,
  whee,
  win,
} from './engine.ts';

type Sweet = {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  c: string;
  s: string;
  t: number;
  seen?: boolean;
  far?: boolean;
};
type Smoke = {
  x: number;
  y: number;
  t: number;
};
const T = { hits: 0 } as Toy;
const INK = ['#8b5fd0', '#5fb86a', '#e8507a', '#f2c14e', '#4fb3c9'];
let sweets: Sweet[],
  open: number,
  next: number,
  wide: boolean,
  chew: number,
  full: number,
  burp: number,
  smoke: Smoke[],
  look: number[],
  sad: number,
  sq: number,
  sv: number,
  ready: number,
  col: number,
  blink: number;
const land = (a: number) => -70 - 7 * Math.cos(a / 130 + 0.6);
const man = () => {
  const a = Math.min(w * 0.42, 230);
  return { x: a, y: land(a) - 62 };
};
const rest = () => {
  const a = -Math.min(w * 0.64, 280);
  return { x: a, y: land(a) - 66 };
};
const mouth = () => {
  const m = man();
  return [m.x - 4, m.y + 20];
};
T.reset = () => {
  T.hits = 0;
  sweets = [];
  open = 0;
  next = 1;
  wide = false;
  chew = 0;
  full = 0;
  burp = 0;
  smoke = [];
  look = [-1, 0];
  sad = 0;
  sq = 0;
  sv = 0;
  ready = 1;
  col = 0;
  blink = 0;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  col = n;
  if (n === 5) {
    full = 9;
    burp = 1;
  }
};
T.resized = () => {
  sweets = [];
};
holdable(T, rest, () => ready > 0.6);
T.thrown = (vx, vy) => {
  cursor('default');
  ready = 0;
  const [mx, my] = mouth();
  if (T.hits < 5) for (let i = 0; i < 2; i++) vy = lead(vx, vy, mx, my - 4, 1000, 200);
  sweets.push({
    x: hand.x,
    y: hand.y,
    px: hand.x,
    py: hand.y,
    vx,
    vy,
    a: 0,
    va: clamp(vx / 70, -14, 14),
    c: INK[col++ % 5],
    s: 'fly',
    t: 0,
  });
  if (sweets.length > 9) sweets.shift();
  if (Math.hypot(vx, vy) > 300) noise(1000, 0.14, 0.04);
};
T.step = (dt) => {
  ready = Math.min(1, ready + dt * 3.4);
  chew = Math.max(0, chew - dt);
  sad = Math.max(0, sad - dt);
  blink = clock % 4.3 < 0.13 ? 1 : 0;
  if (clock > next && T.hits < 5 && chew <= 0) {
    wide = !wide;
    next = clock + (wide ? rnd(1.9, 2.6) - 0.12 * T.hits : rnd(0.7, 1.5));
    if (wide) note(150, 0, 0.1, 0.03, 210);
  }
  if (full > 0) {
    full += dt;
    if (burp === 0 && full > 1.3) {
      burp = 0.001;
      noise(260, 0.5, 0.3);
      note(120, 0, 0.5, 0.12, 62);
      const [mx, my] = mouth();
      for (let i = 0; i < 4; i++) smoke.push({ x: mx, y: my, t: -i * 0.1 });
      sv = 6;
    }
  }
  if (burp > 0) burp = Math.min(1, burp + dt * 1.5);
  const goal =
    chew > 0 ? 0.12 + 0.14 * Math.sin(clock * 17) : full > 0 ? (burp > 0 && burp < 0.75 ? 0.8 : 0) : wide ? 1 : 0;
  open = to(open, goal, chew > 0 ? 20 : 11, dt);
  sv += (-240 * sq - 10 * sv) * dt;
  sq += sv * dt;
  const m = man(),
    [mx, my] = mouth();
  let see = null;
  for (const q of sweets) {
    q.t += dt;
    q.px = q.x;
    q.py = q.y;
    if (q.s === 'in') {
      q.x = to(q.x, mx, 20, dt);
      q.y = to(q.y, my + 4, 20, dt);
      if (q.t > 0.16) q.s = 'gone';
      continue;
    }
    if (q.s === 'fly') {
      q.vy += 1000 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.a += q.va * dt;
      see = q;
      if (!q.seen && q.x > mx - 6) {
        q.seen = true;
        const on = Math.abs(q.y - my) < 30;
        if (on && open > 0.5 && T.hits < 5) {
          q.s = 'in';
          q.t = 0;
          chew = 0.9;
          sv = 5;
          wide = false;
          next = clock + 1.6;
          note(230, 0, 0.1, 0.07, 130);
          note(180, 0.2, 0.08, 0.04, 140);
          note(180, 0.42, 0.08, 0.04, 140);
          win(T, mx, my - 90);
          if (T.hits === 5) full = 0.001;
          continue;
        }
        if (((q.x - m.x) / 90) ** 2 + ((q.y - m.y) / 66) ** 2 < 1.05) {
          q.vx *= -0.34;
          q.vy = -Math.abs(q.vy) * 0.3 - 130;
          q.va *= -0.6;
          sv = 2.6;
          noise(420, 0.08, 0.12);
          note(130, 0, 0.1, 0.06, 95);
        } else if (q.y < m.y - 95) {
          q.far = true;
          sad = 1.7;
          whee();
        }
      }
      const g = land(q.x) - 7;
      if (q.y > g && q.vy > 0) {
        q.y = g;
        if (q.vy > 120) {
          q.vy *= -0.38;
          q.vx *= 0.6;
          q.va = q.vx / 9;
          noise(600, 0.05, 0.03);
        } else {
          q.vy = 0;
          q.s = 'roll';
        }
      }
      if (Math.abs(q.x) > w + 60) q.s = 'gone';
    } else if (q.s === 'roll') {
      q.vx *= 1 - 3.4 * dt;
      q.x += q.vx * dt;
      q.y = land(q.x) - 7;
      q.a += (q.vx / 9) * dt;
      if (q.t > 6) q.s = 'gone';
    }
  }
  sweets = sweets.filter((q) => q.s !== 'gone');
  const g = see || (hand.on ? hand : null),
    dx = g ? g.x - m.x : -90,
    dy = g ? g.y - m.y + 20 : 0,
    d = Math.hypot(dx, dy) || 1;
  look[0] = to(look[0], (dx / d) * (g || sad ? 1 : 0.5), 9, dt);
  look[1] = to(look[1], dy / d, 9, dt);
  for (const s of smoke) s.t += dt * 0.55;
  smoke = smoke.filter((s) => s.t < 1);
};
const sweet = (q: { c: string } | Sweet) => {
  shape('M-9 0L-20-9-17 0-20 9zM9 0L20-9 17 0 20 9z', q.c);
  ball(0, 0, 10.5, q.c);
  stroke('rgba(255,255,255,.45)', 2.6, () => {
    x.arc(0, 0, 5.6, 2.6, 4.7);
  });
};
T.host = (a, b) => {
  const m = man();
  return Math.hypot((a - m.x) / 98, (b - m.y) / 70) < 1;
};
T.tune = [220, 262, 330];
T.busy = () => sweets.some((q) => q.s === 'fly') || chew > 0;
const candle = () => {
  const k = k01(0.05, 1);
  return calm ? k : clamp(ease(k) * (1 - 0.7 * (1 - k) * (0.5 + 0.5 * Math.sin(wk * 41))), 0, 1);
};
T.pale = 0.56;
// Asleep, an ember is left inside. It breathes through the cuts, and now and then it flares up and the pumpkin rocks.
const rock = () => wg(0) * 0.07;
// 0 the ember flares up and it rocks, 1 the ember nearly goes out, 2 smoke from the stem, 3 a bat, 4 it breathes in deeply
T.takes = { 1: 2.4, 2: 2.8, 3: 3.4, 4: 2.4 };
T.doing = (k) => {
  const m = man();
  x.globalAlpha = 1;
  if (act === 2)
    for (let i = 0; i < 4; i++) {
      const t = clamp((sn - i * 0.32) / 1.7, 0, 1);
      x.globalAlpha = Math.sin(Math.PI * t) * 0.6 * k;
      ball(m.x + 14 + Math.sin(t * 5 + i) * 9, m.y - 62 - 58 * t, 3 + 7 * t, '#d9c8ee');
    }
  if (act === 3) {
    const way = seed < 0.5 ? -1 : 1,
      fl = Math.sin(sn * 17);
    x.globalAlpha = 1;
    at(way * mix(-w - 40, w + 40, sp), -250 - 60 * seed + Math.sin(sp * 11) * 20, Math.sin(sp * 11) * 0.1, 1, () => {
      oval(0, 0, 5, 8, '#a07c56');
      shape('M-4-6L-3-13 0-8 3-13 4-6z', '#a07c56');
      for (const s of [-1, 1]) {
        x.save();
        x.scale(s, 1);
        x.rotate(-fl * 0.55);
        shape('M2-4C10-14 22-14 32-6 26-5 25-1 24 4 19-1 15 0 12 6 9 1 5 1 2 3z', '#a07c56');
        x.restore();
      }
    });
  }
  x.globalAlpha = 1;
};
T.ember = (k) => {
  const m = man(),
    a =
      k *
      clamp((calm ? 0.35 : 0.3 + 0.1 * Math.sin(clock * 1.7)) + ev(0) * 0.75 * (0.9 + 0.1 * Math.sin(sn * 19)), 0, 1) *
      (1 - 0.95 * ev(1)),
    dim = 1 - 0.85 * ev(1);
  if (a < 0.01) return;
  const q = x.createRadialGradient(m.x, m.y + 6, 10, m.x, m.y + 6, 150);
  q.addColorStop(0, `rgba(255,150,56,${0.42 * a})`);
  q.addColorStop(1, 'rgba(255,150,56,0)');
  ball(m.x, m.y + 6, 150, q);
  at(m.x, land(m.x) + 4, rock(), 1, () => {
    x.scale(1 - 0.06 * ev(4), 1 + 0.06 * ev(4));
    x.translate(0, -64);
    for (const [wide, c] of [
      [11, `rgba(255,140,40,${0.3 * a})`],
      [5, `rgba(255,196,86,${k * dim * (0.55 + 0.45 * a)})`],
    ] as const) {
      for (const s of [-1, 1]) stroke(c, wide, () => x.arc(s * 30, -10, 13, Math.PI * 0.12, Math.PI * 0.88));
      stroke(c, wide, () => {
        x.moveTo(-40, 15);
        x.quadraticCurveTo(-4, 38, 34, 15);
      });
    }
  });
};
T.draw = (al) => {
  terrain(land, '#4d3a24', '#33261a');
  const m = man(),
    r = rest(),
    g = land(r.x);
  // Cauldron with sweets
  const lit = candle();
  rise(r.x, g + 4, 0.55, 1.2, () => {
    shadow(r.x, g + 4, 48);
    for (const [a, b, i] of [
      [-24, -52, 0],
      [22, -53, 1],
      [-9, -57, 2],
      [10, -58, 4],
    ])
      at(r.x + a, g + b, i, 0.95, () => sweet({ c: INK[i] }));
    shape2(r.x, g, () => {
      oval(0, -25, 42, 29, '#3a3548');
      x.save();
      x.beginPath();
      x.ellipse(0, -25, 42, 29, 0, 0, TAU);
      x.clip();
      oval(-16, -30, 22, 30, '#524b66');
      x.restore();
      box(-44, -51, 88, 10, 5, '#5e5675');
      for (const q of [-24, 24]) box(q - 4, -3, 8, 8, 2, '#2a2636');
    });
  });
  // The pumpkin, lit from inside
  const glow = 0.8 + 0.12 * Math.sin(clock * 9) + 0.08 * Math.sin(clock * 23),
    warm =
      full > 0 && burp >= 1
        ? '#c98a34'
        : `rgb(${Math.round(mix(74, 255, lit))},${Math.round(mix(38, 182 + glow * 26, lit))},${Math.round(mix(16, 84, lit))})`;
  shadow(m.x, land(m.x) + 5, 92);
  {
    const q = x.createRadialGradient(m.x, m.y + 8, 40, m.x, m.y + 8, 190);
    q.addColorStop(0, `rgba(255,154,60,${0.32 * glow * lit})`);
    q.addColorStop(1, 'rgba(255,154,60,0)');
    ball(m.x, m.y + 8, 190, q);
  }
  at(m.x, land(m.x) + 4, rock(), 1, () => {
    const sigh = sq * 0.14 - 0.06 * ev(4);
    x.scale(1 + sigh, 1 - sigh);
    x.translate(0, -64);
    shape('M-6-56C-10-76-2-86 14-88L20-76C8-76 8-68 10-54z', '#5f7a3c');
    shape('M8-62C26-84 48-76 54-66 38-60 22-56 8-62z', '#7b9a4c');
    const fat = 1 + 0.018 * T.hits;
    oval(-50 * fat, 0, 42, 56, '#c8621e');
    oval(50 * fat, 0, 42, 56, '#a84c17');
    oval(-26 * fat, 0, 44, 61, '#e07828');
    oval(28 * fat, 0, 44, 61, '#cc641f');
    oval(0, 0, 38, 63, '#ee8a32');
    oval(-32, -30, 9, 17, 'rgba(255,214,150,.35)', 0.35);
    const lx = look[0] * 5,
      ly = look[1] * 5,
      sleepy = (full > 0 && burp >= 1) || wk < 0.45;
    for (const s of [-1, 1]) {
      if (sleepy || chew > 0) {
        stroke('#3a1808', 6, () => {
          x.arc(s * 30, -10, 13, Math.PI * (sleepy ? 0.12 : 1.12), Math.PI * (sleepy ? 0.88 : 1.88));
        });
        continue;
      }
      const drop = sad > 0 ? 6 * Math.min(1, sad * 3) : 0;
      x.beginPath();
      x.moveTo(s * 48, -10);
      x.lineTo(s * 14, -10);
      x.lineTo(s * (31 + (sad > 0 ? -11 : 0)), -36 + drop * 0.4);
      x.closePath();
      x.fillStyle = warm;
      x.fill();
      if (!blink) {
        x.save();
        x.clip();
        ball(s * 31 + lx * 1.4, -18 + ly, 7, '#3a1808');
        ball(s * 31 + lx * 1.4 - 2, -20 + ly, 2, '#fff');
        x.restore();
      } else box(s * 31 - 18, -30, 36, 14, 3, '#d9702a');
    }
    shape('M-6 2L0-8 6 2z', warm);
    const o = Math.max(0, open) * sk(0.6, 1.4),
      mw = sad > 0.2 && o < 0.3 ? 20 : 38,
      top = 16 - o * 7,
      low = 20 + o * 30;
    if (o < 0.09)
      stroke('#3a1808', 6, () => {
        if (sad > 0.2) x.arc(-4, 32, 15, Math.PI * 1.15, Math.PI * 1.85);
        else {
          x.moveTo(-40, 15);
          x.quadraticCurveTo(-4, 38, 34, 15);
        }
      });
    else {
      x.beginPath();
      x.moveTo(-4 - mw, top);
      x.quadraticCurveTo(-4, top + 9, -4 + mw, top);
      x.quadraticCurveTo(-4 + mw * 0.7, low, -4, low);
      x.quadraticCurveTo(-4 - mw * 0.7, low, -4 - mw, top);
      x.fillStyle = '#4a1c08';
      x.fill();
      x.save();
      x.clip();
      oval(-4, low + 2, mw * 0.8, 17 * o, warm);
      oval(-4, low + 7, mw * 0.5, 12 * o, '#e8507a');
      for (const q of [-21, 12]) box(q - 5, top - 2, 12, 5 + 8 * o, 2, '#ee8a32');
      box(-10, low - 9 * o, 12, 12, 2, '#ee8a32');
      x.restore();
    }
  });
  for (const s of smoke)
    if (s.t > 0) {
      x.globalAlpha = Math.sin(Math.PI * s.t) * 0.45;
      const [mx, my] = mouth();
      x.strokeStyle = '#d9c8ee';
      x.lineWidth = 6 * (1 - s.t * 0.5);
      x.beginPath();
      x.ellipse(s.x - 70 * ease(s.t), s.y - 130 * s.t, 9 + 26 * s.t, 6 + 15 * s.t, -0.4, 0, TAU);
      x.stroke();
      x.globalAlpha = 1;
    }
  if (full > 0 && burp >= 1) snore(m.x + 60, m.y - 62, '#d9b98a');
  for (const q of sweets) {
    x.globalAlpha = q.s === 'roll' ? clamp(6 - q.t, 0, 1) : 1;
    at(mix(q.px, q.x, al), mix(q.py, q.y, al), q.a, q.s === 'in' ? 1 - q.t * 4.5 : 1, () => sweet(q));
    x.globalAlpha = 1;
  }
  if (hand.on) at(hand.x, hand.y, 0, 1, () => sweet({ c: INK[col % 5] }));
  else rise(r.x, r.y + 14, 1.15, 1.65, () => at(r.x, r.y, 0.3, ease(ready), () => sweet({ c: INK[col % 5] })));
  drawBits();
};
const shape2 = (a: number, b: number, f: () => void) => at(a, b, 0, 1, f);
T.sways = () => true;
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  rest: rest(),
  aim: mouth(),
  g: 1000,
  open,
  wide,
  left: next - clock,
  sweets: sweets.length,
});
export default T;
