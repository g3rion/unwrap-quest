// A sky whose stars join into pictures. Which picture, where, how it is turned and which stars make it is new every time.
import { stage, burst, spark, prize, ring, layer, near, deal } from './stage.ts';
import { TAU, rnd, mix, one, clamp, disc, alpha, blend } from './paint.ts';
import type { Ctx, Point } from './paint.ts';
import { halo } from './light.ts';
import { picturesOf, linesOf } from './shapes.ts';
import type { Layer } from './stage.ts';
// What the pointer is over
type Hit = { sun?: boolean; earth?: Earth; guest?: Guest; planet?: Planet; pic?: Pic };
type Pic = {
  t: number;
  stay: number;
  pace: number;
  links: Link[];
  stars: Star[];
  x: number;
  y: number;
  r: number;
  over?: boolean;
};
// Where there is room for a picture
type Spot = { x: number; y: number; r: number };
type Link = [Star, Star];
type Star = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  p: number;
  v: number;
  c: string;
  hold: number;
  to: Point | null;
  of: Pic | Chain | null;
  ease: number;
  wait?: number;
};
type Chain = {
  from: Point;
  pic?: Pic;
  stars: Star[];
  links: Link[];
  last?: Point;
};
type Planet = {
  x: number;
  y: number;
  r: number;
  c: string;
  tilt: number;
  spin: number;
  push: number;
  hot: number;
  to?: string;
};
type Guest = {
  kind: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hot: number;
  p: number;
  gone?: boolean;
};
type Earth = {
  spin: number;
  push: number;
  flare: number;
  land: { a: number; d: number; w: number; h: number; t: number }[];
  lights: { k: number; u: number; v: number; p: number }[];
  clouds: { a: number; d: number; w: number }[];
};
const TINTS = ['#ffffff', '#ffffff', '#ffffff', '#f2c14e', '#9fd6ff', '#ffc9b0', '#cdbcff'],
  GOLD = '#ffe2a0';
let all: Star[],
  pics: Pic[],
  wait: number,
  chain: Chain | null,
  dust: Layer,
  planet: Planet,
  guest: Guest | null,
  later: [number, () => unknown][],
  earth: Earth;

