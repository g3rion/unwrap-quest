// Midnight: five fish in the lake
import {
  type Toy,
  TAU,
  calm,
  u,
  w,
  h,
  x,
  clock,
  hand,
  act,
  seed,
  sp,
  sn,
  nudge,
  wig,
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
  line,
  at,
  burst,
  sweep,
  drawBits,
  score,
  grab,
  cursor,
  who,
  ev,
  wg,
  sk,
  rise,
  come,
  to,
  shadow,
  stroke,
} from './engine.ts';

type Fish = {
  i: number;
  x: number;
  y: number;
  a: number;
  v: number;
  want: number;
  turn: number;
  p: number;
  next: number;
  mood: string;
  k: number;
  aim?: number;
  left?: number;
};
// What hangs on the line
type Load = { fish?: Fish; junk?: string };
type Bob = {
  s: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dip: number;
  dv: number;
  t: number;
  fish?: Fish | null;
  long?: number;
  x0?: number;
  y0?: number;
  x1?: number;
  y1?: number;
  up?: number;
  bite?: number;
  call?: number;
  wait?: number;
  load?: Load | null;
};
type Ring = {
  x: number;
  y: number;
  r: number;
  t: number;
  k: number;
};
type Bucket = {
  c: string;
  t: number;
};
type Heap = {
  k: string;
  at: number;
  t: number;
  off: boolean;
  x0: number;
  y0: number;
  a0: number;
  lean: number;
  id?: number;
};
type Spark = {
  a: number;
  b: number;
  p: number;
};
type Star = {
  x: number;
  y: number;
  t: number;
  long: number;
  r: number;
};
const T = { hits: 0 } as Toy;
const JUNK = ['boot', 'can', 'teapot', 'sock', 'boot2'];
const DROP = 0.42,
  FLY = 0.62;
const TINT = ['#e9a25a', '#8cc3cf', '#e2c27a', '#d98a86', '#9fcfa8'];
let fish: Fish[],
  bob: Bob,
  rings: Ring[],
  bucket: Bucket[],
  heap: Heap[],
  bend: number,
  bendV: number,
  junkN: number,
  sparks: Spark[],
  landed: number,
  stars: Star[];
const lake = () => ({ x: 0, y: -148, a: Math.min(w * 0.97, 560), b: 74 });
const rod = () => {
  const s = Math.min(w * 0.66, 400);
  return { x: -s - 22, y: -30, tx: -s + 40, ty: -238 };
};
const pail = () => {
  const r = rod();
  return { x: r.x + 78, y: -24 };
};
const tip = () => {
  const r = rod();
  return [r.tx + bend * 0.75, r.ty + Math.abs(bend) * 0.45 + bend * 0.35];
};
const hang = () => {
  const [a, b] = tip();
  return { x: a, y: b + 62 };
};
const places = () => clamp(Math.floor((w - 137 - pail().x) / 40) + 1, 3, 5);
// Where a thing from the lake is right now: on its way to the bank, lying there, or hopping back in
const lies = (j: Heap) => {
  const p = pail(),
    l = lake(),
    t = Math.min(1, j.t / FLY),
    tx = p.x + 62 + j.at * 40,
    ty = p.y + 4 + (j.at % 2) * 5;
  return j.off
    ? [mix(j.x0, tx + 26, t), mix(j.y0, l.y + 40, t) - Math.sin(Math.PI * t) * 70, mix(j.a0, 2.6, t), 0.95]
    : [
        mix(j.x0, tx, ease(t)),
        mix(j.y0, ty, t * t) - Math.sin(Math.PI * t) * 46,
        mix(j.a0, j.lean, ease(t)) + Math.sin(Math.PI * t) * 0.35,
        mix(1, 0.95, t),
      ];
};
const wet = (a: number, b: number, k = 1) => {
  const l = lake();
  return ((a - l.x) / (l.a * k)) ** 2 + ((b - l.y) / (l.b * k)) ** 2 < 1;
};
T.reset = () => {
  T.hits = 0;
  sweep();
  rings = [];
  bucket = [];
  heap = [];
  bend = 0;
  bendV = 0;
  junkN = 0;
  landed = 0;
  stars = [];
  const l = lake();
  fish = Array.from({ length: 5 }, (_, i) => ({
    i,
    x: rnd(-0.6, 0.6) * l.a,
    y: l.y + rnd(-0.5, 0.5) * l.b,
    a: rnd(0, TAU),
    v: 22,
    want: rnd(16, 34),
    turn: 0,
    p: rnd(0, 9),
    next: 0,
    mood: 'swim',
    k: rnd(0.9, 1.15),
  }));
  const q = hang();
  bob = { s: 'hang', x: q.x, y: q.y, vx: 0, vy: 0, dip: 0, dv: 0, t: 0 };
  sparks = Array.from({ length: 16 }, () => ({ a: rnd(-0.8, 0.8), b: rnd(-0.75, 0.75), p: rnd(0, 9) }));
};
const twinkle = (a: number, b: number) => {
  for (let i = 0; i < 6; i++) {
    const d = (i / 6) * TAU + rnd(-0.3, 0.3);
    stars.push({
      x: a + Math.cos(d) * rnd(15, 25),
      y: b + Math.sin(d) * rnd(13, 21),
      t: -i * 0.045,
      long: rnd(0.45, 0.7),
      r: rnd(0.55, 1),
    });
  }
};
// As it stood after `n` hits, for whoever comes back later
T.resume = (n) => {
  T.hits = n;
  bucket = fish.splice(0, n).map((f) => ({ c: TINT[f.i], t: 9 }));
};
T.resized = () => {
  const l = lake();
  heap = heap.filter((j) => !j.off && j.at < places());
  for (const j of heap) j.t = Math.max(j.t, FLY);
  bucket.forEach((b) => (b.t = Math.max(b.t, 1.8)));
  stars = [];
  for (const f of fish) {
    f.x = clamp(f.x, -l.a * 0.6, l.a * 0.6);
  }
  free();
  const q = hang();
  Object.assign(bob, { s: 'hang', x: q.x, y: q.y, vx: 0, vy: 0, load: null });
};
const free = (scare?: boolean) => {
  for (const f of fish) {
    if (f.mood !== 'swim' || scare) {
      f.mood = 'swim';
      f.want = scare ? 150 : 60;
      f.next = clock + rnd(0.7, 1.3);
      if (scare) f.a = Math.atan2(f.y - bob.y, f.x - bob.x) + rnd(-0.5, 0.5);
    }
  }
};
T.near = (a, b) =>
  bob.s === 'hang' && Math.hypot(a - bob.x, b - bob.y) < 40 ? 'grab' : bob.s === 'float' ? 'pointer' : 'default';
