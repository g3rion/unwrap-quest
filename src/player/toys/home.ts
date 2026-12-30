// New home: papers for the doorstep, and a dog with other plans
import {
  type Toy,
  TAU,
  LEN,
  calm,
  w,
  x,
  clock,
  hand,
  awake,
  wk,
  act,
  seed,
  sp,
  sn,
  nudge,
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
  who,
  ev,
  sk,
  over,
  bump,
  rise,
  come,
  to,
  shadow,
  eye,
  stroke,
  holdable,
  whee,
  win,
} from './engine.ts';

type Paper = {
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
  i?: number;
  // How often it bounced
  n?: number;
  x0?: number;
  y0?: number;
  a0?: number;
  off?: boolean;
  in?: number;
};
type House = {
  door: number;
  want: number;
  lamp: number;
  win: number[];
  peek: number;
};
type Dog = {
  x: number;
  s: string;
  v: number;
  look: number;
  tilt: number;
  wag: number;
  t: number;
  face: number;
  got: Paper | null;
  run: number;
  goal?: Paper;
  way?: number;
  sit?: number;
  ear?: number;
};
const T = { hits: 0 } as Toy & { on: number };
let papers: Paper[], ready: number, houses: House[], on: number, call: number, dog: Dog, stack: number;
const land = () => -70;
const rest = () => ({ x: -Math.min(w * 0.66, 290), y: -116 });
const LOOKS: [string, string, string, string, number, number][] = [
  ['#c98f6a', '#a9744f', '#6a4a5a', '#e8c07a', 84, 0],
  ['#7fa3a8', '#64878d', '#3f5560', '#e0705c', 112, 1],
  ['#d8c08a', '#b89f68', '#7a5240', '#5f8f9c', 92, 2],
];
const gap = () => clamp((w - 30 - 24) / 2.6, 66, 132),
  wide = () => Math.min(gap() - 8, 98);
