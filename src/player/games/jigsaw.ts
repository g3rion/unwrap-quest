import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, shuffle } from '../../shared/dom.ts';
import { D, draw } from '../state.ts';
import { BEHIND } from '../wait.ts';
import { fx, move, calm } from '../fx.ts';
import { later } from '../loop.ts';
// The giver's photo, or one of the living places of the start page, cut into squares that change places.
const size = async (src: string) => {
  const im = new Image();
  im.src = src;
  await im.decode();
  return [im.naturalWidth, im.naturalHeight];
};
// Only places full of things. Two pieces of a dark sky would look the same.
const BUSY = ['valley', 'city', 'sea'];
async function ready(u: Ui) {
  const { snap } = await import('../../start/index.ts');
  // They may have left while it was loading. Then nothing is drawn, and nothing is saved.
  if (u.over()) return '';
  const { season, of = BUSY } = (BEHIND as Record<string, { season?: string; of?: string[] }>)[D.theme] || {},
    fits = of.filter((x: string) => BUSY.includes(x)),
    all = (fits.length ? fits : BUSY).flatMap((scene: string) =>
      (season ? [season] : ['spring', 'summer', 'autumn', 'winter']).flatMap((season) =>
        ['day', 'dusk'].map((time) => ({ scene, season, time })),
      ),
    );
  return snap({ w: 960, h: 720, ...draw('scenes', 1, all, 0)[0] } as Parameters<typeof snap>[0]);
}
// About as many pieces as the level asks for, as square as the picture allows
export const cut = (w: number, hh: number, want: number) => {
  let best = [3, 3],
    off = Infinity;
  for (let x = 2; x <= 8; x++)
    for (let y = 2; y <= 8; y++) {
      const d = Math.abs(Math.log((w * y) / (hh * x))) * 2 + Math.abs(Math.log((x * y) / want));
      if (d < off) ((off = d), (best = [x, y]));
    }
  return best;
};

