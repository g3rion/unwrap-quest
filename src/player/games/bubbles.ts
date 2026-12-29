import type { XY } from '../../shared/types.ts';
import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { later, setKeys } from '../loop.ts';
import { fx, move, calm } from '../fx.ts';
import { W, TALL, ROWS, GUN, fill, place, fly, put, count, colours, useful } from '../bubbles-rules.ts';
const HIGH = ROWS * TALL + 1.6,
  // A sign on each colour, for those who can't tell the colours apart
  LOOK = [
    ['#ef6a6a', '♥'],
    ['#7fd0dc', '●'],
    ['#f7c948', '★'],
    ['#6bcb77', '▲'],
    ['#c79bf2', '■'],
  ];
export default function bubbles(u: Ui) {
  const { rows, kinds, shots } = (
    { easy: { rows: 4, kinds: 3, shots: 30 }, hard: { rows: 7, kinds: 5, shots: 45 } } as Record<
      string,
      { rows: number; kinds: number; shots: number }
    >
  )[u.level] || { rows: 5, kinds: 4, shots: 36 };
  let b = fill(rows, kinds),
    left = shots,
    angle = 0,
    busy = false,
    dry = 0,
    cost = 0;
  const all = count(b),
    draw = () => {
      // After three shots that burst nothing, a colour comes that can. Bad luck alone must not decide a round.
      const good = dry < 3 ? [] : useful(b),
        c = good.length ? good : colours(b);
      return c.length ? c[rnd(c.length)] : 0;
    };
  let hand = [draw(), draw()];
  const worth = () => Math.max(0, ((all - Math.min(all, count(b))) * 100) / all - cost);
  const ball = (c: number, [x, y]: XY) => {
    const e = h('i', { textContent: LOOK[c][1] + '\uFE0E' });
    e.dataset.c = c as unknown as string;
    e.style.cssText = `left:${(x / W) * 100}%;top:${(y / HIGH) * 100}%;--c:${LOOK[c][0]}`;
    return e;
  };
  const NS = 'http://www.w3.org/2000/svg',
    svg = document.createElementNS(NS, 'svg'),
    ray = document.createElementNS(NS, 'polyline');
  svg.setAttribute('viewBox', `0 0 ${W} ${HIGH}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.append(ray);
  const box = h('div', { className: 'heap' }),
    gun = h('div', { className: 'gun' }),
    pen = h('div', { className: 'bubbles', role: 'img', ariaLabel: tr('Bubbles') }, svg, box, gun),
    info = h('p', { className: 'mut' });
  pen.style.aspectRatio = `${W} / ${HIGH}`;
  (pen as Probe).look = () => ({ b, colour: hand[0], busy });
  const aim = (a: number) => {
    angle = Math.max(-1.35, Math.min(1.35, a));
    ray.setAttribute(
      'points',
      fly(b, angle)
        .path.map((p) => p.join(','))
        .join(' '),
    );
  };
  const paint = () => {
    box.replaceChildren(...b.flatMap((row, r) => row.flatMap((c, k) => (c === null ? [] : [ball(c, place(r, k))]))));
    const next = ball(hand[1], [GUN[0] - 1.7, GUN[1] + 0.12]);
    next.className = 'next';
    gun.replaceChildren(next, ball(hand[0], GUN));
    info.textContent = tr`Shots left: ${left}. Bubbles: ${count(b)}.`;
    aim(angle);
  };
  const shoot = () => {
    if (busy || u.over()) return;
    const { path, to } = fly(b, angle);
    if (!to) return;
    busy = true;
    left--;
    ray.setAttribute('points', '');
    const colour = hand[0],
      e = gun.lastChild as Element,
      far = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])),
      long = far.reduce((x, y) => x + y, 0),
      ms = calm ? 0 : long * 26;
    let sum = 0;
    move(
      e,
      path.map(([x, y], i) => {
        if (i) sum += far[i - 1];
        return { left: (x / W) * 100 + '%', top: (y / HIGH) * 100 + '%', offset: Math.min(1, sum / long) };
      }),
      { duration: Math.max(1, ms), fill: 'forwards' },
    );
    fx('tick');
    later(() => land(to, colour), ms);
  };
  const land = (to: XY, colour: number) => {
    const had = b,
      r = put(b, to, colour);
    b = r.b;
    dry = r.burst.length ? 0 : dry + 1;
    hand = [hand[1], draw()];
    // A colour that is gone from the field isn't handed out any more.
    if (count(b) && !colours(b).includes(hand[0])) hand[0] = draw();
    paint();
    if (r.burst.length) {
      fx('ok');
      for (const [list, falls] of [
        [r.burst, false],
        [r.fall, true],
      ] as [XY[], boolean][])
        list.forEach(([y, x], i) => {
          const e = ball(had[y][x] ?? colour, place(y, x));
          box.append(e);
          const run = move(
            e,
            falls
              ? [
                  { translate: '0 0', opacity: 1 },
                  { translate: '0 220px', opacity: 0 },
                ]
              : [
                  { scale: 1, opacity: 1 },
                  { scale: 1.6, opacity: 0 },
                ],
            { duration: falls ? 520 : 240, delay: i * 18, fill: 'forwards', easing: falls ? 'ease-in' : 'ease-out' },
          );
          if (run) run.onfinish = () => e.remove();
          else e.remove();
        });
      const n = r.burst.length + r.fall.length;
      u.say(n > 5 ? tr`${n} at once!` : '', n > 5 ? 'ok' : '');
    } else u.say('');
    u.set(worth(), 'Score ', true);
    busy = false;
    if (!count(b)) return u.end(100 - cost, tr`All gone, with ${left} shots to spare.`, 600);
    if (b[ROWS - 1].some((c) => c !== null)) return u.end(worth(), tr('The bubbles have reached the bottom.'), 700);
    if (!left) u.end(worth(), tr`Out of shots. ${count(b)} bubbles are left.`, 700);
  };
  const at = (e: PointerEvent) => {
    const q = pen.getBoundingClientRect(),
      x = ((e.clientX - q.left) / q.width) * W - GUN[0],
      y = GUN[1] - ((e.clientY - q.top) / q.height) * HIGH;
    aim(Math.atan2(x, Math.max(0.2, y)));
  };
  let held = false;
  pen.onpointerdown = (e) => {
    if (!e.isPrimary || e.button) return;
    e.preventDefault();
    held = true;
    if (e.isTrusted) pen.setPointerCapture(e.pointerId);
    if (!busy) at(e);
  };
  pen.onpointermove = (e) => !busy && (held || e.pointerType === 'mouse') && at(e);
  pen.onpointerup = () => {
    if (held) shoot();
    held = false;
  };
  pen.onpointercancel = () => (held = false);
  (pen as Probe).shoot = (a: number) => {
    aim(a);
    shoot();
  };
  setKeys((e) => {
    if (e.key === ' ' || e.key === 'ArrowUp') e.repeat || shoot();
    else if (e.key === 'ArrowLeft') busy || aim(angle - 0.05);
    else if (e.key === 'ArrowRight') busy || aim(angle + 0.05);
    else return;
    e.preventDefault();
  });
  (document.activeElement as HTMLElement | null)?.blur();
  paint();
  u.body.append(
    info,
    pen,
    h(
      'div',
      { className: 'row' },
      u.hint(
        5,
        () => {
          let top = null;
          for (let a = -1.3; a <= 1.3; a += 0.03) {
            const f = fly(b, a);
            if (!f.to) continue;
            const r = put(b, f.to, hand[0]),
              v = r.burst.length + 2 * r.fall.length;
            if (!top || v > top.v) top = { v, a };
          }
          if (!top?.v) return { free: tr('No group of three is within reach. Put it next to its own colour.') };
          aim(top.a);
          return tr('The line shows a good shot now.');
        },
        () => (cost = 5),
      ),
    ),
  );
  u.set(0, 'Score ');
  u.timer(240, () => u.end(worth(), tr('Out of time.')));
}
