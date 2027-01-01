// Birthday: a pinata, and a monkey on the other end of its rope
// A swing only counts when the stick was drawn back first. The monkey pulls the donkey out of its way, and then has to
// catch its breath. That, or a moment when it looks elsewhere, is the time to hit.
import {
  type Toy,
  TAU,
  calm,
  w,
  h,
  x,
  clock,
  hand,
  act,
  seed,
  sp,
  rnd,
  clamp,
  mix,
  note,
  noise,
  ball,
  oval,
  box,
  shape,
  line,
  at,
  burst,
  drawBits,
  grab,
  cursor,
  ev,
  wg,
  sk,
  over,
  bump,
  rise,
  come,
  dig,
  to,
  pick,
  shadow,
  terrain,
  eye,
  stroke,
  win,
  starry,
} from './engine.ts';

type Ape = {
  s: string;
  t: number;
  next: number;
  look: number[];
  laugh: number;
  shock: number;
  tired: number;
  away: number;
  rest?: number;
};
type Stick = {
  x: number;
  y: number;
  a: number;
  bx: number;
  by: number;
  ready: number;
  on: boolean;
  t: number;
  seen?: boolean;
  glow?: number;
};
type Sweet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  c: string;
  k: number;
  z: number;
  still: boolean;
};
const T = { hits: 0, free: true } as Toy;
const FRILL = ['#ff8fab', '#ffd166', '#7bdff2', '#b8f2a5', '#c9a4ff'];
let ape: Ape,
  a: number,
  va: number,
  len: number,
  pull: number,
  yank: number,
  stick: Stick,
  last: number[],
  cool: number,
  crack: number,
  dizzy: number,
  tease: number,
  wince: number,
  sweets: Sweet[],
  broken: number,
  squash: number,
  sv: number;
const G = -64,
  land = (q: number) => G - 7 * Math.cos(q / 160);
