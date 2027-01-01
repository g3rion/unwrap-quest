// Arcade: a claw on a cable, and visitors who would rather stay
import {
  type Toy,
  TAU,
  w,
  h,
  x,
  clock,
  hand,
  act,
  seed,
  sp,
  nudge,
  rnd,
  clamp,
  mix,
  note,
  noise,
  ball,
  box,
  shape,
  at,
  drawBits,
  grab,
  cursor,
  who,
  wg,
  sk,
  bump,
  come,
  dig,
  to,
  shadow,
  terrain,
  stroke,
  win,
} from './engine.ts';

// What a thing gets once the claw had it
type Falling = { goal?: number; vx?: number; dx?: number; dy?: number; slip?: number; spit?: boolean };
type Bug = {
  c: string;
  x: number;
  y: number;
  way: number;
  v: number;
  p: number;
  fear: number;
  joy: number;
  s: string;
  a: number;
  vy: number;
  bolt?: undefined;
} & Falling;
type Cart = {
  x: number;
  v: number;
};
type Claw = {
  a: number;
  va: number;
  l: number;
  open: number;
  s: string;
  t: number;
};
type Scrap = {
  bolt: number;
  x: number;
  y: number;
  goal: number;
  a: number;
  vy: number;
  s: string;
  fear: number;
  joy: number;
  p: number;
  c?: undefined;
  way?: undefined;
  v?: undefined;
} & Falling;
const T = { hits: 0, free: true } as Toy;
const FLOOR = -62,
  RAIL = -330,
  REST = 72,
  INK = ['#ff4f7a', '#38f5d0', '#b58aff', '#ffd166', '#5ab8ff'];
const BUG = 'M2 0h1v1h1v1h3V1h1V0h1v1H8v1h1v1h1v1h1v3h-1V5H9v2H7v1H6V7h1V6H4v1h1v1H4V7H2V5H1v2H0V4h1V3h1V2h1V1H2z';
let bugs: Bug[],
  cart: Cart,
  claw: Claw,
  load: Bug | Scrap | null,
  blink: number,
  scrap: Scrap[],
  shake: number,
  lamps: string[],
  glow: number[],
  steer = 0;
