// The small games in the landscape behind the page: one for every theme, drawn on a canvas that lies in the scene. This is
// what they share: time, drawing, sound, a hand that throws, and how they fall asleep and wake up. A game is an object
// with hits, reset(), resume(n), step(dt), draw(), host(x, y) and a few more, see any file beside this one.
import { S } from '../state.ts';
import { calm } from '../fx.ts';
type Point = { x: number; y: number };
// A game. `down` and `thrown` get what the hand does, `near` says which cursor fits, and `host` what can be touched asleep.
export type Toy = {
  hits: number;
  // The hand isn't held back by an arm's length, or the thing goes only when it is let go.
  free?: boolean;
  pull?: boolean;
  // Time runs on while it sleeps.
  dream?: boolean;
  tune?: number[];
  // How long each small move in its sleep takes, in seconds
  takes?: Record<number, number>;
  // How much of the plain background lies over it
  pale?: number;
  reset(): void;
  resume(n: number): void;
  resized(): void;
  step(dt: number): void;
  draw(al: number): void;
  host(a: number, b: number): boolean;
  near(a: number, b: number): string;
  down(e: PointerEvent, a: number, b: number): void;
  thrown(vx: number, vy: number): void;
  taken?(): void;
  woken?(a: number, b: number): void;
  ready?(): void;
  busy?(): unknown;
  stirred?(k: number): void;
  doing?(k: number): void;
  ember?(k: number): void;
  flicker?(): number;
  steer?(way: number): void;
  drop?(): void;
  // Whether something always sways a little, also asleep
  sways?(): boolean;
  probe(): object;
};
// What the page does for a game, see index.ts
type Hooks = {
  each: number;
  there(): boolean;
  over(): boolean;
  clear(): void;
  hit(n: number): void;
  landed(left: number): void;
  goal(): number[];
  woke(on: boolean): void;
};
let cv: HTMLCanvasElement, x: CanvasRenderingContext2D, toy: Toy, hooks: Hooks;
const TAU = Math.PI * 2,
  STEP = 1 / 120;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

// The world is measured from the middle of the bottom edge, y goes up into minus. `u` is pixels per unit, `w` half the
// width and `h` the height. The scene is as high as the window without its bars, so on a phone its lowest part can lie
// under them. While a game is awake it stands above them: `under` is how far it has to move up.
let W: number,
  H: number,
  u: number,
  w: number,
  h: number,
  dpr: number,
  full: number,
  under = 0;
let clock = 0;
const size = () => {
  const p = cv.parentNode as HTMLElement;
  W = p.clientWidth || innerWidth;
  full = p.clientHeight || innerHeight;
  H = Math.min(full, innerHeight);
  dpr = Math.min(2, devicePixelRatio || 1);
  under = full - H;
  const a = Math.round(W * dpr),
    b = Math.round(full * dpr);
  if (cv.width !== a) cv.width = a;
  if (cv.height !== b) cv.height = b;
  u = clamp(Math.min(W / 420, H / 640), 0.6, 1.3);
  w = W / 2 / u;
  h = H / u;
  lift();
};
const lift = () =>
  (cv.parentNode as HTMLElement).style.setProperty('--lift', -Math.round(60 * u + (awake ? under : 0)) + 'px');
const floor = () => full - under * ease(wk / LEN);
const cursor = (c: string) => (document.documentElement.style.cursor = c === 'default' ? '' : c);