T.down = (e, a, b) => {
  if (bob.s === 'hang' && Math.hypot(a - bob.x, b - bob.y) < Math.max(50, 36 / u)) {
    bob.s = 'held';
    grab(e, { x: bob.x, y: bob.y });
    cursor('grabbing');
  } else if (bob.s === 'float' && b > -330) strike();
};
T.thrown = (vx, vy) => {
  cursor('default');
  bob.x = hand.x;
  bob.y = hand.y;
  const s = Math.hypot(vx, vy);
  if (s < 220) return Object.assign(bob, { s: 'hang', vx: vx * 0.5, vy: vy * 0.5 });
  // How far it goes depends on the throw alone. Up on the screen is farther away on the water.
  const l = lake(),
    far = Math.min(s, 1500) * 0.42,
    tx = bob.x + (vx / s) * far,
    ty = clamp(l.y + 34 + (vy / s) * far * 0.32, l.y - l.b * 1.5, l.y + l.b * 1.3);
  Object.assign(bob, {
    s: 'fly',
    t: 0,
    long: 0.5 + far / 1500,
    x0: bob.x,
    y0: bob.y,
    x1: clamp(tx, -w + 14, w - 14),
    y1: ty,
    up: 60 + far * 0.16,
  });
  bendV += 260;
  noise(1100, 0.2, 0.05);
};
const ring = (a: number, b: number, r = 26, k = 1) => {
  rings.push({ x: a, y: b, r, t: 0, k });
  if (rings.length > 24) rings.shift();
};
const back = (long = 0.62) => Object.assign(bob, { s: 'back', t: 0, long, x0: bob.x, y0: bob.y + bob.dip });
function strike() {
  const f = bob.fish,
    bite = bob.bite! > 0;
  ring(bob.x, bob.y, 30);
  bendV += bite ? 420 : 170;
  if (bite) {
    const load = f ? { fish: f } : { junk: JUNK[junkN++ % JUNK.length] };
    if (f) fish.splice(fish.indexOf(f), 1);
    free(true);
    burst(bob.x, bob.y, 14, '#a9cfe0', 0, -90, 0.9);
    noise(1000, 0.25, 0.12);
    ring(bob.x, bob.y, 48);
    Object.assign(bob, { s: 'lift', t: 0, long: 1.05, x0: bob.x, y0: bob.y + bob.dip, load, fish: null, bite: 0 });
  } else {
    // Too early: whoever was near takes fright.
    if (f) {
      free(true);
      note(260, 0, 0.12, 0.04, 200);
    }
    bob.fish = null;
    back();
    noise(900, 0.12, 0.05);
  }
}
const splash = () => {
  bob.s = 'float';
  bob.dip = 0;
  bob.dv = 90;
  bob.t = 0;
  bob.fish = null;
  bob.bite = 0;
  bob.call = clock + rnd(0.7, 2.4);
  ring(bob.x, bob.y, 40);
  burst(bob.x, bob.y, 7, '#a9cfe0', 0, -50, 0.6);
  noise(800, 0.14, 0.09);
  note(500, 0, 0.09, 0.03, 260);
  for (const f of fish)
    if (Math.hypot(f.x - bob.x, (f.y - bob.y) * 2) < 46) {
      f.want = 130;
      f.a = Math.atan2(f.y - bob.y, f.x - bob.x);
      f.next = clock + 0.8;
    }
};
const tug = (n: number) => {
  bob.dv += n;
  ring(bob.x, bob.y, 18, 0.7);
  note(rnd(300, 340), 0, 0.05, 0.03);
};
const swim = (f: Fish, dt: number) => {
  const l = lake();
  if (f.mood === 'swim') {
    if (clock > f.next) {
      f.next = clock + rnd(0.8, 2.6);
      f.want = rnd(13, 38);
      f.aim = rnd(-1.1, 1.1);
    }
    const out = Math.hypot((f.x - l.x) / l.a, (f.y - l.y) / l.b);
    let turn = f.aim || 0;
    if (out > 0.68) {
      const d = Math.atan2((l.y - f.y) * 1.6, l.x - f.x) - f.a;
      turn = Math.sin(d) * (2 + (out - 0.68) * 14) + (Math.cos(d) < -0.9 ? 1.4 : 0);
    }
    f.turn += (turn - f.turn) * Math.min(1, dt * 3.5);
    f.a += f.turn * dt;
    f.v += (f.want - f.v) * Math.min(1, dt * 2.4);
    if (out > 0.93) {
      f.x += (l.x - f.x) * dt * 0.5;
      f.y += (l.y - f.y) * dt * 0.9;
    }
  } else {
    // Slowly up to the float, nose first, and there it waits.
    const dx = bob.x - f.x,
      dy = (bob.y - f.y) / 0.5,
      d = Math.hypot(dx, dy),
      da = Math.atan2(dy, dx) - f.a,
      e = Math.atan2(Math.sin(da), Math.cos(da));
    f.turn = e * 3;
    f.a += f.turn * dt;
    f.v += ((d > 23 ? clamp(d * 0.9, 12, 78) * Math.max(0.15, Math.cos(e)) : 0) - f.v) * Math.min(1, dt * 4);
    if (d < 26 && f.mood === 'come') {
      f.mood = 'nibble';
      f.left = Math.floor(rnd(0, 4));
      f.next = clock + rnd(0.4, 1.1);
    }
    if (f.mood === 'nibble' && clock > f.next && !(bob.bite! > 0)) {
      if (f.left!-- > 0) {
        tug(rnd(45, 75));
        f.v += 10;
        f.next = clock + rnd(0.45, 1.25);
        if (Math.random() < 0.13) {
          f.mood = 'swim';
          f.a += rnd(1.4, 2.2);
          f.want = 55;
          f.next = clock + 1.2;
          bob.fish = null;
          bob.call = clock + rnd(0.8, 2.4);
        }
      } else {
        bob.bite = 0.72 - 0.05 * T.hits;
        ring(bob.x, bob.y, 34);
        note(210, 0, 0.16, 0.06, 120);
      }
    }
  }
  f.p += dt * (4 + f.v * 0.13);
  f.x += Math.cos(f.a) * f.v * dt;
  f.y += Math.sin(f.a) * f.v * 0.5 * dt;
};
T.step = (dt) => {
  bendV += (-210 * bend - 11 * bendV + (bob.s === 'lift' && bob.t < 0.5 ? 2600 : bob.bite! > 0 ? 1500 : 0)) * dt;
  bend = clamp(bend + bendV * dt, -40, 60);
  const q = hang();
  if (bob.s === 'hang') {
    const breeze = calm ? 0 : Math.sin(clock * 0.9) * 10;
    bob.vx += (-46 * (bob.x - q.x) - 3.4 * bob.vx + breeze) * dt;
    bob.vy += (-160 * (bob.y - q.y) - 11 * bob.vy) * dt;
    bob.x += bob.vx * dt;
    bob.y += bob.vy * dt;
  } else if (bob.s === 'fly') {
    bob.t += dt;
    const t = Math.min(1, bob.t / bob.long!);
    bob.x = mix(bob.x0!, bob.x1!, t);
    bob.y = mix(bob.y0!, bob.y1!, t * t * 0.55 + t * 0.45) - 4 * bob.up! * t * (1 - t);
    if (t === 1) {
      if (wet(bob.x, bob.y, 0.95)) splash();
      else {
        burst(bob.x, bob.y, 4, '#4b5c55', 0, 0, 0.4);
        noise(500, 0.07, 0.06);
        bob.dip = 0;
        back(0.8);
        bob.wait = 0.25;
      }
    }
  } else if (bob.s === 'float') {
    bob.t += dt;
    const deep = bob.bite! > 0 ? 17 : 0;
    bob.dv += (-150 * (bob.dip - deep) - 9 * bob.dv) * dt;
    bob.dip += bob.dv * dt;
    if (bob.bite! > 0 && (bob.bite! -= dt) <= 0) {
      bob.bite = 0;
      bob.dv -= 120;
      ring(bob.x, bob.y, 30);
      if (bob.fish) {
        bob.fish.mood = 'swim';
        bob.fish.want = 120;
        bob.fish.a += 2.6;
        bob.fish.next = clock + 1;
        bob.fish = null;
      }
      bob.call = clock + rnd(1.2, 3.2);
    }
    if (!bob.fish && !(bob.bite! > 0) && clock > bob.call!) {
      if (fish.length) {
        bob.fish = [...fish].sort(
          (a, b) => Math.hypot(a.x - bob.x, a.y - bob.y) - Math.hypot(b.x - bob.x, b.y - bob.y),
        )[Math.random() < 0.7 ? 0 : Math.min(1, fish.length - 1)];
        bob.fish!.mood = 'come';
        bob.call = Infinity;
      } else if (Math.random() < 0.45) {
        tug(60);
        bob.call = clock + rnd(0.5, 1.4);
      } else {
        bob.bite = 1.15;
        ring(bob.x, bob.y, 34);
        note(170, 0, 0.18, 0.06, 110);
      }
    }
  } else if (bob.s === 'back') {
    if (bob.wait! > 0) bob.wait! -= dt;
    else {
      bob.t += dt;
      const t = Math.min(1, bob.t / bob.long!),
        k = ease(t);
      bob.dip = 0;
      bob.x = mix(bob.x0!, q.x, k);
      bob.y = mix(bob.y0!, q.y, k) - Math.sin(Math.PI * k) * 26;
      if (t === 1) Object.assign(bob, { s: 'hang', vx: 0, vy: 0 });
    }
  } else if (bob.s === 'lift') {
    bob.t += dt;
    const t = Math.min(1, bob.t / bob.long!),
      k = ease(t),
      p = pail(),
      to = bob.load!.fish ? { x: p.x, y: p.y - 92 } : { x: p.x + 62, y: p.y - 70 };
    bob.dip = 0;
    bob.x = mix(bob.x0!, to.x, k);
    bob.y = mix(bob.y0!, to.y, k) - Math.sin(Math.PI * k) * 105;
    if (t < 0.5 && Math.random() < dt * 16) burst(bob.x, bob.y + 26, 1, '#a9cfe0', 0, 20, 0.25);
    if (t === 1) {
      if (bob.load!.fish) {
        bucket.push({ c: TINT[bob.load!.fish.i], t: 0 });
        T.hits++;
        score(p.x + 14, p.y - 84);
      } else {
        // It leaves the hook just as it hung there. If its place is taken, the old thing hops back into the lake.
        const free = Array.from({ length: places() }, (_, i) => i).find((i) => !heap.some((j) => j.at === i && !j.off)),
          at = free ?? landed++ % places();
        const old = heap.find((j) => j.at === at && !j.off);
        if (old) {
          const [a, b] = lies(old);
          Object.assign(old, { off: true, t: 0, x0: a, y0: b, a0: old.lean });
        }
        const a = Math.sin(7) * 0.2;
        heap.push({
          k: bob.load!.junk!,
          at,
          t: 0,
          off: false,
          x0: bob.x - Math.sin(a) * 38,
          y0: bob.y + 9 + Math.cos(a) * 38,
          a0: a,
          lean: rnd(-0.12, 0.12),
        });
      }
      bob.load = null;
      back(0.55);
    }
  }
  for (const f of [...fish]) swim(f, dt);
  for (const b of bucket) {
    const was = b.t;
    b.t += dt;
    if (was < DROP && b.t >= DROP) {
      const p = pail();
      burst(p.x, p.y - 44, 9, '#a9cfe0', 0, -70, 0.6);
      noise(900, 0.14, 0.1);
    }
  }
  for (const j of heap) {
    const was = j.t;
    j.t += dt;
    if (was >= FLY || j.t < FLY) continue;
    const [a, b] = lies(j);
    if (j.off) {
      ring(a, b - 6, 34);
      burst(a, b - 6, 9, '#a9cfe0', 0, -60, 0.6);
      noise(800, 0.14, 0.08);
    } else {
      twinkle(a, b - 18);
      note(150, 0, 0.12, 0.06, 95);
      note(1320, 0.05, 0.16, 0.025);
      note(1760, 0.12, 0.2, 0.02);
    }
  }
  heap = heap.filter((j) => !j.off || j.t < FLY);
  for (const q of stars) q.t += dt;
  stars = stars.filter((q) => q.t < q.long);
  for (const r of rings) r.t += dt;
  rings = rings.filter((r) => r.t < 1.5);
};
// A fish from above. `lit` is one that is out of the water.
const fishy = (c: string, p: number, wag: number, lit?: boolean) => {
  const s = Math.sin(p) * wag;
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(19, 0);
  x.bezierCurveTo(12, -9, -6, -8, -15, s * 0.6 - 1.5);
  x.lineTo(-27, s * 1.7 - 8);
  x.quadraticCurveTo(-22, s * 1.4, -27, s * 1.7 + 8);
  x.lineTo(-15, s * 0.6 + 1.5);
  x.bezierCurveTo(-6, 8, 12, 9, 19, 0);
  x.fill();
  if (lit) {
    ball(11, -2.5, 1.8, '#121a2a');
    line('M4-6C1-2 1 2 4 6', 'rgba(20,28,45,.35)', 1.6);
  } else {
    oval(3, 0, 9, 2.6, 'rgba(255,255,255,.2)');
    shape('M4-6L-3-13-5-6zM4 6L-3 13-5 6z', c);
  }
};
const junk: Record<string, () => void> = {
  boot() {
    shape('M-12-34H6V-13C16-12 21-8 21 0H-12z', '#7b5b46');
    box(-14, -38, 22, 8, 3, '#96745a');
    box(-13, -2, 35, 5, 2, '#3b2f2c');
    line('M0-20H7M0-14H8', '#d8c3a0', 2);
  },
  boot2() {
    shape('M-12-36H6V-13C16-12 21-8 21 0H-12z', '#5f8a5a');
    box(-14, -39, 22, 7, 3, '#7ea776');
    box(-13, -2, 35, 5, 2, '#2f4630');
  },
  can() {
    box(-11, -30, 22, 30, 3, '#9aa9b2');
    box(-11, -23, 22, 13, 0, '#c65d53');
    oval(0, -30, 11, 3.6, '#667681');
    at(9, -36, 0.7, 1, () => oval(0, 0, 10, 3.6, '#b9c6cc'));
  },
  teapot() {
    line('M-15-22C-28-24-27-6-14-8', '#6d9bb0', 4);
    shape('M14-14L29-27 32-24 19-5z', '#6d9bb0');
    oval(0, -14, 18, 14, '#7fb0c4');
    box(-9, -30, 18, 4, 2, '#5c879b');
    ball(0, -33, 3.4, '#5c879b');
    oval(-6, -18, 5, 4, '#a9d0dd');
  },
  sock() {
    shape('M-9-36H7V-14C18-12 20-1 10 1H-3C-11-1-9-10-9-16z', '#c98f9c');
    box(-11, -38, 20, 8, 3, '#efe3d3');
    box(-9, -25, 16, 4, 0, '#efe3d3');
  },
};
const loadArt = (l: Load, t: number) => {
  x.save();
  if (l!.fish) {
    x.rotate(-Math.PI / 2 + Math.sin(t * 26) * 0.24 * (1 - t * 0.5));
    x.translate(-19, 0);
    fishy(TINT[l!.fish.i], t * 36, 5, true);
  } else {
    x.rotate(Math.sin(t * 7) * 0.2);
    x.translate(0, 38);
    junk[l!.junk!]();
  }
  x.restore();
};
T.host = (a, b) => wet(a, b);
T.woken = (a, b) => {
  ring(a, b, 60);
  ring(a, b, 110, 0.8);
};
// 0 rings on the water, 1 a shadow swims by, 2 a fish jumps, 3 wind in the reeds, 4 somebody moves the lamp in the tent
T.takes = { 1: 3.6, 2: 2 };
T.doing = (k) => {
  const l = lake(),
    way = seed < 0.5 ? -1 : 1,
    a = l.a * (seed * 0.8 - 0.4),
    b = l.y + 6;
  if (act === 1)
    at(way * mix(-0.55, 0.55, sp) * l.a, l.y + 8 + Math.sin(sp * 5) * 12, 0, 1, () => {
      x.scale(way, 0.56);
      x.globalAlpha = 0.75 * nudge * k;
      fishy('#0a1424', clock * 9, 5);
    });
  if (act === 2) {
    const t = clamp((sn - 0.25) / 0.75, 0, 1);
    for (const [o, q] of [
      [0.2, -34],
      [1, 34],
    ]) {
      const r = clamp((sn - o) / 0.9, 0, 1);
      if (r > 0 && r < 1) {
        x.globalAlpha = (1 - r) * k;
        stroke('#cfe3f5', 2, () => x.ellipse(a + q * way, b, 5 + 30 * r, 2 + 12 * r, 0, 0, TAU));
      }
    }
    if (t > 0 && t < 1) {
      x.save();
      x.beginPath();
      x.rect(-w, -h, 2 * w, h + b);
      x.clip();
      x.globalAlpha = k;
      at(a + mix(-34, 34, t) * way, b + 12 - Math.sin(Math.PI * t) * 54, 0, 0.8, () => {
        x.scale(way, 1);
        x.rotate(mix(-1, 1, t));
        fishy(TINT[who(5)], clock * 16, 5);
      });
      x.restore();
    }
  }
  x.globalAlpha = 1;
};
T.ember = (k) => {
  const v = ev(4) * (0.8 + 0.2 * Math.sin(sn * 17)) * k;
  if (v < 0.01) return;
  const l = lake(),
    a = Math.min(w * 0.6, 340),
    q = x.createRadialGradient(a, l.y - 88, 3, a, l.y - 88, 70);
  q.addColorStop(0, `rgba(255,200,96,${0.75 * v})`);
  q.addColorStop(1, 'rgba(255,190,90,0)');
  ball(a, l.y - 88, 70, q);
};
T.busy = () => bob.s !== 'hang';
T.draw = () => {
  const l = lake(),
    r = rod(),
    p = pail(),
    [tx, ty] = tip();
  // Shore
  x.beginPath();
  x.moveTo(-w - 2, 4);
  x.lineTo(-w - 2, l.y - 72);
  x.bezierCurveTo(-w * 0.4, l.y - 116, w * 0.3, l.y - 86, w + 2, l.y - 102);
  x.lineTo(w + 2, 4);
  x.closePath();
  x.fillStyle = '#1d2a35';
  x.fill();
  // Tent
  const sx = Math.min(w * 0.6, 340),
    sy = l.y - 66;
  oval(sx, sy + 3, 88, 9, 'rgba(255,190,90,.13)');
  at(sx, sy, 0, 0.86, () => {
    shape('M-78 0L0-88 78 0z', '#3a4560');
    shape('M0-88L78 0H28z', '#2c354d');
    shape('M-24 0L0-62 24 0z', '#f0bd59');
    shape('M0-62L24 0H9z', '#d99f42');
    line('M0-88V-98M-78 0L-92 6M78 0L92 6', '#59678a', 3);
  });
  // Water
  oval(l.x, l.y + 4, l.a + 13, l.b + 13, '#121b26');
  const wg = x.createLinearGradient(0, l.y - l.b, 0, l.y + l.b);
  wg.addColorStop(0, '#35527a');
  wg.addColorStop(1, '#1b2e4e');
  oval(l.x, l.y, l.a, l.b, wg);
  x.save();
  x.beginPath();
  x.ellipse(l.x, l.y, l.a, l.b, 0, 0, TAU);
  x.clip();
  // Light of the tent and of the sky on the water
  for (let i = 0; i < 5; i++) {
    x.globalAlpha = 0.24 - i * 0.035;
    box(sx - 24 + Math.sin(clock * 1.2 + i) * 4 + i * 2, l.y - l.b + 16 + i * 11, 48 - i * 5, 3.4, 2, '#f0bd59');
  }
  for (const s of sparks) {
    x.globalAlpha = 0.1 + 0.1 * Math.sin(clock * 1.1 + s.p);
    box(s.a * l.a - 14, l.y + s.b * l.b, 28, 2, 1, '#cfe3f5');
  }
  x.globalAlpha = 1;
  for (const f of fish) {
    x.save();
    x.translate(f.x + 4, f.y + 8);
    x.scale(1, 0.5);
    x.rotate(f.a);
    x.scale(f.k, f.k);
    x.globalAlpha = 0.28 * Math.max(sk(0.3, 1.1), f.i === who(5) ? ev(0) : 0);
    fishy('#0a1424', f.p, 5);
    x.restore();
    x.save();
    x.translate(f.x, f.y);
    x.scale(1, 0.56);
    x.rotate(f.a);
    x.scale(f.k * 1.05, f.k * 1.05);
    x.globalAlpha = 0.86 * sk(0.3 + f.i * 0.12, 1 + f.i * 0.12);
    fishy(TINT[f.i], f.p, 4 + f.v * 0.035);
    x.restore();
  }
  if (bob.s === 'float' && !fish.length && bob.bite! > 0) {
    x.globalAlpha = 0.5;
    oval(bob.x + 2, bob.y + 13, 17, 8, '#0a1424');
  }
  x.globalAlpha = 1;
  if (act === 0 && sp < 1)
    for (const o of [0, 0.35]) {
      const t = clamp((sn - o) / 1.2, 0, 1),
        f0 = fish[who(fish.length)] || { x: 0, y: l.y };
      x.globalAlpha = Math.sin(Math.PI * t) * 0.8;
      x.strokeStyle = '#cfe3f5';
      x.lineWidth = 2;
      x.beginPath();
      x.ellipse(f0.x, f0.y, 6 + 40 * t, 3 + 17 * t, 0, 0, TAU);
      x.stroke();
      x.globalAlpha = 1;
    }
  for (const q of rings) {
    const t = q.t / 1.5,
      k = 1 - (1 - t) ** 2;
    x.globalAlpha = (1 - t) * 0.55 * q.k;
    x.strokeStyle = '#cfe3f5';
    x.lineWidth = 1.8;
    x.beginPath();
    x.ellipse(q.x, q.y, 5 + q.r * k, (5 + q.r * k) * 0.42, 0, 0, TAU);
    x.stroke();
  }
  x.globalAlpha = 1;
  x.restore();
  // The near bank with reeds
  x.beginPath();
  x.moveTo(-w - 2, 4);
  x.lineTo(-w - 2, -74);
  x.bezierCurveTo(-w * 0.62, -88, -w * 0.3, -50, 0, -42);
  x.bezierCurveTo(w * 0.4, -34, w * 0.7, -46, w + 2, -62);
  x.lineTo(w + 2, 4);
  x.closePath();
  x.fillStyle = '#16212a';
  x.fill();
  const wave = (calm ? 0 : Math.sin(clock * 1.1) * 3) + (act === 3 ? wig : 0) * 7;
  for (const [a, b] of [
    [w - 24, 62],
    [w - 38, 48],
    [w - 52, 66],
    [w - 68, 42],
  ] as const) {
    x.strokeStyle = '#31483f';
    x.lineWidth = 3.4;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(a, -34);
    x.quadraticCurveTo(a + 1, -34 - b * 0.6, a + wave, -40 - b);
    x.stroke();
    if (b > 50) at(a + wave, -40 - b, wave * 0.02, 1, () => box(-3.6, -9, 7.2, 21, 3.6, '#7a5a44'));
  }
  // Things that no fish would wear
  for (const j of heap) {
    const [a, b, turn, k] = lies(j);
    at(a, b, turn, k, () => junk[j.k]());
  }
  for (const q of stars)
    if (q.t > 0) {
      const t = q.t / q.long,
        k = Math.sin(Math.PI * t) * q.r;
      at(q.x, q.y - 10 * t, t * 0.8, k, () =>
        shape('M0-10Q1.4-1.4 10 0 1.4 1.4 0 10-1.4 1.4-10 0-1.4-1.4 0-10z', '#ffe6a8'),
      );
    }
  // Bucket, with the tails of the ones already caught
  rise(p.x, p.y, 0.6, 1.15, () => {
    bucket.forEach((b, i) => {
      const t = Math.min(1, b.t / DROP),
        y = mix(p.y - 64, p.y - 40 - (i % 2) * 5, t * t) - Math.sin(Math.PI * t) * 34,
        px = p.x + [0, -10, 10, -5, 6][i] * ease(t),
        tw =
          ease(t) *
          (Math.sin(clock * 2 + i * 1.7) * (calm ? 0 : 0.1) +
            Math.max(0, 1 - Math.abs(b.t - 0.75)) * Math.sin(b.t * 30) * 0.2);
      at(px, y, mix(-Math.PI / 2, Math.PI / 2 + [0, -0.35, 0.35, -0.16, 0.2][i], ease(t)) + tw, mix(1, 0.92, t), () =>
        fishy(b.c, clock * 3 + i, 1.4, true),
      );
    });
    shape2(p.x, p.y, () => {
      shape('M-24-40H24L18 2H-18z', '#5d7186');
      shape('M-24-40H-11L-9 2H-18z', '#7d93a8');
      box(-27, -43, 54, 7, 3.5, '#8ea4b8');
      box(-21, -18, 42, 4, 0, '#4b5d70');
    });
  });
  // Rod, line and float
  come(-150, 210, 0.35, 1.45, () => {
    x.strokeStyle = '#a9805a';
    x.lineCap = 'round';
    x.lineWidth = 5;
    const mx = mix(r.x, r.tx, 0.6),
      my = mix(r.y, r.ty, 0.6);
    x.beginPath();
    x.moveTo(r.x, r.y);
    x.lineTo(mix(r.x, mx, 0.5), mix(r.y, my, 0.5));
    x.stroke();
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(mix(r.x, mx, 0.5), mix(r.y, my, 0.5));
    x.quadraticCurveTo(mx + 3, my, tx, ty);
    x.stroke();
    ball(mix(r.x, mx, 0.36) + 5, mix(r.y, my, 0.36) + 2, 7, '#5d7186');
    ball(mix(r.x, mx, 0.36) + 5, mix(r.y, my, 0.36) + 2, 3, '#b9c9d6');
    const held = bob.s === 'held',
      bx = held ? hand.x : bob.x,
      by = (held ? hand.y : bob.y) + (bob.s === 'float' ? bob.dip : 0),
      sag = bob.s === 'float' ? (bob.bite! > 0 ? 6 : 46) : bob.s === 'fly' ? 30 : bob.s === 'hang' ? 0 : 8;
    x.strokeStyle = 'rgba(220,232,245,.6)';
    x.lineWidth = 1.3;
    x.beginPath();
    x.moveTo(tx, ty);
    x.quadraticCurveTo((tx + bx) / 2, (ty + by) / 2 + sag, bx, by - 12);
    x.stroke();
    if (bob.load) at(bx, by + 9, 0, 1, () => loadArt(bob.load!, bob.t / bob.long!));
    x.save();
    if (bob.s === 'float') {
      x.beginPath();
      x.rect(bx - 60, bob.y - 80, 120, 82);
      x.clip();
    }
    const tilt = bob.s === 'float' ? Math.sin(clock * 2.2) * 0.07 : bob.s === 'hang' ? (bob.x - hang().x) * -0.012 : 0;
    at(bx, by, tilt, 1, () => {
      box(-1.4, -17, 2.8, 12, 1.4, '#f1e6cf');
      ball(0, 0, 9, '#f1e6cf');
      x.beginPath();
      x.arc(0, 0, 9, Math.PI, TAU);
      x.fillStyle = '#e0594f';
      x.fill();
      ball(-3, -4, 2, '#f7a79a');
    });
    x.restore();
  });
  drawBits();
};
const shape2 = (a: number, b: number, f: () => void) => at(a, b, 0, 1, f);
T.sways = () => true;
// For the robots in test/toys.mjs
T.probe = () => ({
  hits: T.hits,
  bob: { s: bob.s, x: bob.x, y: bob.y, bite: bob.bite! > 0 },
  fish: fish.map((f) => [f.x, f.y, f.a, f.mood]),
  out: fish.filter((f) => !wet(f.x, f.y, 1.02)).length,
  heap: heap.map((j) => j.k),
  load: bob.load?.junk && [bob.x, bob.y + 47],
  lies: heap.map((j) => [j.k, j.at, (j.id ??= Math.random()), ...lies(j)]),
});

export default T;