const chute = () => -w + 48;
const tip = () => [cart.x + Math.sin(claw.a) * claw.l, RAIL + Math.cos(claw.a) * claw.l];
const spread = (i: number, n: number) => mix(chute() + 80, w - 34, (i + 0.5) / n);
T.reset = () => {
  T.hits = 0;
  bugs = INK.map((c, i) => ({
    c,
    x: spread(i, 5),
    y: FLOOR,
    way: i % 2 ? 1 : -1,
    v: rnd(9, 18),
    p: rnd(0, 9),
    fear: 0,
    joy: 0,
    s: 'walk',
    a: 0,
    vy: 0,
  }));
  cart = { x: Math.min(40, w * 0.2), v: 0 };
  claw = { a: 0, va: 0, l: REST, open: 1, s: 'idle', t: 0 };
  load = null;
  blink = 0;
  scrap = [];
  shake = 0;
  lamps = [];
  glow = [0, 0];
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  lamps = INK.slice(0, n);
  bugs = bugs.slice(n);
  if (n === 5)
    scrap = [0, 1, 2, 3].map((i) => ({
      bolt: i + 1,
      x: spread(i, 4),
      y: FLOOR,
      goal: 0,
      a: 0,
      vy: 0,
      s: 'walk',
      fear: 0,
      joy: 0,
      p: 0,
    }));
};
T.resized = () => {
  for (const b of [...bugs, ...scrap]) b.x = clamp(b.x, chute() + 60, w - 26);
  cart.x = clamp(cart.x, chute(), w - 30);
};
T.near = (a, b) => {
  const [q, c] = tip();
  return claw.s === 'idle' && Math.hypot(a - q, b - c) < 60 ? 'grab' : 'default';
};
T.down = (e, a, b) => {
  const [q, c] = tip();
  if (claw.s === 'idle' && Math.hypot(a - q, b - c) < 80) {
    grab(e, { x: a, y: b });
    claw.s = 'held';
    cursor('grabbing');
  }
};
T.thrown = () => {
  cursor('default');
  if (claw.s === 'held') {
    claw.s = 'drop';
    claw.t = 0;
    claw.open = 1;
  }
};
// Arrow keys or A and D drive the cart, the down arrow, S or space lets the claw down.
T.steer = (way) => {
  steer = way;
};
T.drop = () => {
  if (claw.s === 'idle') {
    claw.s = 'held';
    (T as unknown as { thrown(): void }).thrown();
  }
};
const all = () => (T.hits < 5 || bugs.length ? bugs : scrap);
const loose = (b: Bug | Scrap, vx = 0) => {
  const [q, c] = tip();
  b!.s = 'fall';
  b!.vy = 0;
  b!.vx = vx;
  load = null;
};
T.step = (dt) => {
  const aim =
    claw.s === 'held'
      ? clamp(hand.x, chute() + 4, w - 28)
      : claw.s === 'carry'
        ? chute()
        : claw.s === 'home'
          ? Math.min(40, w * 0.2)
          : cart.x;
  // Whoever steers doesn't have to wait until the empty claw is back in the middle.
  if (steer && claw.s === 'home' && claw.open > 0.8 && claw.l - REST < 6) claw.s = 'idle';
  const driven = claw.s === 'idle' && steer,
    edge = steer > 0 ? w - 28 - cart.x : cart.x - chute() - 4;
  const acc = driven
    ? clamp((steer * Math.min(290, Math.max(0, edge) * 7) - cart.v) * 9, -1500, 1500)
    : clamp((aim - cart.x) * 60 - cart.v * 13, -2600, 2600);
  cart.v += acc * dt;
  if (claw.s === 'drop' || claw.s === 'close') cart.v *= 1 - 12 * dt;
  cart.x += cart.v * dt;
  claw.va +=
    (-(1500 / claw.l) * Math.sin(claw.a) -
      (claw.s === 'drop' ? 3 : 2) * claw.va -
      (acc / claw.l) * 0.42 * Math.cos(claw.a)) *
    dt;
  claw.a = clamp(claw.a + claw.va * dt, -0.8, 0.8);
  [-1, 1].forEach((s, i) => {
    glow[i] = to(glow[i], clamp((cart.v * s - 6) / 30, 0, 1), 16, dt);
  });
  claw.t += dt;
  const [q, c] = tip();
  if (claw.s === 'drop') {
    claw.l += 430 * dt;
    if (c > FLOOR - 34) {
      claw.s = 'close';
      claw.t = 0;
      note(190, 0, 0.1, 0.06, 130);
      const b = all()
          .filter((k) => k.s === 'walk')
          .sort((m, n) => Math.abs(m.x - q) - Math.abs(n.x - q))[0],
        d = b ? Math.abs(b.x - q) : 99;
      // Held firmly in the middle, or only by the edge: then it slips out on the way up.
      if (d < 36) {
        load = b;
        b.s = 'held';
        b.dx = b.x - q;
        b.dy = b.y - c;
        b.slip = d > 21 ? rnd(0.35, 0.75) : 0;
      } else for (const k of bugs) if (Math.abs(k.x - q) < 90) k.joy = 1;
    }
  } else if (claw.s === 'close') {
    claw.open = to(claw.open, 0, 14, dt);
    if (claw.t > 0.35) {
      claw.s = 'up';
      claw.t = 0;
      if (load) note(330, 0, 0.12, 0.05, 520);
    }
  } else if (claw.s === 'up') {
    claw.l = Math.max(REST, claw.l - 260 * dt);
    if (load?.slip && claw.t > load.slip) {
      const b = load;
      loose(b, claw.va * 40);
      b.joy = 1.4;
      claw.open = 0.5;
      note(500, 0, 0.18, 0.05, 250);
    }
    if (claw.l === REST) {
      claw.s = load ? 'carry' : 'home';
      claw.t = 0;
    }
  } else if (claw.s === 'carry') {
    if (Math.abs(cart.x - chute()) < 3 && Math.abs(claw.a) < 0.09 && claw.t > 0.4) {
      claw.s = 'let';
      claw.t = 0;
      const b = load;
      loose(b!);
      b!.s = 'chute';
      note(260, 0, 0.08, 0.05);
    }
  } else if (claw.s === 'let') {
    claw.open = to(claw.open, 1, 12, dt);
    if (claw.t > 0.35) claw.s = 'home';
  } else if (claw.s === 'home') {
    claw.open = to(claw.open, 1, 9, dt);
    claw.l = to(claw.l, REST, 6, dt);
    if (Math.abs(aim - cart.x) < 8) claw.s = 'idle';
  }
  for (const b of [...bugs, ...scrap]) {
    b.fear = to(
      b.fear,
      b.s === 'held' || (b.s === 'walk' && (driven || ['drop', 'held'].includes(claw.s)) && Math.abs(b.x - q) < 60)
        ? 1
        : 0,
      7,
      dt,
    );
    b.joy = Math.max(0, b.joy - dt);
    if (b.s === 'walk') {
      if (!b.bolt) {
        const run = claw.s === 'drop' && Math.abs(b.x - q) < 70 ? 2.1 : 1;
        b.x += b.way! * b.v! * run * dt * (b.joy > 0 ? 0 : 1);
        b.p += dt * run * 5;
        if (b.x < chute() + 62) b.way = 1;
        if (b.x > w - 28) b.way = -1;
        if (Math.random() < dt * 0.14) b.way! *= -1;
        for (const k of bugs) if (k !== b && k.s === 'walk' && Math.abs(k.x - b.x) < 44) b.way = b.x < k.x ? -1 : 1;
      }
      b.y = FLOOR;
      b.a = to(b.a, 0, 9, dt);
    } else if (b.s === 'held') {
      b.dx = to(b.dx!, clamp(b.dx!, -7, 7), 5, dt);
      b.dy = to(b.dy!, 34, 7, dt);
      b.x = q + b.dx;
      b.y = c + b.dy;
      b.a = to(b.a, claw.a * -0.8, 9, dt);
    } else if (b.s === 'fall') {
      b.vy += 1100 * dt;
      b.y += b.vy * dt;
      b.x = Math.min(b.x + (b.vx || 0) * dt, w - 24);
      if (!b.spit) b.x = Math.max(b.x, chute() + 58);
      if (b.y > FLOOR) {
        b.y = FLOOR;
        if (b.vy > 160) {
          b.vy *= -0.34;
          b.vx! *= 0.5;
          noise(700, 0.07, 0.05);
        } else {
          b.s = 'walk';
          b.vx = 0;
        }
      }
    } else if (b.s === 'chute') {
      b.vy += 900 * dt;
      b.y += b.vy * dt;
      b.x = to(b.x, chute(), 9, dt);
      if (b.y > FLOOR - 40) {
        if (b.bolt) {
          b.s = 'fall';
          const goal = rnd(chute() + 110, w - 50),
            vy = -430;
          b.vy = vy;
          b.vx = (goal - b.x) / 0.82;
          shake = 1;
          noise(500, 0.15, 0.08);
          note(140, 0, 0.16, 0.06, 90);
          b.y = FLOOR - 40;
          b.spit = true;
        } else {
          b.s = 'in';
          blink = 1;
          if (T.hits < 5) lamps.push(b.c!);
          win(T, chute() + 34, FLOOR - 120);
          if (T.hits === 5)
            for (let i = 0; i < 4; i++)
              scrap.push({
                bolt: i + 1,
                x: w + 30 + i * 46,
                y: FLOOR,
                goal: spread(i, 4),
                a: 0,
                vy: 0,
                s: 'roll',
                fear: 0,
                joy: 0,
                p: 0,
              });
        }
      }
    } else if (b.s === 'roll') {
      const d = b.goal! - b.x;
      b.x += clamp(d * 2.2, -230, 230) * dt;
      b.a += (clamp(d * 2.2, -230, 230) / 15) * dt;
      if (Math.abs(d) < 1.5) b.s = 'walk';
    }
  }
  bugs = bugs.filter((b) => b.s !== 'in');
  blink = Math.max(0, blink - dt * 0.7);
  shake = Math.max(0, shake - dt * 2.4);
};
const bug = (b: Bug) => {
  const st = b.s === 'walk' ? Math.sin(b.p) : 0,
    hop = b.joy > 0 ? Math.abs(Math.sin(b.joy * 11)) * 11 : 0,
    tr = b.fear * Math.sin(clock * 55) * 0.9;
  if (b.s === 'walk') shadow(b.x, b.y + 1, 21);
  at(b.x + tr, b.y - hop, b.a, 1, () => {
    const L = b.s === 'held' ? Math.sin(clock * 22) * 3 : st * 2.4;
    box(-15, -9 + Math.max(0, L), 8, 9 - Math.max(0, L), 1, b.c);
    box(7, -9 + Math.max(0, -L), 8, 9 - Math.max(0, -L), 1, b.c);
    x.save();
    x.translate(-21, -36);
    x.scale(3.82, 3.8);
    shape(BUG, b.c);
    x.restore();
    x.globalAlpha = 0.25;
    box(-13.5, -28.5, 27, 4, 0, '#fff');
    x.globalAlpha = 1;
    const [q, c] = tip(),
      d = Math.hypot(q - b.x, c - b.y) || 1,
      e = b.fear;
    for (const k of [-8, 8]) {
      box(k - 4 - e, -25 - e * 1.5, 8 + e * 2, 9 + e * 2, 1, '#0b0820');
      if (b.joy > 0) {
        stroke('#fff', 2, () => {
          x.moveTo(k - 3, -19);
          x.lineTo(k, -23);
          x.lineTo(k + 3, -19);
        });
      } else box(k - 1.8 + clamp((q - b.x) / d, -1, 1) * 2, -22 + clamp((c - b.y) / d, -1, 1) * 2, 3.8, 3.8, 0, '#fff');
    }
    if (b.joy > 0.2) box(-3, -13, 6, 5, 1, '#ff9db4');
  });
};
const bolt = (b: Scrap) => {
  if (b.s === 'walk' || b.s === 'roll') shadow(b.x, b.y + 1, 15);
  at(b.x, b.y - 14, b.a + (b.spit && b.s === 'fall' ? b.x * 0.05 : 0), 1, () => {
    if (b.bolt % 2) {
      x.beginPath();
      for (let i = 0; i < 6; i++) x.lineTo(Math.cos((i * TAU) / 6) * 15, Math.sin((i * TAU) / 6) * 15);
      x.closePath();
      x.moveTo(6.5, 0);
      x.arc(0, 0, 6.5, 0, TAU, true);
      x.fillStyle = '#9aa6c8';
      x.fill('evenodd');
      stroke('#c8d2ee', 2.4, () => {
        x.moveTo(-7, -11.6);
        x.lineTo(6, -11.6);
      });
    } else {
      box(-14, -11, 11, 22, 2.5, '#9aa6c8');
      box(-4, -5.5, 20, 11, 2, '#76829f');
      for (const k of [1, 6, 11]) box(k, -5.5, 2, 11, 0, '#aab6d6');
    }
  });
};
T.host = (a, b) => (bugs as (Bug | Scrap)[]).concat(scrap).some((q) => Math.hypot(a - q.x, b - FLOOR + 14) < 38);
T.tune = [262, 392, 523, 784];
// Neon that needs two tries. Not more, because fast flashing is hard on some eyes.
T.flicker = () => Math.max(bump(0.02, 0.26), 0.8 * bump(0.34, 0.62));
// 0 one hops, 1 one lights up, 2 they hop one after another, 3 one shuffles about, 4 a light runs along the floor
T.takes = { 2: 2.2, 4: 2 };
T.ember = (k) => {
  if (act === 1 && nudge > 0) {
    const b = bugs[who(bugs.length)];
    if (b) {
      const v = nudge * k,
        q = x.createRadialGradient(b.x, b.y - 18, 4, b.x, b.y - 18, 46);
      q.addColorStop(
        0,
        b.c +
          Math.round(120 * v)
            .toString(16)
            .padStart(2, '0'),
      );
      q.addColorStop(1, b.c + '00');
      ball(b.x, b.y - 18, 46, q);
      at(b.x - 21, b.y - 36, 0, 1, () => {
        x.scale(3.82, 3.8);
        x.globalAlpha = 0.75 * v;
        shape(BUG, b.c);
        x.globalAlpha = 1;
      });
    }
  }
  if (act === 4 && sp < 1) {
    const a = mix(-w - 90, w + 90, seed < 0.5 ? sp : 1 - sp),
      q = x.createLinearGradient(a - 80, 0, a + 80, 0);
    q.addColorStop(0, 'rgba(56,245,208,0)');
    q.addColorStop(0.5, `rgba(150,255,235,${0.95 * k})`);
    q.addColorStop(1, 'rgba(56,245,208,0)');
    box(a - 80, FLOOR - 5, 160, 3.4, 0, q);
  }
};
T.busy = () => claw.s !== 'idle';
T.draw = () => {
  terrain(() => FLOOR - 4, '#38f5d0', '#141233', 3);
  for (let i = -7; i <= 7; i++) {
    x.globalAlpha = 0.22;
    stroke('#38f5d0', 1.3, () => {
      x.moveTo((i * w) / 6, FLOOR);
      x.lineTo((i * w) / 3, 6);
    });
  }
  for (const q of [14, 34])
    stroke('#38f5d0', 1.3, () => {
      x.moveTo(-w, FLOOR + q);
      x.lineTo(w, FLOOR + q);
    });
  x.globalAlpha = 1;
  // The rail and its cart
  const rail = w * sk(0.15, 0.8);
  if (rail > 1) {
    box(-rail - 4, RAIL - 12, 2 * rail + 8, 7, 0, '#2b2760');
    box(-rail - 4, RAIL - 12, 2 * rail + 8, 2, 0, '#7a6cff');
  }
  const held = load,
    [q, c] = tip();
  for (const b of scrap) if (b !== held) bolt(b);
  bugs.forEach((b, i) => {
    if (b !== held && b.s !== 'chute')
      at(
        i === who(bugs.length) ? wg(3) * 9 : 0,
        -9 * Math.abs(wg(0)) * ((i === who(bugs.length)) as unknown as number) -
          (act === 2 ? 11 * Math.sin(Math.PI * clamp(sp * 2.6 - (seed < 0.5 ? i : 4 - i) * 0.36, 0, 1)) : 0) -
          13 * bump(0.2 + i * 0.12, 0.7 + i * 0.12),
        0,
        1,
        () => bug(b),
      );
  });
  // Chute
  dig(FLOOR + 6, 130, 0.35, 1.05, () => {
    const cx = chute() + Math.sin(shake * 40) * shake * 3;
    for (const b of [...bugs, ...scrap])
      if (b.s === 'chute') {
        x.save();
        x.beginPath();
        x.rect(-w - 40, -h, 2 * w, h + FLOOR - 26);
        x.clip();
        ((b.bolt ? bolt : bug) as (b: Bug | Scrap) => void)(b);
        x.restore();
      }
    x.globalAlpha = 0.2;
    box(cx - 32, FLOOR - 104, 64, 74, 4, '#7ae8ff');
    x.globalAlpha = 1;
    stroke('#7ae8ff', 2.4, () => {
      x.moveTo(cx - 32, FLOOR - 104);
      x.lineTo(cx - 32, FLOOR - 30);
      x.moveTo(cx + 32, FLOOR - 104);
      x.lineTo(cx + 32, FLOOR - 30);
    });
    box(cx - 38, FLOOR - 36, 76, 42, 5, '#3a2f86');
    box(cx - 38, FLOOR - 36, 76, 6, 3, '#7a6cff');
    box(cx - 38, FLOOR - 4, 76, 10, 3, '#241d58');
    for (let i = 0; i < 5; i++) {
      const on = i < T.hits,
        k = blink > 0 && i === T.hits - 1 ? 1 + Math.sin(blink * 26) * 0.25 : 1,
        a = cx - 26 + i * 13;
      if (on) {
        x.globalAlpha = 0.3;
        ball(a, FLOOR - 17, 8 * k, lamps[i]);
        x.globalAlpha = 1;
      }
      ball(
        a,
        FLOOR - 17,
        4.6 * k,
        on ? (T.hits === 5 && blink > 0 && Math.sin(blink * 30) > 0 ? '#fff' : lamps[i]) : '#1a1542',
      );
    }
  });
  come(0, RAIL * -1 - h - 60, 0.7, 1.7, () => {
    stroke('#6f7bd0', 2.6, () => {
      x.moveTo(cart.x, RAIL - 4);
      x.lineTo(q, c);
    });
    box(cart.x - 20, RAIL - 18, 40, 16, 4, '#ff4f7a');
    box(cart.x - 20, RAIL - 18, 40, 5, 3, '#ff8fa9');
    ball(cart.x - 10, RAIL - 2, 4, '#cdd4ff');
    ball(cart.x + 10, RAIL - 2, 4, '#cdd4ff');
    if (held) ((held.bolt ? bolt : bug) as (b: Bug | Scrap) => void)(held);
    at(q, c, -claw.a, 1, () => {
      const o = claw.open * 0.55;
      for (const s of [-1, 1]) {
        x.save();
        x.scale(s, 1);
        x.rotate(-o * 0.9);
        stroke('#aab4ea', 5, () => {
          x.moveTo(14, 4);
          x.lineTo(30, 16);
          x.lineTo(22, 34);
        });
        ball(30, 16, 3.4, '#e4e8ff');
        x.restore();
      }
      // The head has an arrow on each side. The one it moves towards lights up.
      box(-25, -13, 50, 22, 7, '#cdd4ff');
      box(-25, -13, 50, 7, 5, '#fff');
      box(-21, -9, 42, 14, 4, '#1a1542');
      [-1, 1].forEach((s, i) => {
        const g = glow[i],
          tri = () => {
            x.beginPath();
            x.moveTo(s * 18, -2);
            x.lineTo(s * 7, -8);
            x.lineTo(s * 7, 4);
            x.closePath();
          };
        x.lineJoin = 'round';
        x.lineWidth = 2;
        tri();
        x.fillStyle = x.strokeStyle = '#4a4390';
        x.fill();
        x.stroke();
        if (g > 0.02) {
          const h = x.createRadialGradient(s * 12, -2, 2, s * 12, -2, 26);
          h.addColorStop(0, `rgba(255,209,102,${0.6 * g})`);
          h.addColorStop(1, 'rgba(255,209,102,0)');
          ball(s * 12, -2, 26, h);
          x.globalAlpha = g;
          tri();
          x.fillStyle = x.strokeStyle = '#ffd166';
          x.fill();
          x.stroke();
          x.globalAlpha = 1;
        }
      });
    });
  });
  drawBits();
};
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  s: claw.s,
  tip: tip(),
  cart: cart.x,
  v: cart.v,
  glow,
  lamps,
  a: claw.a,
  va: claw.va,
  bugs: bugs.map((b) => [b.x, b.way, b.s]),
  scrap: scrap.map((b) => [b.x, b.s]),
});
export default T;