// ---- Sound: short and soft, only after the first touch
let ac: AudioContext | undefined;
const audible = () => ac && !S.mute;
const wake = () => {
  if (S.mute) return;
  try {
    ac ||= new AudioContext();
    if (ac.state !== 'running') ac.resume().catch(() => {});
  } catch (e) {}
};
const note = (f: number, at = 0, len = 0.12, vol = 0.06, to = f) => {
  if (!audible()) return;
  const o = ac!.createOscillator(),
    g = ac!.createGain(),
    t = ac!.currentTime + at + 0.005;
  o.type = 'triangle';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(ac!.destination);
  o.start(t);
  o.stop(t + len + 0.02);
};
let hiss: AudioBuffer | undefined;
const noise = (low: number, len: number, vol: number) => {
  if (!audible()) return;
  if (!hiss) {
    hiss = ac!.createBuffer(1, ac!.sampleRate * 0.5, ac!.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ac!.createBufferSource(),
    f = ac!.createBiquadFilter(),
    g = ac!.createGain(),
    t = ac!.currentTime;
  s.buffer = hiss;
  f.type = 'lowpass';
  f.frequency.value = low;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(ac!.destination);
  s.start(t);
  s.stop(t + len);
};
const chime = () => [660, 880, 1175].forEach((f, i) => note(f, i * 0.07, 0.22));

// ---- Drawing
type Paint = string | CanvasGradient;
const ball = (px: number, py: number, r: number, c: Paint) => {
  x.fillStyle = c;
  x.beginPath();
  x.arc(px, py, Math.max(0, r), 0, TAU);
  x.fill();
};
const oval = (px: number, py: number, a: number, b: number, c: Paint, turn = 0) => {
  x.fillStyle = c;
  x.beginPath();
  x.ellipse(px, py, Math.max(0, a), Math.max(0, b), turn, 0, TAU);
  x.fill();
};
const box = (px: number, py: number, a: number, b: number, r: number | number[], c: Paint) => {
  x.fillStyle = c;
  x.beginPath();
  x.roundRect(px, py, a, b, r);
  x.fill();
};
const shape = (d: string, c: Paint) => {
  x.fillStyle = c;
  x.fill((paths[d] ||= new Path2D(d)));
};
const line = (d: string, c: Paint, wide: number) => {
  x.strokeStyle = c;
  x.lineWidth = wide;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.stroke((paths[d] ||= new Path2D(d)));
};
const paths: Record<string, Path2D> = {};
const at = (px: number, py: number, turn: number, k: number, f: () => void) => {
  x.save();
  x.translate(px, py);
  if (turn) x.rotate(turn);
  if (k !== 1) x.scale(k, k);
  f();
  x.restore();
};

// Little bits that fly off and fall
type Bit = Point & { vx: number; vy: number; r: number; t: number; life: number; c: string };
let bits: Bit[] = [];
const sweep = () => (bits = []);
const burst = (px: number, py: number, n: number, c: string, vx = 0, vy = 0, power = 1) => {
  for (let i = 0; i < n && bits.length < 160; i++) {
    const a = rnd(0, TAU),
      v = rnd(30, 170) * power;
    bits.push({
      x: px,
      y: py,
      vx: Math.cos(a) * v + vx,
      vy: Math.sin(a) * v + vy - 60 * power,
      r: rnd(1.4, 4.6),
      t: 0,
      life: rnd(0.4, 0.85),
      c,
    });
  }
};
const moveBits = (dt: number) => {
  for (const b of bits) {
    b.t += dt;
    b.vy += 900 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
  }
  bits = bits.filter((b) => b.t < b.life);
};
const drawBits = () => {
  for (const b of bits) ball(b.x, b.y, b.r * Math.min(1, (1 - b.t / b.life) * 2), b.c);
};

// ---- Points: "+15" stands over the hit for a moment and then goes up to the bar
let flying: (Point & { t: number })[] = [];
const score = (px: number, py: number) => {
  flying.push({ x: px, y: py, t: 0 });
  hooks.hit(toy.hits);
  chime();
};
const moveFlying = (dt: number) => {
  const n = flying.length;
  for (const f of flying) f.t += dt;
  flying = flying.filter((f) => f.t < 1.5);
  if (flying.length < n) hooks.landed(flying.length);
};
const drawFlying = () => {
  if (!flying.length) return;
  const [a, b] = hooks.goal(),
    ex = (a - W / 2) / u,
    ey = (b - floor()) / u;
  for (const f of flying) {
    const up = 1 - (1 - Math.min(1, f.t / 0.35)) ** 3,
      go = ease(clamp((f.t - 0.8) / 0.7, 0, 1)),
      y0 = f.y - 34 * up;
    x.save();
    x.globalAlpha = Math.min(1, f.t / 0.12) * (1 - 0.7 * go);
    x.translate(mix(f.x, ex, go * go), mix(y0, ey, go));
    const k = mix(0.7, 1, up) * mix(1, 0.55, go);
    x.scale(k, k);
    x.font = "800 27px 'Segoe UI', system-ui, sans-serif";
    x.textAlign = 'center';
    x.lineJoin = 'round';
    x.strokeStyle = 'rgba(8,14,14,.75)';
    x.lineWidth = 5;
    x.strokeText('+' + hooks.each, 0, 0);
    x.fillStyle = '#ffd68f';
    x.fillText('+' + hooks.each, 0, 0);
    x.restore();
  }
};

// ---- A hand that throws. The thing follows the finger inside an arm's length, and leaves with the speed of the finger.
const ARM = 105;
type Hand = Point & {
  on: boolean;
  id: number | null;
  path: (Point & { t: number })[];
  // Where the thing was taken from, and how far from the middle
  from: Point;
  dx: number;
  dy: number;
};
const hand = { on: false, id: null, x: 0, y: 0, path: [] as object[] } as Hand;
const speed = (t: number): [number, number] => {
  const l = hand.path.length;
  let p = hand.path.filter((q) => t - q.t < 50);
  // On a device that stutters only few positions arrive. Then the last two tell the speed, unless the finger has stopped.
  if (p.length < 2 && l > 1 && t - hand.path[l - 1].t < 70 && t - hand.path[l - 2].t < 200) p = hand.path.slice(-2);
  if (p.length < 2) return [0, 0];
  const a = p[0],
    b = p.at(-1)!,
    dt = Math.max(0.012, (b.t - a.t) / 1000),
    v = [(b.x - a.x) / dt, (b.y - a.y) / dt],
    s = Math.hypot(...v),
    k = s > 1900 ? 1900 / s : 1;
  return [v[0] * k, v[1] * k];
};
const spot = (e: MouseEvent): [number, number] => [(e.clientX - W / 2) / u, (e.clientY - floor()) / u];
const grab = (e: PointerEvent, from: Point) => {
  const [px, py] = spot(e);
  Object.assign(hand, {
    on: true,
    id: e.pointerId,
    from,
    dx: from.x - px,
    dy: from.y - py,
    x: from.x,
    y: from.y,
    path: [{ x: px, y: py, t: e.timeStamp }],
  });
};
const follow = (e: PointerEvent) => {
  const [px, py] = spot(e);
  hand.path.push({ x: px, y: py, t: e.timeStamp });
  if (hand.path.length > 40) hand.path.shift();
  // The thing slides under the finger, so that it doesn't matter where it was caught.
  hand.dx *= 0.85;
  hand.dy *= 0.85;
  if (toy.free) {
    hand.x = px;
    hand.y = py;
    return 0;
  }
  const tx = px + hand.dx - hand.from.x,
    ty = py + hand.dy - hand.from.y,
    d = Math.hypot(tx, ty);
  const k = d > ARM ? ARM / d : 1;
  hand.x = hand.from.x + tx * k;
  hand.y = hand.from.y + ty * k;
  return d;
};
const letGo = () => {
  if (hand.on) {
    hand.on = false;
    toy.thrown(0, 0);
  }
};

// ---- Sleep. A game lies in the plain background, without color, until somebody touches it. `wk` is how far it has woken
// up, in seconds. Everything that wakes is drawn from this one number, so falling asleep is the same way back, and
// a touch in between just turns it around.
const LEN = 1.8;
let wk = 0,
  awake = false,
  idle = 0,
  origin = [0, 0],
  sn = 9,
  stirAt = 4,
  nudge = 0,
  wig = 0;
// What moves while it sleeps: five small things per game, some easy to see and some not. They come in random order, none
// twice in a row, and `who` says which of several (invaders, windows, flowers) it is this time.
let act = 0,
  seed = 0,
  sp = 1,
  deck: number[] = [];
const stir = () => {
  if (!deck.length) {
    deck = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
    if (deck.at(-1) === act) deck.reverse();
  }
  act = deck.pop()!;
  seed = Math.random();
  sn = sp = 0;
  toy.stirred?.(act);
};
const dur = () => toy.takes?.[act] || 1.6;
const who = (n: number) => Math.floor(seed * n);
const ev = (k: number) => (act === k ? nudge : 0),
  wg = (k: number) => (act === k ? wig : 0);
const k01 = (a: number, b: number) => (calm ? +(wk > 0.1) : clamp((wk - a) / (b - a), 0, 1));
const sk = (a: number, b: number) => ease(k01(a, b));
const over = (a: number, b: number) => {
  const t = k01(a, b) - 1;
  return 1 + 2.2 * t ** 3 + 1.2 * t * t;
}; // goes a little too far and comes back
const bump = (a: number, b: number) => (calm ? 0 : Math.sin(Math.PI * k01(a, b)));
// Grows from the point (px, py), or comes from (dx, dy) away. Before `a` it isn't there.
const rise = (px: number, py: number, a: number, b: number, f: () => void) => {
  const k = over(a, b);
  if (k <= 0.01) return;
  x.save();
  if (k !== 1) {
    x.translate(px, py);
    x.scale(mix(k, 1, 0.3 * Math.min(1, k)), k);
    x.translate(-px, -py);
  }
  f();
  x.restore();
};
const come = (dx: number, dy: number, a: number, b: number, f: () => void, turn = 0) => {
  const k = k01(a, b);
  if (k <= 0) return;
  const e = (1 - k) ** 3;
  x.save();
  if (k < 1) {
    x.translate(dx * e, dy * e);
    if (turn) x.rotate(turn * e);
  }
  f();
  x.restore();
};
// Pushed up out of the ground at height g
const dig = (g: number, deep: number, a: number, b: number, f: () => void) => {
  const k = 1 - (1 - k01(a, b)) ** 3;
  if (k <= 0.01) return;
  x.save();
  if (k !== 1) {
    x.beginPath();
    x.rect(-w - 9, -h - 9, 2 * w + 18, h + 9 + g);
    x.clip();
    x.translate(0, deep * (1 - k));
  }
  f();
  x.restore();
};
// ---- What several of the games share
const to = (a: number, b: number, rate: number, dt: number) => a + (b - a) * Math.min(1, rate * dt);
const pick = <T>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const shadow = (a: number, b: number, r: number, k = 0.3) => oval(a, b, r, r * 0.16, `rgba(6,12,16,${k})`);
// Land from one edge to the other, with a lighter rim on top
const terrain = (f: (a: number) => number, rim: string, fill: string, thick = 12) => {
  for (const [c, d] of [
    [rim, 0],
    [fill, thick],
  ] as const) {
    x.beginPath();
    x.moveTo(-w - 4, 6);
    for (let a = -w - 4; a <= w + 12; a += 8) x.lineTo(a, f(a) + d);
    x.lineTo(w + 12, 6);
    x.closePath();
    x.fillStyle = c;
    x.fill();
  }
};
// An eye: round and looking somewhere, or a curve when it is shut (open = 0) or happy (open = -1)
const eye = (a: number, b: number, r: number, lx = 0, ly = 0, open = 1, c = '#1b2229') => {
  if (open > 0.2) {
    x.save();
    x.translate(a, b);
    x.scale(1, Math.min(1, open));
    ball(0, 0, r, c);
    ball(lx * r * 0.45 - r * 0.15, ly * r * 0.45 - r * 0.3, r * 0.34, '#fff');
    x.restore();
    return;
  }
  x.strokeStyle = c;
  x.lineWidth = Math.max(1.5, r * 0.55);
  x.lineCap = 'round';
  x.beginPath();
  if (open < 0) x.arc(a, b + r * 0.6, r, Math.PI * 1.12, Math.PI * 1.88);
  else x.arc(a, b - r * 0.5, r, Math.PI * 0.12, Math.PI * 0.88);
  x.stroke();
};
const stroke = (c: Paint, wide: number, f: () => void) => {
  x.strokeStyle = c;
  x.lineWidth = wide;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  x.beginPath();
  f();
  x.stroke();
};
// The little z of somebody asleep
const snore = (a: number, b: number, c: string) => {
  for (let i = 0; i < 3; i++) {
    const t = (clock * 0.35 + i / 3) % 1;
    x.globalAlpha = Math.sin(Math.PI * t) * 0.8;
    at(a + 22 * t + Math.sin(t * 7) * 4, b - 44 * t, 0, 0.5 + t * 0.7, () =>
      stroke(c, 2.6, () => {
        x.moveTo(-5, -5);
        x.lineTo(5, -5);
        x.lineTo(-5, 5);
        x.lineTo(5, 5);
      }),
    );
  }
  x.globalAlpha = 1;
};
// A throw that would only just miss (tx, ty) is bent towards it a little. The same throw always does the same.
const lead = (vx: number, vy: number, tx: number, ty: number, g: number, reach: number, k = 0.75) => {
  const t = (tx - hand.x) / vx;
  if (!(t > 0.1 && t < 2)) return vy;
  const off = hand.y + vy * t + (g / 2) * t * t - ty,
    n = Math.abs(off) / reach;
  return n < 1 ? vy - (off / t) * k * (1 - n * n) : vy;
};
// Something to grab at rest() while ready() says so
const holdable = (T: Toy, rest: () => Point, ready = () => true, r = 44) => {
  T.near = (a, b) => {
    const q = rest();
    return ready() && Math.hypot(a - q.x, b - q.y) < r ? 'grab' : 'default';
  };
  T.down = (e, a, b) => {
    const q = rest();
    if (ready() && Math.hypot(a - q.x, b - q.y) < Math.max(r + 6, 36 / u)) {
      grab(e, q);
      cursor('grabbing');
      note(300, 0, 0.05, 0.02);
      T.taken?.();
    }
  };
};
const whee = () => {
  note(880, 0.05, 0.2, 0.03, 1050);
  note(1050, 0.23, 0.55, 0.03, 380);
};
const win = (T: Toy, a: number, b: number) => {
  if (T.hits < 5) {
    T.hits++;
    score(a, b);
    return true;
  }
  return false;
};
const starry = (a: number, b: number, r: number, c: Paint) =>
  at(a, b, 0, r / 10, () => shape('M0-10L2.9-3.6 9.7-3.1 4.6 1.6 6 8.4 0 4.9-6 8.4-4.6 1.6-9.7-3.1-2.9-3.6z', c));
const HEART = 'M0 34C-60-6-40-44-20-44-8-44 0-34 0-26 0-34 8-44 20-44 40-44 60-6 0 34z';

// ---- Time: the world moves in steps of 1/120 s, so it runs the same on every screen.
const rouse = (a: number, b: number) => {
  const was = under;
  size();
  if (under !== was) toy.resized();
  origin = [a, b];
  awake = true;
  idle = 0;
  lift();
  hooks.woke(true);
  toy.woken?.(a, b);
  (toy.tune || [392, 523, 659]).forEach((f, i) => note(f, i * 0.11, 0.3, 0.035));
};
const doze = () => {
  if (!awake) return;
  letGo();
  letKeys();
  awake = false;
  stirAt = rnd(6, 11);
  lift();
  cursor('default');
  note(523, 0, 0.3, 0.02, 392);
  hooks.woke(false);
};
const tick = (dt: number) => {
  const t = toy,
    was = wk;
  clock += dt;
  wk = clamp(wk + (awake ? dt : -1.25 * dt), 0, LEN);
  if (awake && was < LEN && wk === LEN) t.ready?.();
  // It falls asleep when nobody has touched it for a while and nothing is on its way.
  if (awake && !hand.on && !held.size) {
    idle += dt;
    if (idle > 12 && (idle > 40 || !t.busy?.())) doze();
  }
  // Asleep, it moves a little now and then.
  sn += dt;
  if (!awake && wk === 0 && !calm) {
    stirAt -= dt;
    if (stirAt <= 0) {
      stir();
      stirAt = rnd(8, 14);
    }
  }
  sp = Math.min(1, sn / dur());
  nudge = sp < 1 ? Math.sin(Math.PI * sp) ** 2 : 0;
  wig = nudge * Math.sin(sn * 9);
  // Time in the game itself slows down to a stop, and starts again just as gently.
  const pace = t.dream ? 1 : calm ? +(wk > 0) : ease(clamp(wk / 0.9, 0, 1));
  if (pace > 0) t.step(dt * pace);
  moveBits(dt);
  moveFlying(dt);
};
// The colors of the plain background lie over everything that sleeps, and draw back from where it was touched.
let mute = '20,30,30';
const tone = () => {
  const e = document.createElement('i');
  e.style.background = 'var(--b)';
  cv.parentNode!.append(e);
  const c = getComputedStyle(e).backgroundColor,
    n = c.match(/[\d.]+/g)!.map(Number);
  e.remove();
  mute = n
    .slice(0, 3)
    .map((v) => Math.round(c.startsWith('color(') ? v * 255 : v))
    .join(',');
};
const wash = () => {
  if (wk >= 1.3) return;
  const t = toy,
    k = wk / 1.3,
    much = (t.pale ?? 0.7) * (t.flicker && !calm ? 1 - 0.75 * t.flicker() : 1);
  x.save();
  x.globalCompositeOperation = 'source-atop';
  if (calm || wk === 0) x.fillStyle = `rgba(${mute},${calm ? much * (1 - k) : much})`;
  else {
    const far = Math.hypot(Math.abs(origin[0]) + w, full / u) + 170,
      r = far * ease(k),
      g = x.createRadialGradient(
        ...(origin as [number, number]),
        Math.max(0, r - 170),
        ...(origin as [number, number]),
        r + 1,
      );
    g.addColorStop(0, `rgba(${mute},0)`);
    g.addColorStop(1, `rgba(${mute},${much})`);
    x.fillStyle = g;
  }
  x.fillRect(-w - 9, -full / u - 9, 2 * w + 18, (2 * full) / u + 18);
  x.restore();
};
const paint = (al: number) => {
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, cv.width, cv.height);
  x.setTransform(dpr * u, 0, 0, dpr * u, (W / 2) * dpr, floor() * dpr);
  toy.draw(wk < LEN ? 1 : al);
  if (sp < 1 && wk < 0.6) toy.doing?.(1 - sk(0, 0.6));
  wash();
  if (wk < 0.6) toy.ember?.(1 - sk(0, 0.6));
  drawFlying();
};
let last = 0,
  left = 0,
  shown = 0,
  done = false,
  run = 0;
// Asleep, with nothing going on. Then most landscapes are a picture that never changes, and painting it over and over
// would only cost battery. In some of them something always sways a little: `sways` says so.
const still = () => wk === 0 && !awake && sp === 1 && !bits.length && !flying.length;
const same = () => still() && !toy.sways?.();
const frame = (t: number) => {
  if (!cv) return;
  if (!cv.isConnected || hooks.over()) return hooks.clear();
  run = requestAnimationFrame(frame);
  // In front of another screen, such as a normal game, it just stays as it is.
  if (!hooks.there()) {
    if (awake) {
      doze();
      wk = 0;
      paint(1);
    }
    done = false;
    last = t;
    return;
  }
  // What sways in its sleep does so slowly, and twenty pictures a second are enough for it.
  if (still() && t - shown < 48) return;
  left += Math.min(0.1, Math.max(0, (t - last) / 1000));
  last = t;
  while (left >= STEP) {
    left -= STEP;
    tick(STEP);
  }
  shown = t;
  if (same()) {
    if (done) return;
    done = true;
  } else done = false;
  paint(left / STEP);
};

// ---- Fingers, mouse and keys
let sky = false;
const down = (e: PointerEvent) => {
  if (e.button) return;
  wake();
  idle = 0;
  if (wk < LEN - 0.25 || hand.on) return;
  const [a, b] = spot(e);
  sky = b < -h * 0.66 && toy.near(a, b) === 'default';
  toy.down(e, a, b);
};
const moved = (e: PointerEvent) => {
  idle = 0;
  if (hand.on && e.pointerId === hand.id) {
    const d = follow(e),
      v = speed(e.timeStamp);
    // An arm that is stretched and still fast lets go by itself.
    if (d > ARM && !toy.pull && Math.hypot(...v) > 420) {
      hand.on = false;
      toy.thrown(...v);
    }
  } else if (e.pointerType === 'mouse') cursor(toy.near(...spot(e)));
};
const up = (e: PointerEvent) => {
  // A tap on the empty sky, where the page was, brings it back.
  if (sky && !hand.on) {
    sky = false;
    doze();
    return;
  }
  if (!hand.on || e.pointerId !== hand.id) return;
  hand.on = false;
  toy.thrown(...speed(e.timeStamp));
};
const hover = (e: PointerEvent) => {
  if (sp === 1 && sn > 5 && toy.host(...spot(e))) stirAt = 0;
};
const held = new Set<string>(),
  WAYS: Record<string, number> = { arrowleft: -1, a: -1, arrowright: 1, d: 1 };
const steer = () => toy.steer?.(Math.sign([...held].reduce((s, k) => s + WAYS[k], 0)));
const letKeys = () => {
  held.clear();
  steer();
};
const key = (e: KeyboardEvent) => {
  const k = e.key.toLowerCase();
  if (k === 'escape') return doze();
  if (!toy.steer || wk < LEN || e.ctrlKey || e.altKey || e.metaKey) return;
  if (WAYS[k]) {
    e.preventDefault();
    wake();
    held.add(k);
    idle = 0;
    steer();
  } else if (k === 'arrowdown' || k === 's' || k === ' ') {
    e.preventDefault();
    wake();
    idle = 0;
    if (!e.repeat) toy.drop!();
  }
};
const keyUp = (e: KeyboardEvent) => {
  if (held.delete(e.key.toLowerCase())) steer();
};
const lose = () => {
  letGo();
  letKeys();
};
const resized = () => {
  if (
    !cv ||
    (!awake && W === (cv.parentNode as HTMLElement).clientWidth && full === (cv.parentNode as HTMLElement).clientHeight)
  )
    return;
  size();
  done = false;
  toy.resized();
};

// A phone may throw the picture away while the page is out of sight.
document.addEventListener('visibilitychange', () => (done = false));
// Puts a game into a scene, asleep. `n` hits were made before.
function mount(game: Toy, place: Element, n: number, to: Hooks) {
  unmount();
  toy = game;
  hooks = to;
  cv = document.createElement('canvas');
  cv.className = 'toy';
  x = cv.getContext('2d')!;
  cv.addEventListener('contextrestored', () => (done = false));
  place.append(cv);
  awake = false;
  wk = 0;
  idle = 0;
  sn = 99;
  sp = 1;
  nudge = wig = 0;
  stirAt = 5;
  deck = [];
  bits = [];
  flying = [];
  hand.on = false;
  held.clear();
  size();
  toy.reset();
  if (n) toy.resume(Math.min(5, n));
  tone();
  last = performance.now();
  left = shown = 0;
  done = false;
  paint(1);
  run = requestAnimationFrame(frame);
}
function unmount() {
  if (!cv) return;
  if (awake) doze();
  cancelAnimationFrame(run);
  cv.remove();
  cv = null as unknown as HTMLCanvasElement;
}
const playing = () => !!cv && awake;
const touches = (e: PointerEvent) => !!cv && toy.host(...spot(e));
const begin = (e: PointerEvent) => {
  wake();
  rouse(...spot(e));
};
export {
  TAU,
  STEP,
  LEN,
  HEART,
  paths,
  calm,
  u,
  w,
  h,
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
  wig,
  origin,
  rnd,
  clamp,
  mix,
  ease,
  note,
  noise,
  audible,
  ac,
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
  speed,
  grab,
  cursor,
  stir,
  who,
  ev,
  wg,
  k01,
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
  snore,
  lead,
  holdable,
  whee,
  win,
  starry,
  ARM,
  mount,
  unmount,
  playing,
  touches,
  begin,
  doze,
  down,
  moved,
  up,
  hover,
  key,
  keyUp,
  same,
  paint,
  lose,
  resized,
  rouse,
  tick,
  wake,
};