const hx = (i: number) => w - 24 - wide() / 2 - (2 - i) * gap() - Math.max(0, w - 430) * 0.4;
T.reset = () => {
  T.hits = 0;
  papers = [];
  ready = 1;
  houses = LOOKS.map(() => ({ door: 0, want: 0, lamp: 0, win: [1, Math.random() < 0.5 ? 1 : 0], peek: 0 }));
  on = -1;
  call = clock + 0.5;
  stack = 5;
  dog = { x: rest().x + 74, s: 'sit', v: 0, look: 0.5, tilt: 0, wag: 0, t: 0, face: 1, got: null, run: 0 };
  T.on = -1;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  for (let i = 0; i < n; i++) houses[i % 3].win[1] = 1;
};
T.resized = () => {
  papers = [];
  dog.x = rest().x + 74;
  dog.s = 'sit';
  dog.got = null;
};
holdable(T, rest, () => ready > 0.6);
T.thrown = (vx, vy) => {
  cursor('default');
  ready = 0;
  // A throw at a good angle that is somewhat too hard or too soft for the lit door gets some help, a wild one doesn't.
  const dx = T.on >= 0 ? hx(T.on) - hand.x : 0,
    v = Math.hypot(vx, vy);
  if (vx > 60 && dx > 20 && v > 200) {
    const t = Math.atan2(-vy, vx),
      room = dx * Math.tan(t) + land() - 6 - hand.y;
    if (t < 1.35 && room > 0) {
      const best = Math.sqrt((500 * dx * dx) / room) / Math.cos(t),
        z = Math.log(v / best),
        n = Math.abs(z) / (z > 0 ? 1.5 : 0.6),
        k = n < 1 ? (best * Math.exp(z * (1 - 0.86 * (1 - n ** 3)))) / v : 1;
      vx *= k;
      vy *= k;
    }
  }
  papers.push({
    x: hand.x,
    y: hand.y,
    px: hand.x,
    py: hand.y,
    vx,
    vy,
    a: 0,
    va: clamp(vx / 60, -13, 13),
    s: 'fly',
    t: 0,
  });
  if (papers.length > 7) {
    const k = papers.findIndex((p) => p !== dog.got);
    papers.splice(k, 1);
  }
  if (Math.hypot(vx, vy) > 300) noise(1300, 0.14, 0.05);
};
// The door opens and somebody takes the paper in.
const take = (p: Paper, i: number) => {
  p.s = 'mat';
  p.t = 0;
  p.i = i;
  p.x0 = p.x;
  p.y0 = p.y;
  p.a0 = p.a;
  T.on = -1;
  call = clock + 1.5;
  houses[i].want = 1;
  note(520, 0, 0.1, 0.04, 640);
  win(T, hx(i), -190);
  dog.wag = 1.6;
  dog.tilt = 0;
};
T.step = (dt) => {
  ready = Math.min(1, ready + dt * 3.2);
  if (T.on < 0 && clock > call && T.hits < 5) {
    let i;
    do i = Math.floor(rnd(0, 3));
    while (i === on);
    on = T.on = i;
    note(880, 0, 0.1, 0.025);
    note(700, 0.12, 0.16, 0.025);
  }
  houses.forEach((q, i) => {
    q.lamp = to(q.lamp, T.on === i ? 1 : 0, 6, dt);
    q.door = to(q.door, q.want, q.want ? 9 : 6, dt);
    q.peek = Math.max(0, q.peek - dt);
  });
  let see = null;
  const G = land() - 6;
  for (const p of papers) {
    p.t += dt;
    p.px = p.x;
    p.py = p.y;
    if (p.s === 'fly') {
      p.vy += 1000 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt;
      see = p;
      // One that bounces or slides to the lit door counts as well.
      if (p.n && T.on >= 0 && p.y > G - 36 && Math.abs(p.x - hx(T.on)) < 20) {
        take(p, T.on);
        continue;
      }
      if (p.y > G) {
        p.y = G;
        noise(500, 0.06, 0.08);
        p.n = (p.n || 0) + 1;
        if (p.n === 1) {
          const i = T.on;
          if (i >= 0 && Math.abs(p.x - hx(i)) < 28) {
            take(p, i);
            continue;
          }
          const j = [0, 1, 2].find((k) => Math.abs(p.x - hx(k)) < wide() / 2);
          if (j !== undefined) {
            houses[j].peek = 1.6;
            houses[j].win[0] = 1;
          }
          if (T.hits < 5 && (j === undefined || j !== i)) dog.tilt = 1.5;
        }
        if (p.vy > 130) {
          p.vy *= -0.28;
          p.vx *= 0.42;
          p.va *= 0.4;
        } else {
          p.s = 'lie';
          p.t = 0;
        }
      }
      if (p.x > w + 40 && !p.off) {
        p.off = true;
        dog.tilt = 1.8;
        if (T.hits < 5) whee();
      }
      if (Math.abs(p.x) > w + 70) {
        if (T.hits === 5 && p.x > 0) {
          p.s = 'lie';
          p.y = G;
          p.t = 0;
          p.x = w + 44;
        } else p.s = 'gone';
      }
    } else if (p.s === 'mat') {
      const k = Math.min(1, p.t / 0.35);
      p.x = mix(p.x0!, hx(p.i!), ease(k));
      p.y = mix(p.y0!, G, k * k);
      p.a = mix(p.a0!, Math.round(p.a0! / Math.PI) * Math.PI, ease(k));
      if (p.t > 0.75) {
        p.in = clamp((p.t - 0.75) / 0.4, 0, 1);
        p.y = G - 8 * p.in;
        if (p.in === 1) {
          p.s = 'gone';
          houses[p.i!].want = 0;
          houses[p.i!].win[1] = 1;
          note(160, 0.12, 0.09, 0.07, 110);
        }
      }
    } else if (p.s === 'lie') {
      p.a = to(p.a, Math.round(p.a / Math.PI) * Math.PI, 10, dt);
      if (T.hits < 5 && p.t > 4) p.s = 'gone';
    } else if (p.s === 'mouth') {
      const k = ease(Math.min(1, p.t / 0.24));
      p.x = mix(p.x0!, dog.x + dog.face * 31, k);
      p.y = mix(p.y0!, land() - 33, k);
      p.a = to(p.a, Math.round(p.a / Math.PI) * Math.PI, 12, dt);
    } else if (p.s === 'drop') {
      const q = rest(),
        k = Math.min(1, p.t / 0.4);
      p.x = mix(p.x0!, q.x + 8, ease(k));
      p.y = mix(p.y0!, q.y + 14, k * k) - Math.sin(Math.PI * k) * 24;
      if (k === 1) p.s = 'gone';
    }
  }
  papers = papers.filter((p) => p.s !== 'gone');
  const d = dog;
  d.t += dt;
  d.tilt = Math.max(0, d.tilt - dt);
  d.wag = Math.max(0, d.wag - dt);
  const home = rest().x + 74;
  // Once all five are delivered, he takes over: whatever lands is brought back.
  if (T.hits === 5 && d.s === 'sit') {
    const p = papers.find((q) => q.s === 'lie');
    if (p) {
      d.s = 'fetch';
      d.goal = p;
      note(330, 0, 0.09, 0.07, 240);
      note(330, 0.15, 0.09, 0.07, 240);
    }
  }
  const goal = d.s === 'fetch' ? (d.goal?.s === 'lie' ? d.goal.x - 30 : null) : d.s === 'back' ? home : d.x;
  if (d.s === 'fetch' && goal === null) d.s = 'back';
  if (d.s === 'bite') {
    if (d.t > 0.32) d.s = 'back';
  } else if (d.s !== 'sit') {
    const e = (goal ?? home) - d.x;
    d.v = to(d.v, clamp(e * 5, -330, 330), 7, dt);
    d.x += d.v * dt;
    d.run += Math.abs(d.v) * dt * 0.06;
    if (Math.abs(d.v) > 12) d.face = to(d.face, Math.sign(d.v), 12, dt);
    if (Math.abs(e) < 5 && Math.abs(d.v) < 60) {
      if (d.s === 'fetch') {
        d.goal!.s = 'mouth';
        d.goal!.t = 0;
        d.goal!.x0 = d.goal!.x;
        d.goal!.y0 = d.goal!.y;
        d.got = d.goal!;
        d.s = 'bite';
        d.t = 0;
        d.v = 0;
        note(280, 0, 0.07, 0.05, 340);
      } else {
        if (d.got) {
          d.got.s = 'drop';
          d.got.t = 0;
          d.got.x0 = d.got.x;
          d.got.y0 = d.got.y;
          d.got = null;
          d.wag = 2.2;
        }
        d.s = 'sit';
      }
    }
  } else {
    d.v = to(d.v, 0, 9, dt);
    d.face = to(d.face, d.wag > 0.2 && T.hits === 5 ? -1 : 1, 8, dt);
  }
  const g = see || (hand.on ? hand : { x: d.x + 100, y: -110 }),
    dx = g.x - d.x,
    dy = g.y + 130,
    dd = Math.hypot(dx, dy) || 1;
  d.look = to(d.look, clamp(dy / dd, -0.9, 0.6), 9, dt);
  if (d.s === 'sit' && see) d.face = to(d.face, dx < -10 ? -1 : 1, 10, dt);
};
const paper = () => {
  box(-15, -6, 30, 12, 5, '#f1ead9');
  box(-15, 1, 30, 5, 3, '#cfc5ae');
  for (const q of [-9, -3, 7]) box(q, -3.5, 4, 2, 0, '#a39a86');
  box(0, -6.6, 4, 13.2, 1, '#e0705c');
};
const house = (i: number) => {
  const [wall, dark, roof, door, tall] = LOOKS[i],
    q = houses[i],
    a = hx(i),
    W = wide(),
    g = land();
  at(a, g, 0, 1, () => {
    box(W * 0.16, -tall - W * 0.62, 13, 34, 1, dark);
    shape2(0, -tall, () => {
      x.beginPath();
      x.moveTo(-W / 2 - 7, 3);
      x.lineTo(0, -W * 0.56);
      x.lineTo(W / 2 + 7, 3);
      x.closePath();
      x.fillStyle = roof;
      x.fill();
    });
    box(-W / 2, -tall, W, tall, 0, wall);
    box(W / 2 - 13, -tall, 13, tall, 0, dark);
    box(-W / 2 - 7, -tall - 1, W + 14, 5, 2, roof);
    x.beginPath();
    x.arc(0, -tall - W * 0.17, 7, 0, TAU);
    x.fillStyle = '#33465a';
    x.fill();
    x.globalAlpha = sk(0.3 + i * 0.25, 0.6 + i * 0.25);
    x.fillStyle = '#ffd98a';
    x.fill();
    x.globalAlpha = 1;
    [-1, 1].forEach((s, k) => {
      const wx = s * W * 0.27,
        wy = -tall + 14,
        lit = q.win[k],
        gl = lightAt(i, k);
      if (act === 2 && sp < 1 && i === who(3)) q.peek = 1.6 * (1 - sp);
      else if (wk < LEN && act === 2) q.peek = 0;
      box(wx - 10, wy - 2, 20, 26, 2, '#fff1d8');
      box(wx - 8, wy, 16, 22, 1, '#33465a');
      if ((lit || (gl < 1 && nudge)) && gl > 0) {
        x.globalAlpha = gl;
        box(wx - 8, wy, 16, 22, 1, '#ffcf73');
        x.globalAlpha = 1;
      }
      if (q.peek > 0 && k === 0) {
        const up = Math.sin(Math.PI * Math.min(1, (1.6 - q.peek) * 1.2));
        x.save();
        x.beginPath();
        x.rect(wx - 8, wy, 16, 22);
        x.clip();
        ball(wx, wy + 32 - 16 * Math.min(1, Math.min(q.peek, 1.6 - q.peek) * 4), 7.5, '#5a3a30');
        for (const e of [-2.6, 2.6])
          eye(wx + e, wy + 31 - 16 * Math.min(1, Math.min(q.peek, 1.6 - q.peek) * 4), 1.6, -0.6, 0, 1, '#fff');
        x.restore();
      }
      box(wx - 1, wy, 2, 22, 0, '#fff1d8');
      box(wx - 8, wy + 10, 16, 2, 0, '#fff1d8');
    });
    // Door, step, mat and the lamp over it
    box(-15, -47, 30, 47, 2, '#fff1d8');
    box(-12, -44, 24, 44, 1, '#2f2430');
    if (q.door > 0.03) {
      x.globalAlpha = q.door;
      box(-12, -44, 24, 44, 1, '#ffcf73');
      x.globalAlpha = 1;
      at(0, 0, 0, 1, () => {
        const b = q.door;
        x.beginPath();
        x.rect(-12, -44, 24, 44);
        x.clip();
        oval(0, -17 * b + 6, 8, 14, '#6a8f7a');
        ball(0, -33 * b + 6, 7.5, '#f0c8a0');
        eye(-2.4, -33 * b + 5.5, 1.2, -0.4, 0.5, -1);
        eye(2.8, -33 * b + 5.5, 1.2, -0.4, 0.5, -1);
      });
    }
    x.beginPath();
    x.moveTo(-12, -44);
    const dw = 24 * (1 - q.door * 0.78);
    x.lineTo(-12 + dw, -44 - q.door * 3);
    x.lineTo(-12 + dw, q.door * 3);
    x.lineTo(-12, 0);
    x.closePath();
    x.fillStyle = door;
    x.fill();
    if (q.door < 0.6) ball(-12 + dw - 5, -21, 1.9, '#fff1d8');
    if (q.lamp > 0.02) {
      const k = q.lamp * sk(1.1, 1.7) * (0.9 + 0.1 * Math.sin(clock * 5)),
        c = x.createRadialGradient(0, -56, 2, 0, -40, 62);
      c.addColorStop(0, `rgba(255,214,130,${0.62 * k})`);
      c.addColorStop(1, 'rgba(255,214,130,0)');
      ball(0, -40, 62, c);
    }
    shape('M-6-54H6L4-62H-4z', '#3a2f3a');
    ball(0, -54, 3.8, q.lamp > 0.5 ? '#fff0b8' : '#7a7068');
    box(-21, -4, 42, 7, 2, '#b8aa98');
    box(-16, -6, 32, 4, 1.5, q.lamp > 0.5 ? '#e0705c' : '#8f5a50');
  });
};
const pup = () => {
  const d = dog,
    g = land(),
    trot = wk < 1.55 && !calm,
    sit = d.s === 'sit' && !trot,
    way = (d.way = to(d.way ?? 1, trot && !awake ? -1 : 1, 14, 1 / 60)) * d.face,
    f = Math.abs(way) < 0.3 ? 0.3 * (Math.sign(way) || 1) : way,
    wag = Math.sin(clock * (d.wag > 0 || !sit ? 22 : 5)) * (d.wag > 0 || !sit ? 0.55 : 0.18),
    st = Math.sin(trot ? wk * 26 : d.run);
  d.sit = to(d.sit ?? 1, sit ? 1 : 0, 12, 1 / 60);
  const k = d.sit;
  shadow(d.x, g + 1, 30);
  at(d.x, g - Math.abs(st) * 4 * (1 - k), 0, 1, () => {
    x.scale(f, 1);
    at(mix(-20, -17, k), mix(-24, -10, k), wag - 0.5 - k * 0.4, 1, () =>
      stroke('#d9a05e', 6, () => {
        x.moveTo(0, 0);
        x.quadraticCurveTo(-10, -4, -14, -15);
      }),
    );
    x.globalAlpha = 1 - k;
    if (k < 0.95)
      for (const [q, s, c] of [
        [-15, 1, '#b98348'],
        [12, -1, '#b98348'],
        [-11, -1, '#e0ab6a'],
        [16, 1, '#e0ab6a'],
      ] as const)
        at(q, -16, s * st * 0.75, 1, () => {
          box(-3.5, 0, 7, 17, 3.5, c);
        });
    x.globalAlpha = k;
    if (k > 0.05) {
      box(6, -22, 7, 22, 3.5, '#b98348');
      box(12, -22, 7, 22, 3.5, '#e0ab6a');
      oval(-9, -9, 12, 9.5, '#e0ab6a');
      box(-12, -5, 18, 6, 3, '#f0c88f');
    }
    x.globalAlpha = 1;
    at(0, mix(-23, -21, k), -0.62 * k, 1, () => {
      oval(0, 0, 23, 12.5, '#e0ab6a');
      oval(2, 5, 17, 6.5, '#f0c88f');
    });
    box(8, -40, 12, 7, 3, '#e0705c');
    at(
      mix(24, 15, k),
      mix(-37, -48, k),
      d.look * 0.42 +
        (d.s === 'bite' ? 0.7 * Math.sin((Math.PI * Math.min(d.t, 0.32)) / 0.32) : 0) +
        (d.tilt > 0 ? 0.42 * Math.min(1, d.tilt * 4) * Math.min(1, (1.8 - d.tilt) * 6 + 0.2) : 0),
      1,
      () => {
        ball(0, 0, 14, '#e0ab6a');
        oval(13, 4, 10, 7, '#f0c88f');
        oval(21, 1, 4, 3.2, '#3a2820');
        const perk = papers.some((p) => p.s === 'fly') ? 1 : 0;
        d.ear = to(d.ear || 0, perk, 12, 1 / 60);
        at(-6, -9, mix(0.5, -0.5, d.ear) - d.v * 0.0012, 1, () =>
          shape('M-5 0C-14 4-15 18-9 22-2 20 5 8 4 0z', '#a8703c'),
        );
        eye(5, -3, 2.8, 0.7, d.look, d.wag > 0.3 ? -1 : 1, '#2a1c16');
        if (d.tilt > 0) oval(14, 9, 2, 2.4, '#7a4a38');
        else if (d.wag > 0.3 && !d.got) {
          stroke('#7a4a38', 1.6, () => {
            x.moveTo(8, 8);
            x.quadraticCurveTo(14, 12, 19, 7);
          });
          oval(13, 13, 3, 5, '#f08a8a');
        } else
          stroke('#7a4a38', 1.6, () => {
            x.moveTo(9, 8);
            x.quadraticCurveTo(14, 11, 19, 7);
          });
      },
    );
  });
};
const shape2 = (a: number, b: number, f: () => void) => at(a, b, 0, 1, f);
T.host = (a, b) =>
  [0, 1, 2].some(
    (i) => Math.abs(a - hx(i)) < wide() * 0.56 && b < land() + 6 && b > land() - LOOKS[i][4] - wide() * 0.62,
  );
