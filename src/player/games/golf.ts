import type { XY } from '../../shared/types.ts';
import type { Course, Ball } from '../golf-rules.ts';
import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { draw } from '../state.ts';
import { COURSES, mirrored, step, W, H, R, HOLE, FAST } from '../golf-rules.ts';
import { move, fx, calm } from '../fx.ts';
import { later, cleanup, setKeys, now } from '../loop.ts';
const HOLES = 5,
  MOST = 7, // strokes on one hole
  PULL = 46; // how far to pull for the full power
const svg = (inner: string) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  e.setAttribute('viewBox', `-3 -3 ${W + 6} ${H + 6}`);
  e.innerHTML = inner;
  return e;
};
const box =
  (cls: string, r = 2) =>
  ([x, y, w, h]: number[]) =>
    `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
// Arrows that show where a slope pulls
const arrows = ([x, y, w, h, a, b]: number[]) => {
  const turn = (Math.atan2(b, a) * 180) / Math.PI,
    out = [];
  for (let i = x + 10; i < x + w - 4; i += 16)
    for (let k = y + 10; k < y + h - 4; k += 14)
      out.push(`<path d="M-3 -2.6 0 0l-3 2.6" transform="translate(${i} ${k}) rotate(${turn})"/>`);
  return `<g class="arrows">${out.join('')}</g>`;
};

export default function golf(u: Ui) {
  const OVER = u.by(2, 4, 7), // points for each stroke over par
    LEAST = u.by(8, 4, 2);
  const courses = draw('golf', HOLES, COURSES).map((c) => (rnd(2) ? mirrored(c) : c)),
    lab = h('p', { className: 'mut' }),
    lawn = h('div', { className: 'golf', tabIndex: -1 });
  let n = 0,
    sum = 0,
    c: Course,
    ball: Ball,
    at: XY,
    strokes = 0,
    rolling: boolean | string = false,
    from: number[] | null = null,
    aim = { angle: -Math.PI / 2, power: 0.5 },
    keys = false,
    view: SVGSVGElement,
    t0 = 0;
  u.rounds(HOLES);
  const q = (s: string) => view.querySelector<SVGElement>(s);
  const show = () => {
    q('.ball')!.setAttribute('transform', `translate(${ball.x} ${ball.y})`);
  };
  const line = () => {
    const on = !rolling && (keys || (from && aim.power > 0.04)),
      e = q('.aim');
    e!.style.display = on ? '' : 'none';
    if (!on) return;
    const len = 8 + aim.power * 44;
    e!.setAttribute('transform', `translate(${ball.x} ${ball.y}) rotate(${(aim.angle * 180) / Math.PI})`);
    (e!.firstChild as HTMLElement).setAttribute('d', `M${R + 2} 0H${R + len}`);
    (e!.lastChild as HTMLElement).setAttribute('d', `M${R + len - 3} -3l4 3-4 3`);
    e!.style.stroke = `color-mix(in srgb, var(--red) ${Math.round(aim.power * 100)}%, #fff)`;
  };
  const words = () => {
    lab.textContent = tr`Hole ${n + 1} of ${HOLES}. Par ${c.par}, strokes: ${strokes}.`;
  };
  const start = () => {
    c = courses[n];
    strokes = 0;
    at = c.ball;
    ball = { x: at[0], y: at[1], vx: 0, vy: 0 };
    rolling = false;
    from = null;
    const each = (k: string, f: (s: number[]) => string) => (c[k as 'slope'] || []).map(f).join('');
    view = svg(
      `<rect class="edge" x="-3" y="-3" width="${W + 6}" height="${H + 6}" rx="6"/><rect class="lawn" width="${W}" height="${H}" rx="3"/>` +
        [1, 3, 5, 7, 9].map((i) => `<rect class="mown" y="${i * 14}" width="${W}" height="14"/>`).join('') +
        each('slope', (s) => box('hill')(s) + arrows(s)) +
        each('sand', box('sand', 10)) +
        each('water', box('water', 8)) +
        `<g transform="translate(${c.hole})"><circle class="hole" r="${HOLE}"/><g class="flag"><path d="M0 0v-19"/><path class="cloth" d="M0-19l11 4-11 4z"/></g></g>` +
        each('walls', box('wall')) +
        each('posts', ([x, y, r]) => `<circle class="post" cx="${x}" cy="${y}" r="${r}"/>`) +
        `<g class="aim"><path/><path/></g><g class="ball"><circle r="${R}"/></g>`,
    );
    lawn.replaceChildren(view);
    (lawn as Probe).course = c;
    show();
    line();
    words();
  };
  const done = (text: string, points: number, good?: boolean) => {
    sum += points;
    u.add(points, 100 / HOLES);
    u.say(text, good ? 'ok' : 'bad');
    n++;
    if (n === HOLES) return u.end(sum, tr`${HOLES} holes played.`, 1100);
    later(() => {
      u.turn();
      start();
      u.slide();
    }, 1100);
  };
  const stopped = (end: string) => {
    rolling = false;
    if (end === 'in') {
      show();
      move(q('.ball')!.firstChild as Element, [{ transform: 'none' }, { transform: 'scale(0)' }], {
        duration: 220,
        fill: 'forwards',
        easing: 'ease-in',
      });
      move(q('.flag')!, [{ transform: 'none' }, { transform: 'translateY(-6px)' }, { transform: 'none' }], 420);
      rolling = true; // until the next hole
      const more = strokes - c.par;
      return done(
        strokes === 1 ? tr('Hole in one!') : more <= 0 ? tr('In the hole!') : tr`In the hole, ${more} over par.`,
        Math.max(20 - OVER * Math.max(0, more), LEAST),
        true,
      );
    }
    if (end === 'wet') {
      u.say(tr('Splash! Back to where it was.'), 'bad');
      ball = { x: at[0], y: at[1], vx: 0, vy: 0 };
    }
    at = [ball.x, ball.y];
    show();
    if (strokes >= MOST) {
      rolling = true;
      return done(tr`${MOST} strokes are enough. On to the next one.`, 0);
    }
    line();
  };
  const hit = (angle: number, power: number) => {
    if (rolling || u.over() || power < 0.04) return line();
    strokes++;
    words();
    u.say('');
    ball.vx = Math.cos(angle) * power * FAST;
    ball.vy = Math.sin(angle) * power * FAST;
    rolling = 'ball';
    t0 = now();
    line();
    fx('tick');
  };
  (lawn as Probe).hit = hit;
  // Pull back from anywhere on the lawn, like a slingshot, and let go.
  const point = (e: PointerEvent) => {
    const r = view.getBoundingClientRect(),
      k = (W + 6) / r.width;
    return [(e.clientX - r.x) * k, (e.clientY - r.y) * k];
  };
  lawn.onpointerdown = (e) => {
    if (e.button || rolling || u.over()) return;
    lawn.setPointerCapture(e.pointerId);
    keys = false;
    from = point(e);
    aim.power = 0;
    line();
  };
  lawn.onpointermove = (e) => {
    if (!from) return;
    const [x, y] = point(e),
      [dx, dy] = [from[0] - x, from[1] - y];
    aim = { angle: Math.atan2(dy, dx), power: Math.min(1, Math.hypot(dx, dy) / PULL) };
    line();
  };
  lawn.onpointerup = () => {
    if (!from) return;
    from = null;
    hit(aim.angle, aim.power);
  };
  lawn.onpointercancel = () => {
    from = null;
    line();
  };
  setKeys((e) => {
    const turn = { ArrowLeft: -1, ArrowRight: 1 }[e.key],
      more = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!turn && !more && e.code !== 'Space') return;
    if ((e.target as Element).closest?.('button') && e.code === 'Space') return;
    e.preventDefault();
    if (e.code === 'Space') return e.repeat || !keys || hit(aim.angle, aim.power);
    if (!keys) aim.power = 0.5;
    keys = true;
    if (turn) aim.angle += (turn * Math.PI) / (e.shiftKey ? 180 : 60);
    else aim.power = Math.max(0.08, Math.min(1, aim.power + more! * 0.04));
    line();
  });
  u.body.append(
    lab,
    lawn,
    h('p', {
      className: 'mut small',
      textContent: tr('Pull back from the ball and let go. Or use the arrow keys and space.'),
    }),
  );
  u.set(0, 'Score ');
  start();
  u.timer(300, () => u.end(sum, tr('Out of time.')));
  let live = true;
  cleanup.push(() => (live = false));
  (function f() {
    if (!live) return;
    if ((rolling as unknown) === 'ball' && !u.over()) {
      let end = 'roll',
        bang = false;
      // The same small steps on every screen, whatever its pace
      for (const until = now(); t0 < until && end === 'roll'; t0 += 1000 / 240) {
        end = step(c!, ball!);
        bang ||= ball!.hit!;
      }
      show();
      if (bang) {
        fx('tick');
        if (!calm) move(view!, [{ translate: '0 0' }, { translate: '0 1px' }, { translate: '0 0' }], 90);
      }
      if (end !== 'roll') stopped(end);
    }
    requestAnimationFrame(f);
  })();
}