export default async function jigsaw(u: Ui) {
  const own = D.photos?.length
    ? draw(
        'jigsaw',
        1,
        D.photos.map((src) => ({ src })),
        0,
      )[0].src
    : '';
  const wait = h('p', { className: 'mut', textContent: tr('Cutting the picture into pieces…') });
  u.body.append(wait);
  // Lets the line show before the computer is busy drawing.
  await new Promise<void>((f) => later(f, 60));
  let src, w, hh;
  try {
    src = own || (await ready(u));
    if (u.over()) return;
    [w, hh] = await size(src);
  } catch (e) {
    src = await ready(u);
    [w, hh] = [960, 720];
  }
  if (u.over()) return;
  wait.remove();
  const [X, Y] = cut(w, hh, ({ easy: 12, hard: 30 } as Record<string, number>)[u.level] || 20),
    n = X * Y,
    board = h('div', { className: 'jig' });
  board.style.cssText = `--x:${X};--y:${Y};--r:${w / hh}`;
  // where[i] is the piece that lies on square i. No piece starts at home.
  let where;
  do where = shuffle(Array.from({ length: n }, (_, i) => i));
  while (where.some((p, i) => p === i));
  let picked: number | null = null,
    swaps = 0,
    drag: { p: HTMLElement & { at?: number }; x: number; y: number; far: boolean } | null = null,
    helped = 0;
  const pieces = where.map((_, p) => {
    const e = h('button', { type: 'button' });
    e.style.backgroundImage = `url(${src})`;
    e.style.backgroundPosition = `${((p % X) / (X - 1)) * 100}% ${(((p / X) | 0) / (Y - 1)) * 100}%`;
    return e;
  });
  const home = () => where.filter((p, i) => p === i).length,
    // Putting every piece straight home takes at most n - 1 swaps, and a few more are free.
    worth = () => Math.max(40, 100 - Math.max(0, swaps - n - 2) * 3) - helped * 10;
  const lay = () => {
    where.forEach((p, i) => {
      const e = pieces[p],
        x = i % X,
        same = (d: number, ok: boolean) => ok && where[i + d] === p + d;
      e.style.left = (x / X) * 100 + '%';
      e.style.top = (((i / X) | 0) / Y) * 100 + '%';
      e.classList.toggle('home', p === i);
      // Pieces that belong together grow together.
      e.classList.toggle('l', same(-1, x > 0 && p % X > 0));
      e.classList.toggle('r', same(1, x < X - 1 && p % X < X - 1));
      e.classList.toggle('t', same(-X, i >= X && p >= X));
      e.classList.toggle('b', same(X, i < n - X && p < n - X));
      e.ariaLabel = tr`Piece ${p + 1}, row ${((i / X) | 0) + 1}, column ${x + 1}`;
      e.setAttribute('aria-pressed', picked === i);
      (e as Probe).at = i;
    });
  };
  const swap = (a: number, b: number) => {
    const before = home();
    [where[a], where[b]] = [where[b], where[a]];
    swaps++;
    picked = null;
    lay();
    const now = home();
    fx(now > before ? 'ok' : 'tick');
    u.say(tr`${now} of ${n} pieces are in place.`);
    u.set(now === n ? worth() : (now / n) * 40, 'Score ');
    if (now < n) return;
    board.classList.add('whole');
    move(board, [{ scale: 1 }, { scale: 1.03 }, { scale: 1 }], 500);
    u.end(worth(), tr`Done in ${swaps} moves.`, 900);
  };
  const tap = (i: number | null) => {
    if (u.over()) return;
    if (picked === null || picked === i) {
      picked = picked === i ? null : i;
      fx('tick');
      return lay();
    }
    swap(picked, i!);
  };
  const over = (e: PointerEvent) => {
    const b = board.getBoundingClientRect(),
      x = Math.floor(((e.clientX - b.left) / b.width) * X),
      y = Math.floor(((e.clientY - b.top) / b.height) * Y);
    return x >= 0 && y >= 0 && x < X && y < Y ? y * X + x : null;
  };
  // A piece can be carried, or two pieces pressed one after the other.
  board.onpointerdown = (e) => {
    const p = (e.target as Element).closest('button');
    if (!p || e.button || u.over()) return;
    drag = { p, x: e.clientX, y: e.clientY, far: false };
    p.setPointerCapture(e.pointerId);
  };
  board.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.far && Math.hypot(dx, dy) < 7) return;
    drag.far = true;
    drag.p.classList.add('up');
    drag.p.style.translate = `${dx}px ${dy}px`;
  };
  const drop = (e: PointerEvent) => {
    if (!drag) return;
    const { p, far } = drag;
    drag = null;
    p.classList.remove('up');
    p.style.translate = '';
    if (!far) return;
    (board as Probe).moved = performance.now();
    const to = e.type === 'pointerup' ? over(e) : null;
    if (to !== null && to !== p.at && !u.over()) swap(p.at!, to);
  };
  board.onpointerup = drop;
  board.onpointercancel = drop;
  // After a drag the browser may still send a click.
  board.onclick = (e) => {
    const p = (e.target as Element).closest('button');
    if (p && !(performance.now() - (board as Probe).moved < 60)) tap((p as Probe).at);
  };
  board.append(...pieces);
  lay();
  u.set(0, 'Score ');
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr('Drag a piece onto another one, or tap both. They change places.'),
    }),
    board,
    h(
      'div',
      { className: 'row' },
      u.hint(
        10,
        () => {
          const i = where.findIndex((p, k) => p !== k);
          if (i < 0) return '';
          helped = D.hints === 'free' ? 0 : 1;
          const from = where.indexOf(i);
          move(pieces[i], [{ filter: 'brightness(1)' }, { filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], {
            duration: 700,
            iterations: 3,
          });
          return tr`The piece in row ${((from / X) | 0) + 1}, column ${(from % X) + 1} belongs in row ${((i / X) | 0) + 1}, column ${(i % X) + 1}.`;
        },
        () => {},
      ),
    ),
  );
  if (!calm) board.classList.add('soft');
  u.timer(300, () => u.end((home() / n) * 40, tr`Out of time, with ${home()} of ${n} pieces in place.`, 600));
}