const hook = () => ({ x: Math.min(w * 0.2, 90), y: -Math.min(h - 180, 440) });
const at0 = () => -178 - hook().y;
const body = () => {
  const k = hook();
  return [k.x + Math.sin(a) * len, k.y + Math.cos(a) * len];
};
const rest = () => ({ x: -Math.min(w * 0.66, 270), y: -176, a: -0.22 });
T.reset = () => {
  T.hits = 0;
  a = 0.12;
  va = 0;
  pull = 0;
  yank = 0;
  len = at0();
  const r = rest();
  stick = { x: r.x, y: r.y, a: r.a, bx: 0, by: 0, ready: 0, on: false, t: 0 };
  last = [r.x, r.y];
  cool = 0;
  crack = 0;
  dizzy = 0;
  tease = 0;
  wince = 0;
  sweets = [];
  ape = { s: 'watch', t: 0, next: rnd(3, 5), look: [-1, 0], laugh: 0, shock: 0, tired: 0, away: 0 };
  broken = 0;
  squash = 0;
  sv = 0;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  if (n < 5) return;
  broken = 1;
  for (let i = 0; i < 24; i++) {
    const q = clamp(hook().x + rnd(-150, 150), -w + 14, w - 14),
      z = rnd(-2, 40);
    sweets.push({
      x: q,
      y: land(q) + z,
      vx: 0,
      vy: 0,
      a: rnd(0, TAU),
      va: 0,
      c: pick(FRILL),
      k: i % 3,
      z,
      still: true,
    });
  }
};
T.resized = () => {
  const r = rest();
  stick.x = r.x;
  stick.y = r.y;
  stick.a = r.a;
  for (const s of sweets) s.x = clamp(s.x, -w + 14, w - 14);
  len = at0();
};
const onStick = (p: number, q: number) => {
  for (let i = 0; i <= 6; i++)
    if (Math.hypot(p - stick.x - Math.sin(-stick.a) * i * 22, q - stick.y - Math.cos(stick.a) * i * 22) < 34)
      return true;
  return false;
};
T.near = (p, q) => (onStick(p, q) ? 'grab' : 'default');
T.down = (e, p, q) => {
  if (onStick(p, q)) {
    grab(e, { x: p, y: q });
    last = [stick.x, stick.y];
    cursor('grabbing');
  }
};
T.thrown = () => {
  cursor('default');
};
const spill = (px: number, py: number, n: number, big?: boolean) => {
  for (let i = 0; i < n; i++)
    sweets.push({
      x: px + rnd(-20, 20),
      y: py + rnd(-10, 20),
      vx: rnd(-1, 1) * (big ? 190 : 90),
      vy: rnd(-1, 0) * (big ? 380 : 160),
      a: rnd(0, TAU),
      va: rnd(-9, 9),
      c: pick(FRILL),
      k: Math.floor(rnd(0, 3)),
      z: rnd(-2, 40),
      still: false,
    });
  if (sweets.length > 60) sweets.splice(0, sweets.length - 60);
};
T.step = (dt) => {
  // The stick follows the hand with its tip, and its handle hangs behind.
  const r = rest(),
    g = hand.on ? { x: hand.x, y: Math.min(hand.y, -90) } : r,
    was = [stick.x, stick.y],
    k = hand.on ? 34 : 6;
  stick.x = to(stick.x, g.x, k, dt);
  stick.y = to(stick.y, g.y, k, dt);
  const vx = (stick.x - was[0]) / dt,
    vy = (stick.y - was[1]) / dt,
    v = Math.hypot(vx, vy);
  stick.a = to(stick.a, hand.on ? clamp(vx / 1500, -0.7, 0.7) + 0.35 : r.a, 10, dt);
  cool = Math.max(0, cool - dt);
  dizzy = Math.max(0, dizzy - dt);
  tease = Math.max(0, tease - dt);
  crack = Math.max(0, crack - dt * 2);
  const [bx, by] = body(),
    d = Math.hypot(bx - stick.x, by - stick.y);
  // Drawn back and held for a moment, the stick is ready for one good swing.
  const went = stick.on;
  stick.t += dt;
  if (!hand.on) {
    stick.ready = to(stick.ready, 0, 6, dt);
    stick.on = false;
  } else if (stick.on) {
    if (v < 260 || stick.t > 0.55) {
      stick.on = false;
      stick.ready = 0;
    }
  } else if (v < 260) {
    const was2 = stick.ready;
    stick.ready = Math.min(1, stick.ready + dt / 0.14);
    if (stick.ready === 1 && was2 < 1) note(1320, 0, 0.09, 0.018, 1560);
  } else if (stick.ready === 1 && v > 460) {
    stick.on = true;
    stick.t = 0;
    stick.seen = false;
    noise(1500, 0.16, 0.05);
  } else if (stick.ready < 1) stick.ready = Math.max(0, stick.ready - dt * 4);
  stick.glow = to(stick.glow || 0, stick.ready === 1 && hand.on && !broken ? 1 : 0, 14, dt);
  ape.t += dt;
  ape.laugh = Math.max(0, ape.laugh - dt);
  ape.shock = Math.max(0, ape.shock - dt);
  if (stick.on && !stick.seen && !broken && d < 250 && (bx - stick.x) * vx + (by - stick.y) * vy > 0) {
    stick.seen = true;
    // The first time nobody expects it.
    if (ape.s === 'watch' && T.hits > 0) {
      ape.s = 'pull';
      ape.t = 0;
      va += Math.sign(vx || 1) * (0.5 + 0.22 * T.hits);
      note(420, 0, 0.12, 0.04, 700);
      noise(900, 0.12, 0.05);
    }
  }
  if (ape.s === 'pull' && ape.t > 0.62) {
    ape.s = 'tired';
    ape.t = 0;
    ape.rest = 2.1 - 0.24 * T.hits + rnd(-0.12, 0.12);
    if (cool <= 0) ape.laugh = 0.8;
  } else if (ape.s === 'tired' && ape.t > ape.rest!) {
    ape.s = 'watch';
    ape.t = 0;
    ape.next = rnd(3, 5.5);
  } else if (ape.s === 'watch' && ape.t > ape.next && T.hits > 0 && !stick.on) {
    ape.s = 'away';
    ape.t = 0;
    ape.next = rnd(0.9, 1.4);
  } else if (ape.s === 'away' && ape.t > ape.next) {
    ape.s = 'watch';
    ape.t = 0;
    ape.next = rnd(3, 5.5);
  }
  ape.tired = to(ape.tired, ape.s === 'tired' && ape.laugh <= 0 ? 1 : 0, 6, dt);
  ape.away = to(ape.away, ape.s === 'away' ? 1 : 0, 8, dt);
  {
    const m = apeAt(),
      e = Math.hypot(stick.x - m[0], stick.y - m[1]) || 1;
    ape.look[0] = to(ape.look[0], (stick.x - m[0]) / e, 10, dt);
    ape.look[1] = to(ape.look[1], (stick.y - m[1]) / e, 10, dt);
  }
  yank = ape.s === 'pull' && !broken ? 1 : 0;
  pull = to(pull, yank ? 128 : broken || calm ? 0 : 9 * Math.sin(clock * 0.8), yank ? 17 : 4.2, dt);
  len = at0() - pull;
  va += (-(1150 / len) * Math.sin(a) - 0.35 * va) * dt;
  a = clamp(a + va * dt, -0.75, 0.75);
  // The pole is in the way on one side.
  {
    const k0 = hook().x,
      far = Math.asin(clamp((Math.min(w - 16, k0 + 190) - 62 - k0) / len, 0.1, 0.7));
    if (a > far) {
      a = far;
      if (va > 0.7) {
        noise(260, 0.08, 0.08);
        note(130, 0, 0.09, 0.05, 95);
        sv += 2;
      }
      va *= va > 0 ? -0.35 : 1;
    }
  }
  if (!calm && Math.abs(va) < 0.08) va += Math.sin(clock * 0.9) * 0.05 * dt;
  sv += (-300 * squash - 12 * sv) * dt;
  squash += sv * dt;
  wince = to(wince, !broken && hand.on && d < 120 ? 1 : 0, 9, dt);
  if (d < 58 && cool <= 0 && v > 60) {
    const dir = Math.sign(vx || 1);
    if (v > 560 && went && !broken) {
      stick.on = false;
      stick.ready = 0;
      ape.shock = 1.1;
      ape.laugh = 0;
      if (ape.s !== 'tired') {
        ape.s = 'tired';
        ape.t = 0;
        ape.rest = 1.5 - 0.1 * T.hits;
      } else ape.t = Math.max(ape.t, ape.rest! - 0.75);
      cool = 0.75;
      va += dir * 1.5;
      sv = 7;
      crack = 1;
      dizzy = 1.1;
      tease = 0;
      noise(700, 0.12, 0.14);
      note(170, 0, 0.12, 0.09, 90);
      spill(bx, by + 20, 5);
      burst(bx, by, 14, pick(FRILL), vx * 0.1, 0, 1);
      win(T, bx, by - 60);
      if (T.hits === 5) {
        broken = 0.001;
        spill(bx, by + 20, 26, true);
        for (const c of FRILL) burst(bx, by, 13, c, 0, -120, 2.1);
        noise(2400, 0.4, 0.12);
        [523, 659, 784, 1047].forEach((f, i) => note(f, 0.1 + i * 0.09, 0.3));
      }
    } else {
      cool = 0.22;
      va += dir * clamp(v / 900, 0.15, 0.9);
      sv = 2.4;
      noise(500, 0.06, 0.05);
    }
  }
  if (went && !stick.on && !broken && cool <= 0 && ape.laugh > 0 && tease <= 0) {
    tease = 1.1;
    note(620, 0.1, 0.09, 0.03, 760);
    note(620, 0.24, 0.09, 0.03, 760);
  }
  if (broken) broken = Math.min(1, broken + dt * 2.2);
  for (const s of sweets) {
    if (s.still) continue;
    s.vy += 1000 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.a += s.va * dt;
    const f = land(s.x) + s.z;
    if (s.y > f && s.vy > 0) {
      s.y = f;
      s.vy *= -0.36;
      s.vx *= 0.55;
      s.va *= 0.5;
      if (Math.abs(s.vy) < 40) s.still = true;
    }
    if (Math.abs(s.x) > w - 10) {
      s.x = clamp(s.x, -w + 10, w - 10);
      s.vx *= -0.4;
    }
  }
};
const apeAt = () => {
  const k = hook();
  return [Math.min(w - 16, k.x + 190) - 20, k.y + 96 + pull];
};
const monkey = () => {
  const [px, py] = apeAt(),
    y0 = ape.tired,
    happy = broken ? 1 : 0,
    hop = broken ? Math.abs(Math.sin(clock * 7)) * 5 : 0,
    lx = mix(ape.look[0], 0.9, ape.away),
    ly = mix(ape.look[1], -0.7, ape.away),
    breath = Math.sin(clock * (4 + 7 * y0)) * (0.02 + 0.05 * y0);
  at(px, py - hop, Math.sin(clock * 1.3) * 0.05 + va * 0.05, 1, () => {
    stroke('#8a5a3c', 4, () => {
      x.moveTo(5, 30);
      x.quadraticCurveTo(24, 40 + Math.sin(clock * 2) * 4, 19, 22 + y0 * 14);
    });
    for (const q of [-1, 1])
      stroke('#8a5a3c', 6, () => {
        x.moveTo(q * 6, 28);
        x.quadraticCurveTo(q * 15, 32, q * 3, 40);
      });
    at(0, 18, 0, 1, () => {
      x.scale(1 + breath, 1 - breath);
      oval(0, 0, 13, 16, '#8a5a3c');
      oval(0, 3, 8, 11, '#e8bd94');
    });
    at(-2, -2 + y0 * 4, y0 * -0.22 + ape.away * 0.2, 1, () => {
      for (const q of [-1, 1]) {
        ball(q * 15, -1, 6, '#8a5a3c');
        ball(q * 15, -1, 3.4, '#e8bd94');
      }
      ball(0, 0, 14.5, '#8a5a3c');
      oval(-5, -1, 6.4, 7, '#e8bd94');
      oval(5, -1, 6.4, 7, '#e8bd94');
      oval(0, 6, 9.5, 6.6, '#e8bd94');
      const o = ape.shock > 0.15 ? 1.3 : ape.laugh > 0 || happy ? -1 : 1 - y0 * 0.6,
        big = ape.shock > 0.15 ? 3.6 : 2.8;
      for (const q of [-4.6, 4.6]) eye(q + lx * 1.6, -2 + ly * 1.2, big, lx, ly, o, '#2a1436');
      if (ape.shock > 0.15) oval(0, 7.5, 3, 4, '#7a3040');
      else if (ape.laugh > 0 || happy) {
        x.beginPath();
        x.arc(0, 5, 5.4, 0, Math.PI);
        x.closePath();
        x.fillStyle = '#7a3040';
        x.fill();
        if (!happy) oval(0, 11, 3, 4, '#f08a9a');
      } else if (y0 > 0.4) oval(0, 8, 3.4, 2 + Math.sin(clock * 11) * 1.1, '#7a3040');
      else
        stroke('#7a3040', 1.6, () => {
          x.moveTo(-4, 7);
          x.quadraticCurveTo(0, 9.5, 4, 7);
        });
      shape('M-9-12L0-31 9-12z', '#ffd166');
      ball(0, -31, 3, '#ff8fab');
    });
    // It holds on with both hands, one over the other, and waves with one when something else is more interesting.
    stroke('#8a5a3c', 6, () => {
      x.moveTo(-9, 12);
      x.quadraticCurveTo(-23, -6, mix(-3, -24, ape.away), mix(-34 + y0 * 6, -22 + Math.sin(clock * 9) * 4, ape.away));
      x.moveTo(9, 12);
      x.quadraticCurveTo(23, -8, 3, -26 + y0 * 6);
    });
    if (y0 > 0.3)
      for (let i = 0; i < 3; i++) {
        const t = (clock * 1.3 + i / 3) % 1;
        x.globalAlpha = Math.sin(Math.PI * t) * y0;
        const q = i % 2 ? 1 : -1;
        ball(q * (17 + 13 * t), -8 - 9 * t + 26 * t * t, 2.4, '#9fe3f5');
      }
    x.globalAlpha = 1;
  });
};
const sweet = (s: Sweet) =>
  at(s.x, s.y - 5, s.a, 1, () => {
    if (s.k === 0) {
      shape('M-7 0L-15-6V6zM7 0L15-6V6z', s.c);
      ball(0, 0, 7.5, s.c);
      ball(-2, -2.4, 2.2, 'rgba(255,255,255,.6)');
    } else if (s.k === 1) {
      box(-9, -5, 18, 10, 3, s.c);
      box(-3, -5, 6, 10, 0, 'rgba(255,255,255,.55)');
    } else {
      ball(0, 0, 7, '#fff6e4');
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, 7, 0, 1.3);
      x.moveTo(0, 0);
      x.arc(0, 0, 7, 2.1, 3.4);
      x.moveTo(0, 0);
      x.arc(0, 0, 7, 4.2, 5.5);
      x.fillStyle = s.c;
      x.fill();
    }
  });
