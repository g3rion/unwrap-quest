// Thank you: a clumsy bumblebee and tulips that don't wait
import {
  type Toy,
  TAU,
  LEN,
  paths,
  w,
  h,
  x,
  clock,
  hand,
  wk,
  act,
  seed,
  sp,
  sn,
  nudge,
  origin,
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
  grab,
  cursor,
  who,
  wg,
  k01,
  sk,
  over,
  bump,
  to,
  pick,
  terrain,
  eye,
  stroke,
  snore,
  win,
} from './engine.ts';

type Bee = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  s: string;
  t: number;
  dizzy: number;
  face: number;
  peek?: number;
  at?: number;
};
type Cup = {
  c: string;
  o: number;
  want: number;
  until: number;
  b: number;
  bv: number;
  fed: boolean;
  glad: number;
};
const T = { hits: 0, free: true } as Toy & { on: number };
const INK = ['#ff8f7a', '#ffd0a8', '#f4a3b8', '#ffb45e', '#e8786f'];
let bee: Bee, cups: Cup[], call: number, sleep: number, trail2: [number, number][];
const land = (a: number) => -70 - 8 * Math.cos(a / 120 - 0.5);
const spot = (i: number) => ({ x: (i - 2) * Math.min(w * 0.41, 150), tall: [88, 124, 80, 116, 96][i] });
// The touch runs through the flowers from one to the next.
const shiver = (a: number) => {
  const far = Math.min(0.7, Math.abs(a - origin[0]) / 480);
  return Math.sin((wk - far) * 12) * 10 * bump(far, far + 1);
};
const top = (i: number) => {
  const s = spot(i),
    c = cups[i],
    sw =
      Math.sin(clock * 0.9 + i * 1.3) * 3 +
      c.b * 14 +
      (i === who(5) ? wg(0) * 8 : 0) +
      (act === 1 && sp < 1 ? 13 * Math.sin(Math.PI * clamp(sp * 2.4 - (seed < 0.5 ? i : 4 - i) * 0.3, 0, 1)) : 0) +
      (wk < LEN ? shiver(s.x) : 0);
  return [s.x + sw, land(s.x) - s.tall];
};
T.reset = () => {
  T.hits = 0;
  cups = INK.map((c) => ({ c, o: 0, want: 0, until: 0, b: 0, bv: 0, fed: false, glad: 0 }));
  bee = { x: 0, y: -290, vx: 0, vy: 0, a: 0, s: 'free', t: 0, dizzy: 0, face: 1 };
  call = clock + 0.8;
  sleep = 0;
  trail2 = [];
  T.on = -1;
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  cups.slice(0, n).forEach((c) => (c.fed = true));
  if (n === 5) {
    sleep = 1;
    cups[2].want = 0.35;
    const [a, b] = top(2);
    bee.x = a;
    bee.y = b - 5;
  }
};
T.resized = () => {
  bee.x = clamp(bee.x, -w + 20, w - 20);
};
T.near = (a, b) => (sleep ? (Math.hypot(a - bee.x, b - bee.y) < 40 ? 'pointer' : 'default') : 'grab');
T.down = (e, a, b) => {
  if (sleep === 1) {
    if (Math.hypot(a - bee.x, b - bee.y) < 60) {
      cups[2].bv += 5;
      bee.peek = 1.4;
      note(170, 0, 0.3, 0.04, 210);
    }
    return;
  }
  if (sleep) return;
  grab(e, { x: a, y: b });
  cursor('grabbing');
};
T.thrown = () => {
  cursor('default');
};
T.step = (dt) => {
  if (T.hits < 5 && bee.s !== 'sip') {
    if (T.on >= 0 && clock > cups[T.on].until) {
      cups[T.on].want = 0;
      T.on = -1;
      call = clock + rnd(0.5, 1.1);
    }
    // The next one is never the nearest.
    if (T.on < 0 && clock > call) {
      const l = [0, 1, 2, 3, 4]
          .filter((i) => !cups[i].fed)
          .sort((i, j) => Math.abs(spot(i).x - bee.x) - Math.abs(spot(j).x - bee.x)),
        i = l.length > 1 ? pick(l.slice(1)) : l[0];
      T.on = i;
      cups[i].want = 1;
      cups[i].until = clock + 3.5 - 0.22 * T.hits;
      note(520 + i * 60, 0, 0.16, 0.025, 780 + i * 60);
    }
  }
  cups.forEach((c, i) => {
    c.o = to(c.o, sleep && i !== 2 ? 0.5 + 0.4 * Math.sin(clock * 0.5 + i) : c.want, c.want ? 7 : 9, dt);
    c.bv += (-130 * c.b - 6 * c.bv) * dt;
    c.b += c.bv * dt;
    c.glad = Math.max(0, c.glad - dt);
  });
  bee.dizzy = Math.max(0, bee.dizzy - dt);
  bee.peek = Math.max(0, (bee.peek || 0) - dt);
  bee.t += dt;
  const wob = [Math.sin(clock * 5.3) * 170 + Math.sin(clock * 9.1) * 110, Math.cos(clock * 6.7) * 190];
  if (T.hits === 5 && !sleep && bee.s === 'free' && bee.t > 0.6) {
    sleep = 0.001;
    cups[2].want = 1;
  }
  if (sleep && sleep < 1) {
    const [a, b] = top(2),
      gx = a,
      gy = sleep < 0.5 ? b - 46 : b - 6;
    bee.vx += ((gx - bee.x) * 16 - bee.vx * 7) * dt;
    bee.vy += ((gy - bee.y) * 16 - bee.vy * 7) * dt;
    if (Math.hypot(gx - bee.x, gy - bee.y) < 9) sleep = sleep < 0.5 ? 0.5 : 1;
    if (sleep === 1) {
      cups[2].want = 0.35;
      cups[2].bv += 1;
    }
    bee.x += bee.vx * dt;
    bee.y += bee.vy * dt;
  } else if (sleep === 1) {
    const [a, b] = top(2);
    bee.x = to(bee.x, a, 12, dt);
    bee.y = to(bee.y, b - 5, 12, dt);
    bee.vx = bee.vy = 0;
  } else if (bee.s === 'sip') {
    const i = bee.at,
      [a, b] = top(i!);
    bee.x = to(bee.x, a, 14, dt);
    bee.y = to(bee.y, b - 9 + Math.sin(bee.t * 26) * 1.5, 14, dt);
    bee.vx = bee.vy = 0;
    if (bee.t > 0.7) {
      bee.s = 'free';
      bee.t = 0;
      bee.vy = -230;
      cups[i!].want = 0;
      cups[i!].glad = 1.6;
      cups[i!].bv += 3;
      cups[i!].fed = true;
      T.on = -1;
      call = clock + 0.7;
      burst(a, b - 14, 12, '#ffd98a', 0, -40, 0.7);
      win(T, a, b - 40);
    }
  } else {
    const on = hand.on && bee.dizzy <= 0,
      gx = on ? hand.x : bee.x + Math.sin(clock * 0.6) * 20,
      gy = on ? hand.y : -290,
      k = on ? 15 : 3,
      dx = clamp((gx - bee.x) * k, -1500, 1500),
      dy = clamp((gy - bee.y) * k, -1500, 1500);
    bee.vx += (dx - bee.vx * 3.1 + wob[0] * (on ? 1 : 0.35)) * dt;
    bee.vy += (dy - bee.vy * 3.1 + wob[1] * (on ? 1 : 0.35)) * dt;
    bee.x += bee.vx * dt;
    bee.y += bee.vy * dt;
    if (Math.abs(bee.x) > w - 16) {
      bee.x = clamp(bee.x, -w + 16, w - 16);
      bee.vx *= -0.4;
    }
    const g = land(bee.x) - 16;
    if (bee.y > g) {
      bee.y = g;
      bee.vy *= -0.4;
    }
    bee.y = Math.max(bee.y, -h + 40);
    const v = Math.hypot(bee.vx, bee.vy);
    cups.forEach((c, i) => {
      const [a, b] = top(i),
        d = Math.hypot(a - bee.x, b - 6 - bee.y);
      if (T.on === i && c.o > 0.45 && d < 21 && v < 330 && bee.dizzy <= 0) {
        bee.s = 'sip';
        bee.at = i;
        bee.t = 0;
        c.bv += clamp(bee.vx / 120, -3, 3);
        c.until = Infinity;
        note(240, 0, 0.5, 0.035, 330);
      } else if (d < 27 && v > 130 && bee.dizzy <= 0 && (c.o < 0.45 || v >= 330)) {
        const nx = (bee.x - a) / d,
          ny = (bee.y - b + 6) / d;
        bee.vx = nx * 260;
        bee.vy = ny * 260 - 60;
        bee.dizzy = 0.75;
        c.bv -= nx * 6;
        note(190, 0, 0.12, 0.07, 110);
        noise(500, 0.07, 0.07);
      }
    });
  }
  if (Math.abs(bee.vx) > 25) bee.face = to(bee.face, Math.sign(bee.vx), 9, dt);
  bee.a = to(bee.a, clamp(bee.vx / 900, -0.4, 0.4), 8, dt);
  trail2.push([bee.x, bee.y]);
  if (trail2.length > 60) trail2.shift();
};
const cup = (i: number, front: boolean) => {
  const c = cups[i],
    [a, b] = top(i),
    o = clamp(c.o, 0, 1),
    s = 1.18;
  at(a, b, c.b * 0.5 + Math.sin(clock * 0.9 + i * 1.3) * 0.03, s, () => {
    if (!front) {
      shape('M-17-4C-19-24-9-34 0-36 9-34 19-24 17-4z', c.c);
      x.fillStyle = 'rgba(80,20,30,.24)';
      x.fill(paths['M-17-4C-19-24-9-34 0-36 9-34 19-24 17-4z']);
      if (o > 0.2) {
        x.globalAlpha = o;
        oval(0, -12, 11, 6, '#ffe29a');
        for (let k = -1; k < 2; k++) {
          stroke('#ffd166', 1.8, () => {
            x.moveTo(k * 4, -8);
            x.lineTo(k * 6, -23 - Math.abs(k) * -3);
          });
          ball(k * 6, -24 + Math.abs(k) * 3, 2.5, '#fff0b8');
        }
        x.globalAlpha = 1;
      }
      return;
    }
    for (const q of [-1, 1]) {
      x.save();
      x.scale(q, 1);
      x.translate(0, 8);
      x.rotate(o * 0.42);
      shape('M0 6C16 6 22-8 20-24 18-34 12-40 8-42 2-30-6-12 0 6z', c.c);
      shape('M10 3C19-3 22-14 20-24 18-34 12-40 8-42 14-28 14-12 10 3z', 'rgba(90,20,30,.16)');
      x.restore();
    }
    shape('M-13 6C-16-8-8-20 0-26 8-20 16-8 13 6 8 14-8 14-13 6z', c.c);
    x.fillStyle = 'rgba(255,255,255,.16)';
    x.fill(paths['M-13 6C-16-8-8-20 0-26 8-20 16-8 13 6 8 14-8 14-13 6z']);
    const happy = c.glad > 0 || c.fed;
    eye(-5, -3, 1.9, 0, 0, happy ? -1 : o > 0.45 ? 1 : 0, '#5a1f28');
    eye(5, -3, 1.9, 0, 0, happy ? -1 : o > 0.45 ? 1 : 0, '#5a1f28');
    if (o > 0.45 && !happy) oval(0, 3, 1.8, 2.3, '#5a1f28');
    else
      stroke('#5a1f28', 1.5, () => {
        x.moveTo(-3, 2);
        x.quadraticCurveTo(0, 5, 3, 2);
      });
  });
};
const buzz = () => {
  const [ha, hb] = top(2),
    e = sk(0.25, 1.3),
    grown = over(0.25, 0.8);
  if (grown <= 0.02) return;
  const asleep = sleep === 1,
    f = Math.abs(bee.face) < 0.3 ? 0.3 * Math.sign(bee.face || 1) : bee.face,
    flap = asleep ? 0.35 : Math.sin(clock * 92);
  at(mix(ha, bee.x, e), mix(hb - 8, bee.y, e) - 30 * bump(0.25, 1.3), 0, grown, () =>
    at(0, 0, bee.a + (bee.dizzy > 0 ? Math.sin(clock * 24) * 0.25 : 0), 1.12, () => {
      x.scale(f, 1);
      x.globalAlpha = 0.72;
      for (const q of [
        [-2, -0.35],
        [-9, -0.85],
      ])
        at(q[0], -12, q[1] + flap * 0.35, 1, () => oval(0, -11, 6.5, 13, '#dff2f7'));
      x.globalAlpha = 1;
      shape('M-20 0L-27 2-20 5z', '#2a2320');
      x.save();
      x.beginPath();
      x.ellipse(0, 0, 21, 15.5, 0, 0, TAU);
      x.fillStyle = '#ffc94d';
      x.fill();
      x.clip();
      box(-13, -18, 8, 36, 0, '#2a2320');
      box(1, -18, 7, 36, 0, '#2a2320');
      oval(0, 14, 23, 9, 'rgba(120,60,0,.2)');
      oval(-3, -10, 13, 4, 'rgba(255,255,255,.3)');
      x.restore();
      ball(17, -2, 11.5, '#3a302b');
      stroke('#3a302b', 2, () => {
        x.moveTo(20, -11);
        x.quadraticCurveTo(22, -20, 28, -20);
        x.moveTo(15, -12);
        x.quadraticCurveTo(15, -21, 20, -24);
      });
      ball(28, -20, 2.2, '#3a302b');
      ball(20, -24, 2.2, '#3a302b');
      const o = bee.dizzy > 0 ? 0 : asleep ? (bee.peek! > 0 ? 0.6 : 0) : bee.s === 'sip' ? -1 : 1;
      if (o > 0) {
        ball(20, -4, 4.4, '#fff');
        eye(21, -4, 2.6, 0.5, 0, o);
      } else eye(20, -3, 4, 0, 0, o, '#fff');
      oval(23, 3.5, 2.6, 1.7, '#ff9d8a');
    }),
  );
};
T.host = (a, b) =>
  cups.some((c, i) => {
    const [p, q] = top(i);
    return Math.abs(a - p) < 28 && b > q - 46 && b < q + 60;
  });
