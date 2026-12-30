// Mother's and Father's Day: push the swing at the right moment
import {
  type Toy,
  TAU,
  HEART,
  calm,
  w,
  h,
  x,
  clock,
  wk,
  act,
  seed,
  sp,
  sn,
  nudge,
  rnd,
  clamp,
  mix,
  note,
  noise,
  ball,
  oval,
  box,
  shape,
  at,
  burst,
  drawBits,
  who,
  ev,
  wg,
  k01,
  sk,
  over,
  bump,
  rise,
  come,
  to,
  pick,
  shadow,
  terrain,
  eye,
  stroke,
  win,
} from './engine.ts';

type Heart = {
  x: number;
  y: number;
  s: string;
  c: string;
  sw: number;
  sv: number;
  t: number;
  a?: number;
  aim?: number;
  vx?: number;
  vy?: number;
  va?: number;
};
type Leave = {
  x: number;
  y: number;
  p: number;
  v: number;
  c: string;
  t: number;
};
const T = { hits: 0 } as Toy;
const L = 186,
  K = 6.6,
  AT = [0.6, 0.75, 0.89, 1.02, 1.14];
let rustle: number,
  th: number,
  om: number,
  hearts: Heart[],
  push: number,
  oops: number,
  whee2: number,
  cool: number,
  leaves: Leave[],
  wipe: number,
  legs: number,
  look: number,
  miss: number;