// 0 a window lights up, 1 smoke from a chimney, 2 somebody looks out, 3 a cat walks by, 4 a lamp over a door flickers
T.takes = { 0: 2.6, 1: 3.4, 3: 6 };
T.doing = (k) => {
  if (act === 1) {
    const i = who(3),
      a = hx(i) + wide() * 0.16 + 6,
      b = land() - LOOKS[i][4] - wide() * 0.62 - 2;
    for (let j = 0; j < 5; j++) {
      const t = clamp((sn - j * 0.35) / 1.9, 0, 1);
      x.globalAlpha = Math.sin(Math.PI * t) * 0.8 * k;
      ball(a + Math.sin(t * 4 + j) * 6 + 12 * t, b - 48 * t, 4 + 7 * t, '#c9d6d8');
    }
  }
  if (act === 3) {
    const way = seed < 0.5 ? -1 : 1,
      st = Math.sin(sn * 9);
    x.globalAlpha = k;
    at(way * mix(-w - 40, w + 40, sp), land() + 14, 0, 1, () => {
      x.scale(way, 1);
      const c = '#0b1417';
      for (const [q, s] of [
        [-12, 1],
        [-8, -1],
        [9, -1],
        [13, 1],
      ])
        at(q, -11, s * st * 0.45, 1, () => box(-1.8, 0, 3.6, 12, 1.8, c));
      oval(0, -14, 17, 6.5, c);
      stroke(c, 3.4, () => {
        x.moveTo(-15, -16);
        x.quadraticCurveTo(-25, -18, -24 + st * 2, -33);
      });
      ball(18, -21, 6.5, c);
      shape('M12-24L13-33 18-27zM18-27L23-33 24-24z', c);
      ball(20.5, -21.5, 1.3, '#ffe08a');
    });
  }
  x.globalAlpha = 1;
};
T.ember = (k) => {
  if (ev(0) > 0.01) {
    const i = Math.floor(who(6) / 2),
      wx = hx(i) + (who(6) % 2 ? 1 : -1) * wide() * 0.27,
      wy = land() - LOOKS[i][4] + 14,
      v0 = Math.min(1, ev(0) * 1.4) * k,
      q = x.createRadialGradient(wx, wy + 11, 4, wx, wy + 11, 34);
    q.addColorStop(0, `rgba(255,207,115,${0.45 * v0})`);
    q.addColorStop(1, 'rgba(255,207,115,0)');
    ball(wx, wy + 11, 34, q);
    for (const [a, b] of [
      [-8, 0],
      [1, 0],
      [-8, 12],
      [1, 12],
    ])
      box(wx + a, wy + b, 7, 10, 0, `rgba(255,207,115,${0.85 * v0})`);
  }
  const v = ev(4) * (0.7 + 0.3 * Math.sin(sn * 12)) * k;
  if (v < 0.01) return;
  const a = hx(who(3)),
    b = land() - 50,
    q = x.createRadialGradient(a, b, 2, a, b, 48);
  q.addColorStop(0, `rgba(255,214,130,${0.8 * v})`);
  q.addColorStop(1, 'rgba(255,214,130,0)');
  ball(a, b, 48, q);
};
T.busy = () => papers.some((p) => p.s === 'fly') || dog.s !== 'sit';
// Somebody is home: the windows light up one by one.
const lightAt = (i: number, k: number) => {
  const d = 0.1 + ((i * 2 + k * 3) % 6) * 0.17;
  return Math.max(sk(d, d + 0.25), i * 2 + k === who(6) ? Math.min(1, ev(0) * 1.4) : 0);
};
T.draw = (al) => {
  const g = land(),
    r = rest();
  box(-w - 4, g, 2 * w + 8, 90, 0, '#4d6668');
  box(-w - 4, g, 2 * w + 8, 5, 0, '#7f9a98');
  box(-w - 4, g + 26, 2 * w + 8, 60, 0, '#2c3b42');
  for (let a = -w; a < w; a += 74) box(a + 14, g + 47, 36, 4, 2, '#c9b98a');
  for (let i = 0; i < 3; i++) house(i);
  for (const p of papers)
    if (p.s === 'mat') {
      x.globalAlpha = 1 - (p.in || 0) * 0.9;
      at(p.x, p.y, p.a, 1 - (p.in || 0) * 0.35, paper);
      x.globalAlpha = 1;
    }
  rise(r.x, g + 2, 0.45, 1.05, () => {
    shadow(r.x, g + 2, 44);
    box(r.x - 34, g - 34, 68, 36, 3, '#b98a5c');
    box(r.x - 34, g - 34, 18, 36, 3, '#d3a676');
    box(r.x - 37, g - 38, 74, 7, 3, '#8f6640');
    for (const [a, b] of [
      [-15, -5],
      [15, -5],
      [0, -14],
    ])
      at(r.x + a, g - 38 + b, 0, 1, paper);
  });
  come(-w - dog.x - 70, 0, 0.6, 1.75, () => at(0, -9 * Math.abs(Math.sin(wk * 12)) * bump(0.6, 1.5), 0, 1, pup));
  for (const p of papers)
    if (p.s !== 'mat') {
      x.globalAlpha = p.s === 'lie' && T.hits < 5 ? clamp(4 - p.t, 0, 1) : 1;
      at(p.s === 'fly' ? mix(p.px, p.x, al) : p.x, p.s === 'fly' ? mix(p.py, p.y, al) : p.y, p.a, 1, paper);
      x.globalAlpha = 1;
    }
  if (hand.on) at(hand.x, hand.y, -0.3, 1, paper);
  else rise(r.x, g - 40, 1, 1.45, () => at(r.x, r.y - 5, 0, ease(ready), paper));
  drawBits();
};
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  rest: rest(),
  on: T.on,
  doors: [0, 1, 2].map(hx),
  g: 1000,
  dog: [dog.x, dog.s],
  papers: papers.map((p) => p.s),
});
export default T;