const donkey = () => {
  const rows = (px: number, py: number, wd: number, ht: number, n: number, o = 0) => {
    x.save();
    x.beginPath();
    x.roundRect(px, py, wd, ht, 9);
    x.clip();
    for (let i = 0; i < n; i++) {
      const y0 = py + (i * ht) / n;
      x.fillStyle = FRILL[(i + o) % 5];
      x.fillRect(px, y0, wd, ht / n + 1);
      x.fillStyle = 'rgba(40,10,50,.16)';
      for (let q = px; q < px + wd; q += 8) {
        x.beginPath();
        x.moveTo(q, y0 + ht / n + 0.6);
        x.lineTo(q + 4, y0 + ht / n - 4);
        x.lineTo(q + 8, y0 + ht / n + 0.6);
        x.fill();
      }
    }
    x.fillStyle = 'rgba(40,10,50,.2)';
    x.fillRect(px + wd * 0.78, py, wd * 0.22, ht);
    x.restore();
  };
  if (broken) {
    x.save();
    x.beginPath();
    x.moveTo(-60, -90);
    x.lineTo(60, -90);
    x.lineTo(60, 2);
    for (let i = 0; i <= 8; i++) x.lineTo(46 - i * 11.5, i % 2 ? 13 : -3);
    x.lineTo(-90, 6);
    x.lineTo(-90, -90);
    x.closePath();
    x.clip();
  }
  const lw = va * 6;
  for (const [q, c] of [
    [-31, 1],
    [-14, 2],
    [14, 1],
    [31, 2],
  ])
    at(q, 24, -va * 0.1, 1, () => rows(-7, 0, 14, 34, 4, c));
  rows(-44, -28, 88, 58, 6);
  stroke('#ffd166', 5, () => {
    x.moveTo(44, -16);
    x.quadraticCurveTo(58, -8 + lw, 54, 14 + lw);
  });
  at(-40, -30, -0.12 - va * 0.05, 1, () => {
    rows(-17, -40, 30, 48, 5, 2);
    rows(-44, -40, 46, 27, 3, 3);
    for (const q of [-8, 6])
      at(q, -38, q * 0.03 + va * 0.12, 1, () => {
        shape('M-6 2C-9-18-3-30 0-32 4-30 9-18 6 2z', '#ff8fab');
        shape('M-2 0C-4-14-1-22 0-24 2-22 4-14 2 0z', '#ffd9e2');
      });
    box(-45, -34, 11, 17, 4, '#fff0dc');
    if (dizzy > 0 && !broken)
      stroke('#2a1436', 2.2, () => {
        for (let i = 0; i < 22; i++) {
          const q = i * 0.55 + clock * 9,
            rr = i * 0.32;
          x.lineTo(-17 + Math.cos(q) * rr, -30 + Math.sin(q) * rr);
        }
      });
    else {
      const [bx, by] = body(),
        dx = stick.x - bx,
        dy = stick.y - by,
        dd = Math.hypot(dx, dy) || 1;
      ball(-17, -30, 6.5, '#fff');
      eye(-17 + (dx / dd) * 2, -30 + (dy / dd) * 2, 3.6, dx / dd, dy / dd, broken ? -1 : 1 - wince * 0.75, '#2a1436');
    }
    stroke('#2a1436', 2, () => {
      x.moveTo(-42, -20);
      x.quadraticCurveTo(-34, -14 - wince * 6, -26, -18);
    });
    if (tease > 0) oval(-37, -12, 4, 7, '#e5566a');
  });
  // Every good hit leaves a tear.
  for (let i = 0; i < Math.min(4, T.hits); i++)
    at([10, -14, 26, -2][i], [-12, 6, 12, -20][i], [0.3, -0.5, 0.9, 1.7][i], 1, () =>
      line('M0-13L4-5-3 1 5 7 0 14', '#3a1c48', 3),
    );
  if (broken) x.restore();
};
T.host = (a, b) => {
  const r = rest(),
    g = land(r.x);
  return Math.abs(a - r.x - 4) < 52 && b > g - 85 && b < g + 16;
};
T.woken = () => {
  const r = rest(),
    g = land(r.x);
  for (const c of FRILL) burst(r.x + 4, g - 56, 5, c, 0, -190, 1.1);
};
T.tune = [523, 659, 784, 1047];
// 0 the present jiggles, 1 somebody lifts the lid and looks out, 2 the bow flutters, 3 it hops, 4 a little confetti
T.takes = { 1: 2.6 };
T.stirred = (k) => {
  if (k === 4) {
    const r = rest();
    for (let i = 0; i < 7; i++) burst(r.x + 4 + rnd(-24, 24), land(r.x) - 54, 1, FRILL[i % 5], 0, -90, 0.5);
  }
};
T.draw = () => {
  terrain(land, '#5a3a72', '#432a57');
  for (const s of sweets) if (s.still && s.z < 8) sweet(s);
  const k = hook(),
    [bx, by] = body(),
    post = Math.min(w - 16, k.x + 190);
  // The pole, and the rope that runs over its wheel down to the monkey
  dig(land(post) + 4, h * 0.75, 0.2, 0.95, () => {
    stroke('#ffd9e2', 11, () => {
      x.moveTo(post, land(post) + 8);
      x.lineTo(post, k.y - 14);
      x.lineTo(k.x - 18, k.y - 14);
    });
    for (let i = 0; i < 12; i++)
      stroke('#ff8fab', 4, () => {
        const q = land(post) - 14 - (i * (land(post) - k.y - 20)) / 12;
        x.moveTo(post - 5, q + 5);
        x.lineTo(post + 5, q - 5);
      });
    for (let q = k.x; q < post - 14; q += 26)
      stroke('#ff8fab', 4, () => {
        x.moveTo(q - 5, k.y - 9);
        x.lineTo(q + 5, k.y - 19);
      });
  });
  const fall = (f: () => void) => come(0, -h * 0.9, 0.65, 1.6, f);
  fall(() => {
    stroke('#d9c4a0', 3, () => {
      x.moveTo(k.x, k.y);
      x.lineTo(post - 20, k.y - 2);
      x.lineTo(post - 20, k.y + 100 + pull);
    });
    monkey();
    ball(k.x, k.y - 3, 9, '#c9a4ff');
    ball(k.x, k.y - 3, 3.4, '#5a3a72');
    ball(post - 20, k.y - 2, 7, '#c9a4ff');
  });
  shadow(bx, land(bx) + 6, 46 * sk(0.9, 1.5), 0.22);
  // A present the stick leans on
  const r = rest();
  at(
    r.x + 4,
    land(r.x) +
      8 -
      7 * Math.abs(wg(0)) -
      (act === 3 ? 20 * Math.sin(Math.PI * clamp((sp - 0.3) / 0.4, 0, 1)) : 0) -
      26 * bump(0, 0.5),
    wg(0) * 0.06,
    1,
    () => {
      const flat2 =
          act === 3
            ? Math.sin(Math.PI * clamp(sp / 0.3, 0, 1)) * 0.14 + Math.sin(Math.PI * clamp((sp - 0.7) / 0.3, 0, 1)) * 0.1
            : 0,
        lid = -15 * ev(1);
      x.scale(1 + flat2, 1 - flat2);
      if (lid < -0.3) {
        box(-30, -48 + lid - 2, 60, 6 - lid, 0, '#241031');
        if (lid < -5)
          for (const q of [-9, 9]) {
            ball(q, -54, 4.6 * ev(1), '#fff6d8');
            ball(q + (seed < 0.5 ? -1.6 : 1.6), -54, 2.2 * ev(1), '#241031');
          }
      }
      box(-34, -48, 68, 48, 4, '#7bdff2');
      box(-34, -48, 20, 48, 4, '#a6ecf8');
      box(-7, -48, 14, 48, 0, '#ff8fab');
      x.save();
      x.translate(0, lid);
      x.rotate(ev(1) * (seed < 0.5 ? -0.05 : 0.05));
      box(-39, -58, 78, 14, 4, '#58c4da');
      box(-7, -58, 14, 14, 0, '#ff8fab');
      at(0, -58, 0, 1, () => {
        x.scale(1 + 0.3 * wg(2), 1 - 0.3 * wg(2));
        x.translate(0, 58);
        line('M0-58C-18-80-28-66 0-58 28-66 18-80 0-58', '#ff8fab', 5);
      });
      x.restore();
    },
  );
  fall(() => {
    stroke('#d9c4a0', 3, () => {
      x.moveTo(k.x, k.y);
      x.lineTo(bx - Math.sin(a) * 30, by - Math.cos(a) * 30);
    });
    at(bx, by, -a, 1, () => {
      x.scale(1 + squash * 0.35, 1 - squash * 0.35);
      donkey();
    });
  });
  for (const s of sweets) if (!(s.still && s.z < 8)) sweet(s);
  rise(r.x + 4, land(r.x) - 50, 0.12, 0.65, () =>
    at(stick.x, stick.y, stick.a, 1, () => {
      x.lineCap = 'round';
      stroke('#e9d2a8', 11, () => {
        x.moveTo(0, 0);
        x.lineTo(0, 132);
      });
      for (let i = 0; i < 6; i++)
        stroke(FRILL[i % 2 ? 0 : 2], 4, () => {
          x.moveTo(-5, 10 + i * 21);
          x.lineTo(5, 17 + i * 21);
        });
      ball(0, 0, 8, '#ff8fab');
      ball(0, 132, 7, '#ff8fab');
      if (stick.glow! > 0.02) {
        const g = x.createRadialGradient(0, 0, 3, 0, 0, 27);
        g.addColorStop(0, `rgba(255,226,140,${0.75 * stick.glow!})`);
        g.addColorStop(1, 'rgba(255,226,140,0)');
        ball(0, 0, 27, g);
        at(0, 0, clock * 2 - stick.a, stick.glow!, () => starry(0, 0, 9, '#fff3c0'));
      }
    }),
  );
  drawBits();
};
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  rest: { x: stick.x, y: stick.y },
  body: body(),
  broken,
  sweets: sweets.length,
  cool,
  ape: ape.s,
  left: ape.s === 'tired' ? ape.rest! - ape.t : 0,
  ready: stick.ready,
  pull,
});
export default T;