const land = (a: number) => -70 - 6 * Math.cos(a / 190);
const piv = () => ({ x: -4, y: -326 });
const seat = (t = th) => {
  const p = piv();
  return [p.x + Math.sin(t) * L, p.y + Math.cos(t) * L];
};
const foot = (t: number) => {
  const [a, b] = seat(t);
  return [a + Math.cos(t) * 40, b - Math.sin(t) * 40 - 2];
};
const wideness = () => Math.sqrt(th * th + (om * om) / K);
// The parent stands where the swing comes back to, and steps back as it goes higher.
let stand: number;
const dad = () => piv().x + stand;
const CROWN: [number, number, number, string][] = [
  [-190, -64, 68, '#4e5a26'],
  [-96, -88, 66, '#57652a'],
  [4, -80, 62, '#4e5a26'],
  [100, -88, 62, '#57652a'],
  [184, -82, 54, '#4e5a26'],
  [-150, -40, 42, '#6a7a34'],
  [-44, -52, 40, '#6a7a34'],
  [60, -50, 38, '#6a7a34'],
  [150, -56, 40, '#6a7a34'],
  [-118, -118, 40, '#7c8c3e'],
  [36, -114, 38, '#7c8c3e'],
  [128, -118, 36, '#7c8c3e'],
];
// Every clump of leaves moves a little on its own. A kick runs through the crown once and fades.
const drift = (i: number) => {
  const n = calm ? 0.4 : 1;
  return [
    Math.sin(clock * 0.7 + i * 1.7) * 1.6 * n + Math.sin(rustle * 13 + i) * rustle * 1.8 * n,
    Math.sin(clock * 0.53 + i * 2.3) * 1.1 * n,
  ];
};
T.reset = () => {
  T.hits = 0;
  rustle = 0;
  stand = -100;
  th = 0.22;
  om = 0;
  hearts = AT.map((t, i) => {
    const [a, b] = foot(t + 0.03);
    return {
      x: a + 4,
      y: b - 8,
      s: 'hang',
      c: ['#ff8f7a', '#ffb27a', '#f2708f', '#ffcf7a', '#ff8f7a'][i],
      sw: 0,
      sv: 0,
      t: 0,
    };
  });
  push = 0;
  oops = 0;
  whee2 = 0;
  cool = 0;
  leaves = [];
  wipe = 0;
  legs = 0;
  look = 0;
  miss = 0;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  hearts.slice(0, n).forEach((q, i) => {
    q.s = 'lie';
    q.x = Math.min(w - 40 - (i % 3) * 26, 330 - i * 30);
    q.y = land(q.x) - 10 - (i > 2 ? 12 : 0);
    q.a = q.aim = rnd(-0.2, 0.2);
  });
};
T.resized = () => {};
T.near = (a, b) => (b > -360 ? 'pointer' : 'default');
T.down = (e, a, b) => {
  if (b < -380 || push > 0.25) return;
  push = 1;
  // It only helps while the swing is within reach, and on its way out.
  const back = 0.05 - 0.55 * Math.min(1, wideness());
  if (th < back && om > -0.35) {
    om += 1.2;
    note(210, 0, 0.12, 0.06, 300);
    noise(700, 0.1, 0.06);
    if (th < -0.5 && om < 0.9) whee2 = 1.2;
  } else if (th < back) {
    om *= 0.5;
    oops = 1;
    note(200, 0, 0.18, 0.07, 110);
  } else {
    miss = 1;
    noise(900, 0.12, 0.03);
  }
};
T.thrown = () => {};
T.step = (dt) => {
  om += (-K * Math.sin(th) - 0.08 * om) * dt;
  if (!calm && Math.abs(om) < 0.15 && Math.abs(th) < 0.1) om += Math.sin(clock) * 0.1 * dt;
  th += om * dt;
  if (Math.abs(th) > 1.24) {
    th = Math.sign(th) * 1.24;
    om *= -0.2;
  }
  stand = to(stand, clamp(-Math.sin(Math.min(1.2, wideness())) * L * 0.85 - 66, -156, -76), 2.2, dt);
  rustle = Math.max(0, rustle - dt * 1.1);
  push = Math.max(0, push - dt * 2.6);
  oops = Math.max(0, oops - dt * 1.2);
  miss = Math.max(0, miss - dt * 1.5);
  whee2 = Math.max(0, whee2 - dt);
  cool = Math.max(0, cool - dt);
  legs = to(legs, om > 0.2 ? 1 : om < -0.2 ? -0.8 : 0, 5, dt);
  look = to(look, clamp(th, -1, 1), 9, dt);
  const next = hearts.findIndex((q) => q.s === 'hang');
  if (next >= 0 && th >= AT[next] && cool <= 0 && om > -0.2) {
    const q = hearts[next];
    q.s = 'fall';
    q.vx = 60 + om * 50;
    q.vy = -230;
    q.a = 0;
    q.va = 3.4;
    cool = 0.7;
    rustle = 1;
    whee2 = 1.5;
    const [a, b] = foot(th);
    burst(a, b, 7, '#cfe08a', 40, 0, 0.6);
    note(640, 0, 0.1, 0.05, 900);
    win(T, q.x, q.y - 14);
    if (T.hits === 5) wipe = 3;
  }
  if (T.hits === 5 && next < 0 && th > 0.75 && cool <= 0 && om > 0) {
    cool = 1;
    rustle = 1;
    // They come loose inside the crown and drop out from under it.
    for (let i = 0; i < 9; i++) {
      const n = pick([1, 2, 3, 3, 4, 4, 7, 8]),
        [a, b, r2] = CROWN[n];
      leaves.push({
        x: piv().x + a + rnd(-0.6, 0.6) * r2,
        y: piv().y + b + r2 * 0.25,
        p: rnd(0, 9),
        v: rnd(38, 62),
        c: pick(['#8c9e44', '#a3a84a', '#c98f3e']),
        t: -rnd(0, 0.7),
      });
    }
    noise(2600, 0.18, 0.04);
    whee2 = 1;
  }
  if (wipe > 0) wipe = Math.max(0, wipe - dt);
  hearts.forEach((q, i) => {
    q.t += dt;
    if (q.s === 'hang') {
      const [a, b] = foot(th),
        d = Math.hypot(a - q.x, b - q.y);
      if (d < 36) q.sv += om * 3 * dt;
      q.sv += (-22 * q.sw - 1.4 * q.sv + Math.sin(clock * 1.1 + i) * 0.4) * dt;
      q.sw += q.sv * dt;
    } else if (q.s === 'fall') {
      q.vy! += 720 * dt;
      const goal = w - 40 - (i % 3) * 26;
      q.vx = to(q.vx!, (Math.min(goal, 330 - i * 30) - q.x) * 1.6, 3, dt);
      q.x += q.vx * dt;
      q.y += q.vy! * dt;
      q.a! += q.va! * dt;
      const g = land(q.x) - 14 - (i > 2 ? 12 : 0) + 4;
      if (q.y > g) {
        q.y = g;
        if (q.vy! > 110) {
          q.vy! *= -0.34;
          q.vx *= 0.5;
          noise(600, 0.05, 0.05);
        } else {
          q.s = 'lie';
        }
        q.aim ??= Math.round(q.a! / TAU) * TAU + rnd(-0.2, 0.2);
      }
      if (q.aim !== undefined) q.a = to(q.a!, q.aim, 8, dt);
    }
  });
  for (const q of leaves) {
    q.t += dt;
    if (q.t < 0) continue;
    q.y += q.v * dt;
    q.x += Math.sin(clock * 2.4 + q.p) * 40 * dt;
  }
  leaves = leaves.filter((q) => q.y < land(q.x) + 12);
};
const face = (r: number, lx: number, ly: number, mood: string, hair: () => void, hc?: string) => {
  ball(0, 0, r, '#f0c8a0');
  hair();
  const c = '#3a2418';
  eye(-r * 0.32 + lx * 3, -r * 0.02 + ly, r * 0.14, lx, ly, mood === 'joy' ? -1 : mood === 'shut' ? 0 : 1, c);
  eye(r * 0.38 + lx * 3, -r * 0.02 + ly, r * 0.14, lx, ly, mood === 'joy' ? -1 : mood === 'shut' ? 0 : 1, c);
  if (mood === 'joy') {
    x.beginPath();
    x.arc(r * 0.05 + lx * 3, r * 0.3, r * 0.34, 0, Math.PI);
    x.closePath();
    x.fillStyle = '#8a3a30';
    x.fill();
  } else if (mood === 'oh') oval(r * 0.05 + lx * 3, r * 0.48, r * 0.16, r * 0.22, '#8a3a30');
  else
    stroke('#8a3a30', 1.8, () => {
      x.moveTo(-r * 0.2 + lx * 3, r * 0.4);
      x.quadraticCurveTo(r * 0.05 + lx * 3, r * 0.62, r * 0.3 + lx * 3, r * 0.4);
    });
  oval(-r * 0.6 + lx * 2, r * 0.32, r * 0.18, r * 0.11, 'rgba(240,120,100,.4)');
  oval(r * 0.68 + lx * 2, r * 0.32, r * 0.18, r * 0.11, 'rgba(240,120,100,.4)');
};
T.host = (a, b) => {
  const p = piv();
  return Math.abs(a - p.x) < 40 && b > p.y && b < p.y + L + 20;
};
// 0 the swing sways, 1 leaves fall, 2 a bird looks out of the tree, 3 the leaves rustle, 4 two small feet dangle out
T.takes = { 1: 3.6, 2: 2.8, 4: 3 };
T.busy = () => leaves.length > 0 || hearts.some((q) => q.s !== 'hang' && q.s !== 'lie');
T.draw = () => {
  // The empty swing hangs straight
  const real = th;
  th = th * sk(0.3, 1.3) + wg(0) * 0.12 + Math.sin(wk * 6) * 0.1 * bump(0, 1);
  const p = piv(),
    tx = p.x - 196;
  terrain(land, '#6d6a35', '#4b4a26');
  // Trunk, the long branch, and the leaves over it
  shape2(tx, land(tx) + 8, () => {
    shape('M-34 0C-16-30-18-110-22-190L-12-300H20L14-190C10-110 12-30 36 0z', '#6b4a32');
    shape('M-34 0C-16-30-18-110-22-190L-12-300H-1C-8-190-8-90-8 0z', '#84603f');
  });
  stroke('#6b4a32', 19, () => {
    x.moveTo(tx + 6, p.y - 6);
    x.quadraticCurveTo(p.x - 90, p.y - 34, p.x + 30, p.y - 12);
  });
  stroke('#6b4a32', 12, () => {
    x.moveTo(p.x + 10, p.y - 14);
    x.quadraticCurveTo(p.x + 110, p.y - 8, p.x + 196, p.y - 40);
  });
  stroke('#84603f', 4, () => {
    x.moveTo(tx + 12, p.y - 11);
    x.quadraticCurveTo(p.x - 90, p.y - 40, p.x + 26, p.y - 17);
  });
  // Behind the crown, so that they come out from under it
  for (const q of leaves)
    if (q.t > 0) {
      x.globalAlpha = clamp((land(q.x) + 12 - q.y) / 16, 0, 1);
      at(q.x, q.y, Math.sin(clock * 2.4 + q.p) * 0.9, 1, () => shape('M0-8C7-4 7 4 0 9-7 4-7-4 0-8z', q.c));
      x.globalAlpha = 1;
    }
  if (act === 1 && sp < 1)
    for (let i = 0; i < 3; i++) {
      const t = clamp(sp * 1.3 - i * 0.15, 0, 1),
        a = p.x + [-120, 40, 130][(i + who(3)) % 3],
        y1 = p.y - 50,
        y = mix(y1, land(a), t);
      x.globalAlpha = (t < 0.85 ? 1 : (1 - t) / 0.15) * (1 - sk(0, 0.6));
      at(a + Math.sin(t * 9 + i) * 16, y, Math.sin(t * 9 + i) * 0.9, 1, () =>
        shape('M0-8C7-4 7 4 0 9-7 4-7-4 0-8z', ['#a9b552', '#d3a24e', '#94a648'][i]),
      );
      x.globalAlpha = 1;
    }
  if (act === 2 && nudge > 0.01) {
    const a = p.x + [-150, -44, 60][who(3)],
      v = nudge * (1 - k01(0, 0.4));
    at(a, p.y + [2, -12, -12][who(3)] - 14 + 21 * v, 0, 1, () => {
      ball(0, 0, 11, '#e8855a');
      ball(0, 4, 7, '#f6d3b0');
      shape('M-3 2L3 2 0 9z', '#f2c14e');
      for (const s of [-1, 1]) eye(s * 5, -2, 2.2, seed < 0.5 ? -1 : 1, 0, 1);
    });
  }
  CROWN.forEach(([a, b, r, c], i) => {
    const [q, z] = drift(i),
      s = act === 3 ? nudge * 5 : 0;
    ball(p.x + a + q + Math.sin(sn * 9 + i * 1.9) * s, p.y + b + z + Math.cos(sn * 8 + i * 2.7) * s * 0.5, r, c);
  });
  const roll = (q: Heart, i: number, f: () => void) => rise(q.x, p.y - 44, 0.6 + i * 0.12, 1.15 + i * 0.12, f);
  hearts.forEach((q, i) => {
    if (q.s !== 'hang') return;
    const top = p.y - 44;
    roll(q, i, () =>
      stroke('#7d8a4a', 1.8, () => {
        const e = drift(8)[0];
        x.moveTo(q.x + e, top);
        x.quadraticCurveTo(q.x + e * 0.6, (top + q.y) / 2, q.x + Math.sin(q.sw) * 20, q.y - 16);
      }),
    );
  });
  const [sx, sy] = seat();
  for (const o of [-9, 9])
    stroke('#c9ad7a', 2.6, () => {
      x.moveTo(p.x + o, p.y - 14);
      x.lineTo(sx + Math.cos(th) * o * 1.5, sy - Math.sin(th) * o * 1.5);
    });
  hearts.forEach((q, i) => {
    if (q.s === 'hang')
      roll(q, i, () =>
        at(q.x + Math.sin(q.sw) * 20, q.y, -q.sw, 0.31, () => {
          shape(HEART, q.c);
          oval(-17, -30, 8, 5, 'rgba(255,255,255,.45)', -0.6);
        }),
      );
  });
  // Whoever pushes
  const D = dad(),
    g = land(D) + 2,
    reach = push > 0 ? Math.sin(Math.PI * Math.min(1, (1 - push) * 1.7 + 0.3)) : 0,
    back = oops * -0.2 + miss * Math.sin(Math.PI * miss) * 0.2 + reach * 0.13,
    wp = wipe > 0 && wipe < 2.4 ? Math.sin((Math.PI * wipe) / 2.4) : 0;
  come(-w - D - 60, 0, 0.25, 1.4, () => {
    shadow(D, g + 2, 34);
    at(D, g - 5 * Math.abs(Math.sin(wk * 11)) * bump(0.25, 1.2), back, 1, () => {
      box(-13, -48, 11, 48, 4, '#3f4a5e');
      box(2, -48, 11, 48, 4, '#4b586e');
      box(-16, -6, 17, 7, 3.5, '#2a2a30');
      box(1, -6, 17, 7, 3.5, '#2a2a30');
      x.beginPath();
      x.roundRect(-20, -112, 40, 70, [17, 17, 6, 6]);
      x.fillStyle = '#6f9a8a';
      x.fill();
      x.beginPath();
      x.roundRect(-20, -112, 14, 70, [15, 4, 4, 6]);
      x.fillStyle = '#8ab5a4';
      x.fill();
      at(3, -131, 0.05 + look * 0.1, 1, () =>
        face(
          19,
          0.7 + look * 0.3,
          th > 0.5 ? -1.5 : 0,
          oops > 0.2 ? 'oh' : wp > 0.2 ? 'shut' : whee2 > 0 ? 'joy' : 'ok',
          () => {
            shape('M-20 2C-24-18-8-25 4-23 18-22 23-10 19-2 12-10 0-13-10-10-15-8-18-4-20 2z', '#5a3a28');
          },
        ),
      );
      const ax = mix(24, 46, reach),
        ay = mix(-82, -94, reach);
      if (wp > 0.05)
        stroke('#8ab5a4', 11, () => {
          x.moveTo(6, -98);
          x.quadraticCurveTo(30, -100, mix(ax, 14, wp), mix(ay, -142, wp));
        });
      else
        stroke('#8ab5a4', 11, () => {
          x.moveTo(6, -98);
          x.quadraticCurveTo(14, -80, ax, ay);
        });
      ball(wp > 0.05 ? mix(ax, 14, wp) : ax + 3, wp > 0.05 ? mix(ay, -142, wp) : ay, 6.5, '#f0c8a0');
    });
  });
  // The child was up in the tree, and slides down the ropes from behind the leaves
  x.save();
  if (wk < 1.4 && (wk > 0 || ev(4) > 0))
    CROWN.forEach(([a, b, r], i) => {
      const [q, z] = drift(i);
      x.beginPath();
      x.rect(-w - 9, -h - 9, 2 * w + 18, h + 18);
      x.moveTo(p.x + a + q + r, p.y + b + z);
      x.arc(p.x + a + q, p.y + b + z, r, 0, TAU);
      x.clip('evenodd');
    });
  at(sx, sy, -th, 1, () => {
    box(-22, -3, 44, 7, 3, '#e8955a');
    box(-22, -3, 44, 3, 1.5, '#ffb27a');
    const feet = ev(4) * (1 - k01(0, 0.4)),
      jk = Math.max(sk(0.5, 1.4), 0.31 * feet);
    if (jk <= 0.001) return;
    x.translate(0, -(L + 70) * (1 - jk));
    const j = legs + (feet > 0 ? 0.45 * Math.sin(sn * 7) * feet : 0);
    stroke('#4e6aa0', 9, () => {
      x.moveTo(0, -7);
      x.lineTo(19, -6);
      x.lineTo(mix(21, 40, clamp(j, 0, 1)) - (j < 0 ? 9 * -j : 0), mix(15, -6, clamp(j, 0, 1)));
    });
    const fx = mix(21, 40, clamp(j, 0, 1)) - (j < 0 ? 9 * -j : 0),
      fy = mix(15, -6, clamp(j, 0, 1));
    at(fx, fy, mix(0, -1.3, clamp(j, 0, 1)), 1, () => box(-5, -2, 14, 8, 4, '#e5566a'));
    at(0, -4, j * -0.2, 1, () => {
      x.beginPath();
      x.roundRect(-12, -36, 24, 37, [11, 11, 5, 5]);
      x.fillStyle = '#f2c14e';
      x.fill();
      x.beginPath();
      x.roundRect(-12, -36, 8, 37, [9, 2, 2, 5]);
      x.fillStyle = '#ffdc8a';
      x.fill();
      stroke('#ffdc8a', 7, () => {
        x.moveTo(-3, -28);
        x.quadraticCurveTo(-13, -34, -12, -47);
        x.moveTo(5, -28);
        x.quadraticCurveTo(15, -34, 13, -47);
      });
      ball(-12, -48, 4.5, '#f0c8a0');
      ball(13, -48, 4.5, '#f0c8a0');
      at(2, -50, j * 0.1, 1, () => {
        for (const q of [-1, 1]) at(q * 15, -4, q * 0.5 - om * 0.16, 1, () => oval(q * 5, 3, 5, 9, '#a8623a'));
        face(15.5, 0.5, th > 0.5 ? -1.5 : 0, oops > 0.2 ? 'oh' : whee2 > 0 || Math.abs(om) > 1.7 ? 'joy' : 'ok', () =>
          shape('M-16 1C-19-15-7-20 3-19 14-18 19-8 15 0 10-8 2-11-7-9-12-7-14-4-16 1z', '#a8623a'),
        );
      });
    });
  });
  x.restore();
  hearts.forEach((q) => {
    if (q.s !== 'hang') {
      if (q.s === 'lie') shadow(q.x, q.y + 13, 14, 0.25);
      at(q.x, q.y, q.a!, 0.31, () => {
        shape(HEART, q.c);
        oval(-17, -30, 8, 5, 'rgba(255,255,255,.45)', -0.6);
      });
    }
  });
  drawBits();
  th = real;
};
const shape2 = (a: number, b: number, f: () => void) => at(a, b, 0, 1, f);
T.sways = () => true;
// For the robots in test/toys.mjs
T.probe = () => ({ hits: T.hits, th, om, push, leaves: leaves.length });
export default T;
