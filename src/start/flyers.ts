// Presents that drift through the air, each season with something else
import { stage, burst, prize, shed, near } from './stage.ts';
import { TAU, rnd, mix, one, gift, CARRIERS } from './paint.ts';
type Flyer = {
  x: number;
  y: number;
  s: number;
  c: string;
  v: number;
  p: number;
  hot: number;
  dx: number; // where it is drawn
  dy: number;
};
let all: Flyer[] = [];
const fresh = (g = {} as Flyer, anywhere?: boolean) => {
  const { W, H, look, phone } = stage,
    up = look.carrier === 'balloons' || look.carrier === 'heart',
    size = rnd(0.8, 1.15) * (phone ? 34 : 48) * (look.carrier === 'basket' ? 0.92 : 1);
  // Beside the text and the tiles, where they can be seen and caught
  const b = stage.blocks[0],
    [l, r] = b ? [b.l - 20, b.r + 20] : [W * 0.24, W * 0.76],
    spot = () => {
      const side = Math.random();
      return side < 0.45 ? rnd(0.02 * W, l) : side < 0.9 ? rnd(r, 0.98 * W) : rnd(l, r);
    },
    // Not on top of another one
    room = (x: number) => Math.min(...all.filter((q) => q !== g).map((q) => Math.abs(q.x - x)));
  return Object.assign(g, {
    x: Array.from({ length: 6 }, spot).sort((a, b) => room(b) - room(a))[0],
    y: anywhere ? rnd(-0.1, 0.75) * H : up ? H + 60 : -40,
    s: size,
    c: one(look.gifts),
    v: rnd(16, 32) * (up ? -1 : 1),
    p: rnd(0, TAU),
    hot: 0,
    dx: -999,
    dy: -999,
  });
};

export const flyers = {
  start(n = stage.season === 'christmas' ? 7 : 4) {
    all = [];
    for (let i = stage.phone ? Math.ceil(n * 0.6) : n; i--;) all.push(fresh({} as Flyer, true));
  },
  hit: () => all.find((g) => near(g.dx, g.dy, g.s * 0.95)),
  press(g: Flyer) {
    const { carrier } = stage.look;
    burst(g.dx, g.dy, 34, [g.c, '#ffffff', '#f2c14e']);
    if (carrier === 'bat') shed('bat', g.dx, g.dy - g.s, 2);
    if (carrier === 'heart') shed('heart', g.dx, g.dy - g.s * 1.4, 7);
    prize(g.dx, g.dy);
    fresh(g);
  },
  draw(dt: number, hot?: Flyer) {
    for (const g of all) this.one(g, dt, g === hot);
  },
  one(g: Flyer, dt: number, hot: boolean) {
    const { x, W, H, now, view, look } = stage;
    g.hot = mix(g.hot, hot ? 1 : 0, Math.min(1, dt * 9));
    g.y += g.v * dt * (1 - 0.8 * g.hot);
    g.x += (Math.sin(now * 0.5 + g.p) * 7 + (look.carrier === 'basket' ? 9 : 0) + stage.mouse.vx * 0.006) * dt;
    if (g.y > H + 150 || g.y < -60 - g.s * 3 * ((g.v < 0) as unknown as number) - 60 || g.x > W + 120) fresh(g);
    g.dx = g.x - view.x * 24;
    g.dy = g.y - view.y * 10;
    x.save();
    x.translate(g.dx, g.dy);
    x.rotate(Math.sin(now * 1.1 + g.p) * (look.carrier === 'basket' ? 0.05 : 0.14));
    x.scale(1 + 0.13 * g.hot, 1 + 0.13 * g.hot);
    CARRIERS[look.carrier](x, g.s, g.c, now + g.p);
    gift(x, g.s, g.c, g.hot);
    x.restore();
  },
};
