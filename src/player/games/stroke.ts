import type { Shape } from '../stroke-shapes.ts';
import type { XY } from '../../shared/types.ts';
import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { later } from '../loop.ts';
import { fx, move } from '../fx.ts';
import { SHAPES, finish, free } from '../stroke-shapes.ts';
const NS = 'http://www.w3.org/2000/svg',
  ROUNDS = 4;
const el = (t: 'svg' | 'g' | 'line' | 'circle', at: Record<string, string | number>): SVGElement => {
  const e = document.createElementNS(NS, t);
  for (const k in at) e.setAttribute(k, at[k]);
  return e;
};
// For the robots in test/arcade.js
type Figure = SVGElement & { figure: Shape; reach: (k: number) => void };
export default function stroke(u: Ui) {
  // The larger figures come later, and only the small ones when the pace is relaxed.
  const all = [...SHAPES].sort((a, b) => a.lines.length - b.lines.length),
    some = u.level === 'easy' ? all.slice(0, 7) : u.level === 'hard' ? all.slice(4) : all,
    set = shuffle(some)
      .slice(0, ROUNDS)
      .sort((a, b) => a.lines.length - b.lines.length);
  let i = 0;
  const round = () => {
    const shape = set[i],
      svg = el('svg', { viewBox: '-8 -4 116 108', class: 'stroke', role: 'group', 'aria-label': tr('The figure') }),
      lines = shape.lines.map(([a, b]) =>
        el('line', { x1: shape.at[a][0], y1: shape.at[a][1], x2: shape.at[b][0], y2: shape.at[b][1] }),
      ),
      pen = el('line', { class: 'pen' }),
      dots = shape.at.map(([cx, cy], k) => {
        const g = el('g', { class: 'corner', tabindex: 0, role: 'button', 'aria-label': tr`Corner ${k + 1}` });
        g.append(el('circle', { cx, cy, r: 9, class: 'room' }), el('circle', { cx, cy, r: 4 }));
        g.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          reach(k);
        });
        return g;
      }),
      info = h('p', { className: 'mut' });
    let used: number[] = [],
      at = -1,
      again = 0,
      cost = 0,
      down = false,
      done = false;
    (svg as Figure).figure = shape;
    (svg as Figure).reach = (k: number) => reach(k);
    const worth = () => Math.max(5, 100 / ROUNDS - again * 3 - cost);
    const paint = () => {
      lines.forEach((e, k) => e.classList.toggle('done', used.includes(k)));
      dots.forEach((e, k) => e.classList.toggle('at', k === at));
      info.textContent = tr`Figure ${i + 1} of ${ROUNDS}. Lines left: ${shape.lines.length - used.length}`;
    };
    const reach = (k: number) => {
      if (done || u.over() || k === at) return;
      if (at >= 0) {
        const line = free(shape.lines, used, at, k);
        if (line < 0) return;
        used.push(line);
        fx('tick');
        move(lines[line], [{ strokeWidth: 7 }, { strokeWidth: 3.4 }], 260);
      }
      at = k;
      u.say('');
      paint();
      if (used.length === shape.lines.length) {
        done = true;
        svg.classList.add('whole');
        pen.style.display = 'none';
        fx('ok');
        u.stop!();
        u.add(worth(), 100 / ROUNDS);
        return later(next, 800);
      }
      if (!shape.lines.some((l, x) => !used.includes(x) && l.includes(at)))
        u.say(tr('Stuck. Nothing leads on from here, so start this figure again.'), 'bad');
    };
    const restart = () => {
      if (done || u.over() || !used.length) return;
      used = [];
      at = -1;
      again++;
      u.say('');
      paint();
    };
    // Where the finger is, in the measures of the figure
    const spot = (e: PointerEvent): XY => {
      const m = (svg as SVGSVGElement).getScreenCTM()!.inverse();
      return [e.clientX * m.a + m.e, e.clientY * m.d + m.f];
    };
    const near = ([x, y]: XY, far: number) => {
      const d = shape.at.map(([a, b]) => Math.hypot(a - x, b - y)),
        k = d.indexOf(Math.min(...d));
      return d[k] < far ? k : -1;
    };
    const trace = (e: PointerEvent) => {
      if (!down || done) return;
      const p = spot(e),
        k = near(p, 8);
      if (k >= 0) reach(k);
      if (at < 0 || done) return;
      for (const [n, v] of [
        ['x1', shape.at[at][0]],
        ['y1', shape.at[at][1]],
        ['x2', p[0]],
        ['y2', p[1]],
      ] as [string, number][])
        pen.setAttribute(n, v);
      pen.style.display = '';
    };
    svg.onpointerdown = (e) => {
      if (!e.isPrimary || e.button) return;
      e.preventDefault();
      down = true;
      const k = near(spot(e), 12);
      if (k >= 0) reach(k);
      if (e.isTrusted) svg.setPointerCapture(e.pointerId);
    };
    svg.onpointermove = trace;
    svg.onpointerup = svg.onpointercancel = () => {
      down = false;
      pen.style.display = 'none';
    };
    pen.style.display = 'none';
    svg.append(...lines, pen, ...dots);
    paint();
    u.body.replaceChildren(
      info,
      svg,
      h(
        'div',
        { className: 'row' },
        btn(tr('Start again'), restart),
        u.hint(
          5,
          () => {
            const way = finish(shape, used, at);
            if (!way) return { free: tr('From here it can’t be finished. Start this figure again.') };
            const k = at < 0 ? way[0] : way[1];
            dots[k].classList.add('glow');
            later(() => dots[k].classList.remove('glow'), 4000);
            return at < 0 ? tr('Start at the corner that lights up.') : tr('Go to the corner that lights up.');
          },
          () => (cost = 5),
        ),
      ),
    );
    u.slide();
    u.timer(75, () => {
      done = true;
      u.say(tr('Out of time.'), 'bad');
      u.add(0, 100 / ROUNDS);
      later(next, 900);
    });
  };
  const next = () => {
    if (++i >= ROUNDS) return u.end(u.raw || 0, tr('That was the last figure.'));
    u.turn();
    round();
  };
  u.rounds(ROUNDS);
  round();
}