const fresh = () => {
  const deep = Math.random();
  return {
    x: rnd(0, stage.W),
    y: rnd(0, stage.H),
    vx: rnd(-6, 6) * (0.4 + deep),
    vy: rnd(-4, 4) * (0.4 + deep),
    r: 0.6 + deep * deep * 1.9,
    p: rnd(0, TAU),
    v: rnd(0.6, 2.4),
    c: one(TINTS),
    hold: 0, // 1 while the star belongs to a picture. It fades back to 0, and nothing jumps.
    to: null,
    of: null, // the picture it belongs to, or did last
    ease: 0,
  };
};
// The free places around the tiles
function zones() {
  const { W, H, blocks, phone } = stage,
    b = blocks[0];
  if (phone || !b) {
    const doors = document.querySelector('#app .doors')?.getBoundingClientRect(),
      top = doors ? doors.bottom : H * 0.6;
    return [{ l: 0, r: W, t: Math.min(top, H * 0.66), b: H * 0.92 }];
  }
  return [
    { l: 0, r: b.l, t: H * 0.06, b: H * 0.84 },
    { l: b.r, r: W, t: H * 0.06, b: H * 0.84 },
    // Under the tiles the middle stays free, because there is text.
    { l: b.l, r: W / 2 - 80, t: b.b, b: H * 0.88 },
    { l: W / 2 + 80, r: b.r, t: b.b, b: H * 0.88 },
  ].filter((z) => z.r - z.l > 130 && z.b - z.t > 130);
}
// Where the Earth is, and the sun or the moon behind it
function globe() {
  const { W, H, view, phone, time } = stage,
    R = Math.max(W * 1.15, H * 0.9),
    x = W / 2 - view.x * 12,
    y = H * (phone ? 0.91 : 0.87) + R - view.y * 6,
    r = phone ? 20 : 34,
    a = -TAU / 4 + (phone ? 0.13 : 0.3) * ({ dawn: -1, day: 0.86, dusk: 1, night: -0.92 }[time] || 0),
    up = { dawn: 0.5, dusk: 0.5, day: 2.6, night: 2.8 }[time];
  return { x, y, R, r, sun: [x + Math.cos(a) * (R + r * up), y + Math.sin(a) * (R + r * up)] as Point };
}
const taken = (x: number, y: number, r: number) => pics.some((p) => !p.over && Math.hypot(p.x - x, p.y - y) < p.r + r);
function place() {
  for (let i = 0; i < 24; i++) {
    const z = one(zones());
    if (!z) return;
    const most = Math.min((z.r - z.l) / 2 - 12, (z.b - z.t) / 2 - 8, stage.H * 0.2, 190),
      r = most * rnd(0.72, 1);
    const x = rnd(z.l + r + 8, z.r - r - 8),
      y = rnd(z.t + r + 6, z.b - r - 6);
    if (!taken(x, y, r)) return { x, y, r };
  }
}
const closest = (x: number, y: number, free: Star[]) => {
  let best = -1,
    far = 1e9;
  free.forEach((s, i) => {
    const d = (s.x - x) ** 2 + (s.y - y) ** 2;
    if (d < far) [best, far] = [i, d];
  });
  return best < 0 ? null : free.splice(best, 1)[0];
};
const free = () => all.filter((s) => !s.to && s.hold < 0.02);
const hold = (s: Star, x: number, y: number) => {
  s.to = [x, y];
  s.ease = 0;
};
// A known picture: turned, mirrored, stretched and a little uneven, made by the stars that happen to be around
function known({ x, y, r }: Spot) {
  const season = stage.season,
    name = deal('stars:' + season, Object.keys(picturesOf(season))),
    turn = rnd(-0.5, 0.5),
    flip = Math.random() < 0.5 ? -1 : 1,
    wide = rnd(0.86, 1.08),
    stars = free(),
    seen = new Map<string, Star>(),
    links: Link[] = [];
  for (const row of linesOf(season, name)) {
    let before: Star | undefined;
    for (const [a, b] of row) {
      const k = a + ',' + b;
      if (!seen.has(k)) {
        const u = (a * wide * flip + rnd(-0.025, 0.025)) * r,
          v = (b + rnd(-0.025, 0.025)) * r,
          px = x + (u * Math.cos(turn) - v * Math.sin(turn)) * 0.92,
          py = y + (u * Math.sin(turn) + v * Math.cos(turn)) * 0.92,
          s = closest(px, py, stars);
        if (!s) {
          for (const used of seen.values()) used.to = null;
          return;
        }
        hold(s, px, py);
        seen.set(k, s);
      }
      if (before) links.push([before, seen.get(k)!]);
      before = seen.get(k);
    }
  }
  return links;
}
// One that nobody has seen before: the stars stay where they are, and the shortest paths join them.
function invented({ x, y, r }: Spot) {
  const stars = free()
    .filter((s) => Math.hypot(s.x - x, s.y - y) < r)
    .sort((a, b) => b.r - a.r)
    .slice(0, Math.floor(rnd(6, 12)));
  if (stars.length < 5) return;
  const links: Link[] = [],
    joined = [stars[0]],
    rest = stars.slice(1);
  while (rest.length) {
    let best: Link,
      far = 1e9;
    for (const a of joined)
      for (const b of rest) {
        const d = Math.hypot(a.x - b.x, a.y - b.y) * rnd(0.85, 1.15);
        if (d < far) [best, far] = [[a, b], d];
      }
    links.push(best!);
    joined.push(best![1]);
    rest.splice(rest.indexOf(best![1]), 1);
  }
  if (Math.random() < 0.6) {
    const [a, b] = [one(stars), one(stars)];
    if (a !== b && !links.some((l) => l.includes(a) && l.includes(b))) links.push([a, b]);
  }
  stars.forEach((s) => hold(s, s.x, s.y));
  return links;
}
function picture(at: Spot, own?: typeof known) {
  const make = own || (Math.random() < 0.24 ? invented : known),
    links = make(at) || (make === invented && known(at));
  if (!links || !links.length) return;
  pics.push(finish(links, at));
  const open = pics.filter((p) => !p.over);
  if (open.length > 7) letGo(open[0]);
}
// Every line is drawn by itself, one after another.
const finish = (links: Link[], at: Spot) => {
  const p: Pic = {
    ...at,
    t: 0,
    stay: rnd(6.5, 11),
    pace: rnd(0.9, 1.8) / links.length,
    links,
    stars: [...new Set(links.flat())],
  };
  p.stars.forEach((s) => (s.of = p));
  return p;
};
function letGo(p: Pic, force = 0) {
  p.over = true;
  for (const s of p.stars) {
    if (s.of !== p) continue;
    const a = force ? Math.atan2(s.y - p.y, s.x - p.x) : rnd(0, TAU),
      v = force ? rnd(0.5, 1) * force : rnd(5, 13);
    s.vx = Math.cos(a) * v;
    s.vy = Math.sin(a) * v;
    // They let go one by one.
    s.wait = force ? 0 : rnd(0, 1.5);
    s.to = null;
  }
}
const GUESTS: Record<string, { draw(x: Ctx, g: Guest): void; press(g: Guest): void }> = {
  ufo: {
    draw(x, g) {
      if (g.hot > 0.05) {
        const q = x.createLinearGradient(0, 0, 0, 130);
        q.addColorStop(0, `rgba(140,255,200,${0.45 * g.hot})`);
        q.addColorStop(1, 'rgba(140,255,200,0)');
        x.fillStyle = q;
        x.beginPath();
        x.moveTo(-10, 4);
        x.lineTo(-46, 130);
        x.lineTo(46, 130);
        x.lineTo(10, 4);
        x.fill();
      }
      x.fillStyle = '#a9e9ff';
      x.beginPath();
      x.arc(0, -4, 13, Math.PI, 0);
      x.fill();
      x.fillStyle = '#5fae5a';
      disc(x, 0, -8, 5);
      x.fillStyle = '#8d98b8';
      x.beginPath();
      x.ellipse(0, 0, 32, 9, 0, 0, TAU);
      x.fill();
      for (let i = -2; i < 3; i++) {
        x.fillStyle = Math.floor(stage.now * 6 + i + 9) % 3 ? '#f2c14e' : '#ff7f9c';
        disc(x, i * 11, 1.5, 2.3);
      }
    },
    press(g) {
      g.vx *= 5;
      g.vy = -260;
      ring(g.x, g.y, '#8cffc8', 90);
    },
  },
  rocket: {
    draw(x, g) {
      x.rotate(Math.atan2(g.vy, g.vx) + TAU / 4);
      x.fillStyle = '#f0736a';
      x.beginPath();
      x.moveTo(-14, 18);
      x.lineTo(0, -4);
      x.lineTo(14, 18);
      x.fill();
      x.fillStyle = '#eef1fb';
      x.beginPath();
      x.moveTo(0, -26);
      x.quadraticCurveTo(12, -8, 7, 16);
      x.lineTo(-7, 16);
      x.quadraticCurveTo(-12, -8, 0, -26);
      x.fill();
      x.fillStyle = '#58a9c9';
      disc(x, 0, -6, 4);
      const f = 12 + Math.sin(stage.now * 40) * 5 + g.hot * 12;
      x.fillStyle = '#f2c14e';
      x.beginPath();
      x.moveTo(-6, 17);
      x.lineTo(0, 17 + f);
      x.lineTo(6, 17);
      x.fill();
      if (Math.random() < 0.4) spark(g.x - g.vx * 0.2, g.y - g.vy * 0.2, '#ffb45a');
    },
    press(g) {
      g.vx *= 4;
      g.vy = -Math.abs(g.vx) * 0.9;
      burst(g.x, g.y, 24, ['#f2c14e', '#ffb45a', '#fff']);
    },
  },
  comet: {
    draw(x, g) {
      const a = Math.atan2(g.vy, g.vx);
      x.rotate(a);
      const q = x.createLinearGradient(0, 0, -150, 0);
      q.addColorStop(0, 'rgba(170,220,255,.8)');
      q.addColorStop(1, 'rgba(170,220,255,0)');
      x.fillStyle = q;
      x.beginPath();
      x.moveTo(4, -5);
      x.lineTo(-150, -1);
      x.lineTo(4, 5);
      x.fill();
      x.fillStyle = '#f3fbff';
      disc(x, 0, 0, 6 + g.hot * 2);
    },
    press(g) {
      g.gone = true;
      ring(g.x, g.y, '#aadcff', 130);
      burst(g.x, g.y, 60, ['#aadcff', '#ffffff', '#f2c14e'], 1.3);
      prize(g.x, g.y, 'star', 22);
    },
  },
  sleigh: {
    draw(x, g) {
      x.scale(Math.sign(g.vx), 1);
      const run = stage.now * 9;
      x.strokeStyle = '#d8b45a';
      x.lineWidth = 1.5;
      x.beginPath();
      x.moveTo(8, -4);
      x.quadraticCurveTo(50, 8, 118, -6);
      x.stroke();
      for (let i = 0; i < 3; i++) {
        x.save();
        x.translate(48 + i * 32, Math.sin(run * 0.4 + i) * 3);
        x.fillStyle = x.strokeStyle = '#a97a52';
        x.lineWidth = 2.4;
        x.beginPath();
        x.ellipse(0, 0, 11, 5.5, 0, 0, TAU);
        x.fill();
        x.beginPath();
        for (const [a, b] of [
          [-7, 0],
          [7, 2],
        ]) {
          x.moveTo(a, 2);
          x.lineTo(a + Math.sin(run + i + b) * 6, 13);
        }
        x.moveTo(8, -2);
        x.lineTo(14, -10);
        x.moveTo(13, -12);
        x.lineTo(9, -20);
        x.moveTo(14, -12);
        x.lineTo(19, -19);
        x.stroke();
        disc(x, 16, -10, 4);
        x.fillStyle = i === 2 ? '#ff5548' : '#3a2618';
        disc(x, 20, -9, i === 2 ? 2.6 : 1.6);
        x.restore();
      }
      x.fillStyle = '#c8443f';
      x.beginPath();
      x.moveTo(-26, -14);
      x.quadraticCurveTo(-22, 10, 0, 9);
      x.quadraticCurveTo(18, 9, 18, -7);
      x.quadraticCurveTo(6, 0, -8, -6);
      x.fill();
      x.strokeStyle = '#f2c14e';
      x.lineWidth = 2;
      x.beginPath();
      x.moveTo(-26, 15);
      x.lineTo(16, 15);
      x.quadraticCurveTo(26, 14, 24, 5);
      x.stroke();
      x.fillStyle = '#7fae5a';
      disc(x, -15, -13, 10);
      x.fillStyle = '#d9534a';
      disc(x, 3, -10, 8);
      x.fillStyle = '#ffffff';
      disc(x, 5, -18, 5);
      x.fillStyle = '#d9534a';
      x.beginPath();
      x.moveTo(-1, -20);
      x.lineTo(9, -21);
      x.lineTo(-3, -30);
      x.fill();
    },
    press(g) {
      for (let i = 0; i < 5; i++) later.push([i * 0.16, () => prize(g.x, g.y + 10, undefined, 13)]);
      g.vx *= 1.7;
    },
  },
  witch: {
    draw(x, g) {
      x.scale(Math.sign(g.vx) * 1.1, 1.1);
      x.strokeStyle = '#a97a52';
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(-30, 8);
      x.lineTo(34, 0);
      x.stroke();
      x.fillStyle = '#d9a24a';
      x.beginPath();
      x.moveTo(-26, 7);
      x.lineTo(-48, 0);
      x.lineTo(-46, 18);
      x.fill();
      x.fillStyle = '#6a45a8';
      x.beginPath();
      x.moveTo(-14, 7);
      x.quadraticCurveTo(-12, -16, 2, -18);
      x.lineTo(12, 3);
      x.fill();
      x.fillStyle = '#8fbf6a';
      disc(x, 5, -21, 6);
      x.fillStyle = '#3a2358';
      x.beginPath();
      x.ellipse(4, -25, 13, 3, -0.15, 0, TAU);
      x.fill();
      x.beginPath();
      x.moveTo(-4, -26);
      x.lineTo(-6, -44);
      x.lineTo(11, -27);
      x.fill();
    },
    press(g) {
      g.vy = -120;
      g.vx *= 2.2;
      burst(g.x, g.y, 30, ['#8b5fd0', '#f08a2c', '#5fae5a']);
      ring(g.x, g.y, '#8b5fd0', 90);
    },
  },
};
function invite() {
  const kinds = [
      'ufo',
      'rocket',
      'comet',
      ...((
        { christmas: ['sleigh', 'sleigh', 'sleigh'], halloween: ['witch', 'witch', 'witch'] } as Record<
          string,
          string[]
        >
      )[stage.season] || []),
    ],
    kind = one(kinds),
    way = Math.random() < 0.5 ? 1 : -1,
    v = kind === 'comet' ? 150 : 74;
  guest = {
    kind,
    x: way > 0 ? -150 : stage.W + 150,
    y: rnd(0.08, 0.5) * stage.H,
    vx: v * way * rnd(0.85, 1.2),
    vy: kind === 'comet' ? rnd(20, 45) : rnd(-7, 7),
    hot: 0,
    p: rnd(0, TAU),
  };
}
export const stars = {
  ...({} as { guest: number }), // what it remembers between two pictures
  trail: true,
  start() {
    const { W, H, phone, look } = stage;
    all = Array.from({ length: Math.round(clamp((W * H) / (phone ? 1900 : 3000), 150, 620)) }, fresh);
    pics = [];
    later = [];
    chain = guest = null;
    wait = 0.5;
    this.guest = rnd(5, 11);
    planet = {
      x: phone ? rnd(0.1, 0.55) : one([rnd(0.05, 0.13), rnd(0.87, 0.95)]),
      y: phone ? 0.05 : one([rnd(0.1, 0.2), rnd(0.6, 0.7)]),
      r: phone ? 17 : rnd(26, 44),
      c: one(look.gifts),
      tilt: rnd(-0.5, 0.5),
      spin: 0,
      push: 0,
      hot: 0,
    };
    planet.to = planet.c;
    earth = {
      spin: rnd(0, TAU),
      push: 0,
      flare: 0,
      land: Array.from({ length: 26 }, (_, i) => ({
        a: (i / 26) * TAU + rnd(-0.08, 0.08),
        d: rnd(0.02, 0.2),
        w: rnd(0.03, 0.085),
        h: rnd(0.012, 0.034),
        t: rnd(-0.4, 0.4),
      })),
      lights: Array.from({ length: 780 }, (_, i) => ({ k: i % 26, u: rnd(-1, 1), v: rnd(-1, 1), p: rnd(0, 9) })),
      clouds: Array.from({ length: 18 }, () => ({ a: rnd(0, TAU), d: rnd(0, 0.17), w: rnd(0.03, 0.1) })),
    };
    this.paint();
  },
  turned() {},
  paint() {
    const { W, H, look } = stage,
      band = rnd(-0.55, 0.55);
    // Far stars that never move, with a milky way across them
    dust = layer(W, H, (x) => {
      const g = x.createLinearGradient(0, 0, W * 0.4, H);
      g.addColorStop(0, '#080b16');
      g.addColorStop(0.55, blend('#141a38', `rgb(${look.glow[0]})`, 0.07));
      g.addColorStop(1, blend('#1d1a3c', `rgb(${look.glow[1]})`, 0.14));
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      x.save();
      x.translate(W / 2, H / 2);
      x.rotate(band);
      x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) {
        const px = rnd(-0.75, 0.75) * W,
          py = rnd(-1, 1) * rnd(0, 0.14) * H,
          r = rnd(0.08, 0.24) * W,
          q = x.createRadialGradient(px, py, 0, px, py, r);
        q.addColorStop(0, `rgba(${one(look.glow)},${rnd(0.03, 0.09)})`);
        q.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = q;
        x.fillRect(px - r, py - r, r * 2, r * 2);
      }
      for (let i = 0; i < (W * H) / 850; i++) {
        const wide = (Math.random() + Math.random() + Math.random() - 1.5) * (i % 3 ? 0.3 : 1.4);
        x.fillStyle = alpha(one(TINTS), rnd(0.12, 0.55));
        const r = rnd(0.5, 1.3);
        x.fillRect(rnd(-0.8, 0.8) * W, wide * H, r, r);
      }
      x.restore();
    });
  },
  hit(): Hit | null | undefined {
    const p = planet,
      e = globe();
    if (near(...e.sun, e.r * 1.2)) return { sun: true };
    if (Math.hypot(stage.mouse.x - e.x, stage.mouse.y - e.y) < e.R) return { earth };
    if (guest && near(guest.x, guest.y, 46)) return { guest };
    if (near(p.x * stage.W, p.y * stage.H, p.r * 1.7)) return { planet };
    const pic = pics.find((q) => !q.over && q.t > 1 && near(q.x, q.y, q.r * 0.8));
    return pic && { pic };
  },
  press() {
    const hit = this.hit(),
      { mouse, look } = stage;
    if (hit?.guest) return GUESTS[guest!.kind].press(guest!);
    if (hit?.planet) {
      planet.push += 9;
      planet.to = one(look.gifts.filter((c) => c !== planet.to));
      burst(planet.x * stage.W, planet.y * stage.H, 22, [planet.c, planet.to, '#fff'], 0.8);
      return;
    }
    if (hit?.sun) {
      ring(...globe().sun, '#ffe9b0', 160);
      return stage.turn();
    }
    if (hit?.earth) {
      // Everybody down there turns the light on for a moment.
      earth.push = 1;
      earth.flare = 1;
      ring(mouse.x, mouse.y, '#9fd6ff', 90);
      return;
    }
    chain = { from: [mouse.x, mouse.y], pic: hit?.pic, stars: [], links: [] };
  },
  // Dragging joins the stars on the way into a picture of one's own.
  thread() {
    const { mouse } = stage,
      last = chain!.last || chain!.from;
    if (Math.hypot(mouse.x - last[0], mouse.y - last[1]) < (chain!.last ? 58 : 22)) return;
    if (!chain!.last && !chain!.stars.length) this.tie(...chain!.from);
    this.tie(mouse.x, mouse.y);
    chain!.last = [mouse.x, mouse.y];
  },
  tie(px: number, py: number) {
    const back = chain!.stars.length > 2 && chain!.stars.find((s) => Math.hypot(s.to![0] - px, s.to![1] - py) < 30),
      s = back || closest(px, py, free());
    if (!s) return;
    const before = chain!.stars.at(-1);
    if (s === before) return;
    if (!back) {
      hold(s, px, py);
      s.of = chain;
    }
    if (before) chain!.links.push([before, s]);
    chain!.stars.push(s);
  },
  release() {
    if (!chain) return;
    const { mouse } = stage,
      c = chain;
    chain = null;
    if (c.links.length) {
      const xs = c.stars.map((s) => s.to![0]),
        ys = c.stars.map((s) => s.to![1]),
        x = (Math.min(...xs) + Math.max(...xs)) / 2,
        y = (Math.min(...ys) + Math.max(...ys)) / 2;
      const p = finish(c.links, {
        x,
        y,
        r: Math.max(30, ...c.stars.map((s) => Math.hypot(s.to![0] - x, s.to![1] - y))),
      });
      p.t = 90;
      p.stay = 98;
      pics.push(p);
    } else if (c.pic && !c.pic.over) {
      ring(c.pic.x, c.pic.y, GOLD, c.pic.r * 1.3);
      burst(c.pic.x, c.pic.y, 34, ['#fff', '#f2c14e', '#9fd6ff'], 0.9);
      letGo(c.pic, 150);
    } else {
      const r = stage.phone ? rnd(60, 86) : clamp(stage.H * rnd(0.12, 0.2), 80, 190);
      for (const p of pics) if (!p.over && Math.hypot(p.x - mouse.x, p.y - mouse.y) < p.r + r * 0.6) letGo(p);
      picture({
        x: clamp(mouse.x, r + 10, stage.W - r - 10),
        y: clamp(mouse.y, r + 10, stage.H - r - 10),
        r,
      });
      burst(mouse.x, mouse.y, 14, ['#fff', '#f2c14e'], 0.5);
    }
  },
  draw(dt: number) {
    const { x, W, H, now, view, mouse, phone } = stage;
    x.drawImage(dust.c, 0, 0, W, H);
    later = later.filter((l) => (l[0] -= dt) > 0 || l[1]());
    if ((wait -= dt) < 0) {
      wait = rnd(1.8, 4.6);
      if (pics.filter((p) => !p.over).length < (phone ? 1 : W > 1500 ? 4 : 3)) {
        const at = place();
        if (at) picture(at);
      }
    }
    if (chain && mouse.down) this.thread();
    for (const s of all) {
      if (s.wait! > 0) s.wait! -= dt;
      else if (!s.to) s.hold = Math.max(0, s.hold - dt * 0.62);
      if (s.to) {
        s.hold = Math.min(1, s.hold + dt * 1.1);
        s.ease = Math.min(1, s.ease + dt * 0.9);
        const k = 1 - Math.exp(-dt * 5.5 * s.ease);
        s.x = mix(s.x, s.to[0] + Math.sin(now * 1.1 + s.p) * 1.6, k);
        s.y = mix(s.y, s.to[1] + Math.cos(now * 0.9 + s.p) * 1.6, k);
        continue;
      }
      // A star that was let go starts slowly, and a push wears off.
      const go = 1 - s.hold * s.hold * (Math.hypot(s.vx, s.vy) > 30 ? 0.2 : 1);
      s.x += s.vx * go * dt;
      s.y += s.vy * go * dt;
      if (Math.hypot(s.vx, s.vy) > 9) {
        s.vx *= 1 - dt * 0.9;
        s.vy *= 1 - dt * 0.9;
      }
      if (s.x < -10) s.x = W + 9;
      if (s.x > W + 10) s.x = -9;
      if (s.y < -10) s.y = H + 9;
      if (s.y > H + 10) s.y = -9;
    }
    x.lineCap = 'round';
    if (!chain) this.threads();
    pics = pics.filter((p) => {
      p.t += dt;
      if (!p.over && p.t > p.stay) letGo(p);
      this.lines(p, p.links, (i) => clamp((p.t - 0.7 - i * p.pace) / Math.max(0.16, p.pace * 1.6), 0, 1));
      return !p.over || p.stars.some((s) => s.of === p && s.hold > 0.02);
    });
    if (chain) this.lines(chain, chain.links, () => 1);
    for (const s of all) {
      const px = s.x - view.x * s.r * 2.5 * (1 - s.hold),
        py = s.y - view.y * s.r * 2 * (1 - s.hold);
      const shine = 0.4 + 0.55 * Math.abs(Math.sin(now * s.v * 0.7 + s.p));
      if (s.hold < 1) {
        x.globalAlpha = shine * (1 - s.hold);
        x.fillStyle = s.c;
        disc(x, px, py, mix(s.r, 3.1, s.hold));
      }
      if (s.hold > 0) {
        x.fillStyle = GOLD;
        x.globalAlpha = s.hold * 0.16;
        disc(x, px, py, 9);
        x.globalAlpha = s.hold;
        disc(x, px, py, mix(s.r, 3.1, s.hold) * (0.92 + 0.16 * shine));
      }
    }
    x.globalAlpha = 1;
    // The planets are closer than any star.
    this.planet(dt);
    this.earth(dt);
    this.visit(dt);
  },
  lines(p: Pic | Chain, links: Link[], shown: (i: number) => number) {
    const { x } = stage;
    links.forEach(([a, b], i) => {
      // A star that already works for another picture has no line here.
      if (a.of !== p || b.of !== p) return;
      const s = shown(i),
        on = Math.min(a.hold, b.hold);
      if (!s || on < 0.01) return;
      const ex = mix(a.x, b.x, s),
        ey = mix(a.y, b.y, s);
      for (const [w, o] of [
        [7, 0.13],
        [1.8, 0.85],
      ]) {
        x.strokeStyle = `rgba(255,217,130,${o * on * on})`;
        x.lineWidth = w;
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(ex, ey);
        x.stroke();
      }
    });
  },
  // Thin threads between the stars around the pointer
  threads() {
    const { x, mouse } = stage,
      R = 170,
      around = all.filter((s) => s.hold < 0.05 && near(s.x, s.y, R));
    x.lineWidth = 1;
    around.forEach((a, i) => {
      const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      x.strokeStyle = `rgba(242,206,120,${0.42 * (1 - d / R)})`;
      x.beginPath();
      x.moveTo(mouse.x, mouse.y);
      x.lineTo(a.x, a.y);
      x.stroke();
      for (const b of around.slice(i + 1)) {
        const e = Math.hypot(a.x - b.x, a.y - b.y);
        if (e > 84) continue;
        x.strokeStyle = `rgba(190,205,255,${0.42 * (1 - e / 84) * (1 - d / R)})`;
        x.beginPath();
        x.moveTo(a.x, a.y);
        x.lineTo(b.x, b.y);
        x.stroke();
      }
    });
  },
  planet(dt: number) {
    const { x, W, H, view } = stage,
      p = planet;
    p.push *= 1 - Math.min(1, dt * 1.4);
    p.spin += (0.25 + p.push) * dt;
    p.hot = mix(p.hot, near(p.x * W, p.y * H, p.r * 1.7) ? 1 : 0, dt * 8);
    p.c = blend(p.c, p.to!, Math.min(1, dt * 3));
    x.save();
    x.translate(p.x * W - view.x * 9, p.y * H - view.y * 7);
    x.rotate(p.tilt);
    x.scale(1 + p.hot * 0.1, 1 + p.hot * 0.1);
    const half = (from: number) => {
      x.strokeStyle = alpha(blend(p.c, '#ffffff', 0.55), 0.8);
      x.lineWidth = p.r * 0.17;
      x.beginPath();
      x.ellipse(0, 0, p.r * 1.72, p.r * 0.42, 0, from, from + Math.PI);
      x.stroke();
    };
    half(Math.PI);
    x.save();
    x.beginPath();
    x.arc(0, 0, p.r, 0, TAU);
    x.fillStyle = p.c;
    x.fill();
    x.clip();
    for (let i = 0; i < 5; i++) {
      const u = ((p.spin * 0.3 + i / 5) % 1) * 4 - 2;
      x.fillStyle = blend(p.c, i % 2 ? '#ffffff' : '#1a1030', 0.22);
      x.beginPath();
      x.ellipse(u * p.r, (((i * 2) % 5) / 2.5 - 0.8) * p.r, p.r * 0.5, p.r * 0.13, 0, 0, TAU);
      x.fill();
    }
    x.fillStyle = '#05071080';
    x.beginPath();
    x.arc(0, 0, p.r * 1.02, -TAU / 4, TAU / 4);
    x.ellipse(0, 0, p.r * 0.35, p.r * 1.02, 0, TAU / 4, -TAU / 4, true);
    x.fill();
    x.restore();
    half(0);
    x.restore();
  },
  // The Earth below, in the colours of the season and with the hour of this computer
  earth(dt: number) {
    const { x, W, now, look, time, season } = stage,
      { x: cx, y: cy, R, sun, r } = globe(),
      day = { night: 0, dawn: 0.5, day: 1, dusk: 0.42 }[time],
      warm = time === 'dawn' || time === 'dusk',
      air = blend('#3f6fd8', warm ? '#ff9a5a' : '#8fd0ff', warm ? 0.55 : day),
      at = (a: number, d: number) => [cx + Math.cos(a) * R * (1 - d), cy + Math.sin(a) * R * (1 - d)],
      seen = (a: number) => Math.sin(a) < -0.6;
    earth.push = Math.max(0, earth.push - dt * 0.4);
    earth.flare = Math.max(0, earth.flare - dt * 0.35);
    earth.spin += dt * (0.012 + earth.push * 0.16);
    if (time !== 'night') {
      halo(...sun, r * 5, warm ? '255,170,90' : '255,240,200', 0.55);
      x.fillStyle = warm ? '#ffd9a0' : '#fffbe6';
      disc(x, ...sun, r * (1 + 0.04 * Math.sin(now * 2)));
    } else {
      halo(...sun, r * 3, '200,215,255', 0.25);
      x.fillStyle = '#dfe6fa';
      disc(x, ...sun, r * 0.8);
      x.fillStyle = '#b9c4e4';
      disc(x, sun[0] - r * 0.25, sun[1] - r * 0.1, r * 0.17);
      disc(x, sun[0] + r * 0.2, sun[1] + r * 0.25, r * 0.12);
    }
    let g = x.createRadialGradient(cx, cy, R * 0.985, cx, cy, R * 1.05);
    g.addColorStop(0, alpha(air, 0.75));
    g.addColorStop(1, alpha(air, 0));
    x.fillStyle = g;
    disc(x, cx, cy, R * 1.05);
    x.save();
    x.beginPath();
    x.arc(cx, cy, R, 0, TAU);
    x.clip();
    x.fillStyle = blend('#0b1730', '#2f79bd', 0.12 + day * 0.88);
    x.fillRect(0, cy - R - 2, W, R);
    const ground = blend('#111c30', look.hill, 0.16 + day * 0.84);
    for (const l of earth.land) {
      const a = l.a + earth.spin;
      if (!seen(a % TAU)) continue;
      const [px, py] = at(a, l.d);
      x.fillStyle = ground;
      x.beginPath();
      x.ellipse(px, py, l.w * R, l.h * R, a + TAU / 4 + l.t, 0, TAU);
      x.ellipse(px + l.w * R * 0.5, py + l.h * R * 0.6, l.w * R * 0.6, l.h * R * 0.9, a + TAU / 4 - l.t, 0, TAU);
      x.fill();
    }
    // Towns: gold, and at a feast in its colours
    const lamps = (
        {
          christmas: ['#ff7a6a', '#7fe39a', '#ffe08a'],
          halloween: ['#ff9a3c', '#b98aff'],
          valentine: ['#ff8fae'],
          newyear: look.gifts,
        } as Record<string, string[]>
      )[season] || ['#ffd98a'],
      on = Math.max(1 - day * 1.5, earth.flare * 0.9);
    if (on > 0.02)
      for (const l of earth.lights) {
        const home = earth.land[l.k],
          a = home.a + earth.spin + l.u * home.w * 0.9;
        if (!seen(a % TAU)) continue;
        const [px, py] = at(a, home.d + l.v * home.h * 0.9);
        x.globalAlpha = on * (0.55 + 0.45 * Math.sin(now * 1.6 + l.p)) * (1 - earth.flare * 0.2);
        x.fillStyle = lamps[Math.floor(l.p) % lamps.length];
        disc(x, px, py, 1.3 + earth.flare * 1.4);
      }
    x.globalAlpha = 0.12 + day * 0.5;
    x.fillStyle = blend('#8fa0cc', '#ffffff', day);
    for (const c of earth.clouds) {
      const a = c.a + earth.spin * 1.5;
      if (!seen(a % TAU)) continue;
      const [px, py] = at(a, c.d);
      x.beginPath();
      x.ellipse(px, py, c.w * R, c.w * R * 0.13, a + TAU / 4, 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
    // The side away from the sun stays dark.
    if (warm) {
      g = x.createLinearGradient(time === 'dawn' ? 0 : W, 0, time === 'dawn' ? W : 0, 0);
      g.addColorStop(0, 'rgba(255,170,100,.28)');
      g.addColorStop(0.35, 'rgba(8,12,30,0)');
      g.addColorStop(1, 'rgba(8,12,30,.72)');
      x.fillStyle = g;
      x.fillRect(0, cy - R, W, R);
    }
    x.restore();
    x.strokeStyle = alpha(blend(air, '#ffffff', 0.4), 0.6);
    x.lineWidth = 2;
    x.beginPath();
    x.arc(cx, cy, R, 0, TAU);
    x.stroke();
  },
  visit(dt: number) {
    const { x, W } = stage;
    if (!guest) {
      if ((this.guest -= dt) < 0) invite();
      return;
    }
    const g = guest;
    g.hot = mix(g.hot, near(g.x, g.y, 46) ? 1 : 0, dt * 8);
    g.x += g.vx * dt * (1 - g.hot * 0.4);
    g.y += (g.vy + Math.sin(stage.now * 1.4 + g.p) * 9) * dt;
    x.save();
    x.translate(g.x, g.y);
    x.scale(1 + g.hot * 0.12, 1 + g.hot * 0.12);
    GUESTS[g.kind].draw(x, g);
    x.restore();
    if (g.gone || g.x < -190 || g.x > W + 190 || g.y < -220) {
      guest = null;
      this.guest = rnd(9, 20);
    }
  },
};