// 0 one flower sways, 1 the wind goes through all of them, 2 the bee looks out, 3 pollen, 4 a drop of dew
T.takes = { 1: 2.4, 2: 2.6, 3: 3 };
T.doing = (k) => {
  const [a, b] = top(who(5));
  if (act === 3)
    for (let i = 0; i < 6; i++) {
      const t = clamp((sn - i * 0.2) / 1.9, 0, 1);
      x.globalAlpha = Math.sin(Math.PI * t) * k;
      ball(a + Math.sin(i * 2.4 + t * 4) * (6 + 16 * t), b - 36 - 52 * t, 2.4, '#ffe9a8');
    }
  if (act === 4) {
    const g = land(a),
      t = clamp((sp - 0.35) / 0.35, 0, 1),
      y = mix(b + 8, g, t * t),
      r = 3.4 * clamp(sp / 0.3, 0, 1);
    x.globalAlpha = k;
    if (t < 1) {
      ball(a + 9, y, r, '#cfeef5');
      ball(a + 8, y - 1, r * 0.35, '#fff');
    } else {
      const q = clamp((sp - 0.7) / 0.3, 0, 1);
      x.globalAlpha = (1 - q) * k;
      stroke('#cfeef5', 1.8, () => x.ellipse(a + 9, g + 4, 3 + 14 * q, 1 + 4 * q, 0, 0, TAU));
    }
  }
  x.globalAlpha = 1;
};
T.busy = () => sleep > 0 && sleep < 1;
T.draw = () => {
  terrain(land, '#33595a', '#1f4244');
  cups.forEach((c, i) => {
    const s = spot(i),
      [a, b] = top(i),
      g = land(s.x) + 8;
    stroke('#5c9a68', 5, () => {
      x.moveTo(s.x, g);
      x.quadraticCurveTo(s.x, (g + b) / 2, a, b + 12);
    });
    at(s.x, g - 4, 0, 1, () => {
      shape('M0 0C-6-24-20-38-30-46-28-24-16-6 0 0z', '#4b8558');
      shape('M0 0C6-20 16-32 27-38 24-18 14-4 0 0z', '#6aa974');
    });
  });
  cups.forEach((c, i) => cup(i, false));
  if (!sleep && hand.on) {
    x.globalAlpha = 0.35;
    trail2.forEach(([a, b], i) => {
      if (i % 9 === 0) ball(a, b, 1.6, '#ffe0a8');
    });
    x.globalAlpha = 1;
  }
  // The bee looks out of its flower for a moment
  if (act === 2 && nudge > 0.01 && T.hits < 5) {
    const [a, b] = top(who(5)),
      up1 = nudge * (1 - k01(0, 0.25));
    at(a, b - 18 - 28 * up1, 0, 1, () => {
      stroke('#3a2a24', 1.8, () => {
        x.moveTo(-3, -8);
        x.quadraticCurveTo(-5, -15, -9, -16);
        x.moveTo(3, -8);
        x.quadraticCurveTo(5, -15, 9, -16);
      });
      ball(0, 0, 10, '#f2b63c');
      shape('M-10-1C-9-13 9-13 10-1z', '#3a2a24');
      for (const s of [-1, 1]) {
        ball(s * 4, 0, 3.4, '#fff');
        eye(s * 4, 0, 2, seed < 0.5 ? -1 : 1, 0, 1, '#241a18');
      }
    });
  }
  const inside = sleep >= 0.5;
  if (inside) buzz();
  cups.forEach((c, i) => cup(i, true));
  if (!inside) buzz();
  if (sleep === 1 && !(bee.peek! > 0)) snore(bee.x + 18, bee.y - 26, '#ffe0b8');
  drawBits();
};
T.sways = () => true;
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  bee: [bee.x, bee.y, bee.vx, bee.vy, bee.s],
  on: T.on,
  tops: cups.map((_, i) => top(i)),
  o: cups.map((c) => c.o),
  sleep,
});
export default T;
