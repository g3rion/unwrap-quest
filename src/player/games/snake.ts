import type { XY } from '../../shared/types.ts';
import type { Ui } from '../play.ts';
import { art } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { later, setKeys } from '../loop.ts';
import { swipes } from '../swipe.ts';
import { dpad, wayOf } from '../pad.ts';
import { move as animate, fx } from '../fx.ts';
const N = 13,
  GOAL = 12,
  FOOD = ['Apple', 'Strawberry', 'Cherries', 'Grapes', 'Orange'];

export default function snake(u: Ui) {
  const speed = ({ easy: 210, hard: 120 } as Record<string, number>)[u.level] || 160;
  let body: number[],
    dir: XY,
    turns: XY[],
    food: [number, string],
    ate = 0,
    lives = 3,
    moving = false;
  const cells = Array.from({ length: N * N }, () => h('i')),
    pen = h('div', { className: 'snake', role: 'img', ariaLabel: tr('Snake') }, ...cells),
    info = h('p', { className: 'mut' });
  const paint = () => {
    cells.forEach((c, i) => {
      const k = body.indexOf(i);
      c.className = k === 0 ? 'head' : k > 0 ? 'on' : '';
      const pic = i === food[0] ? food[1] : '';
      if ((c.dataset.pic || '') !== pic) {
        c.replaceChildren(...(pic ? [art(pic)] : []));
        c.dataset.pic = pic;
      }
    });
    info.textContent = tr`Eaten: ${ate} of ${GOAL}. Lives: ${lives}.`;
  };
  const feed = () => {
    const free = cells.map((_, i) => i).filter((i) => !body.includes(i));
    food = [free[rnd(free.length)], FOOD[rnd(FOOD.length)]];
  };
  const reset = () => {
    const m = (N >> 1) * N + 4;
    body = [m, m - 1, m - 2];
    dir = [1, 0];
    turns = [];
    moving = false;
    feed();
    paint();
  };
  const tick = () => {
    if (u.over() || !moving) return;
    dir = turns.shift() || dir;
    const x = (body[0] % N) + dir[0],
      y = ((body[0] / N) | 0) + dir[1],
      out = x < 0 || y < 0 || x >= N || y >= N,
      to = y * N + x,
      eat = to === food[0];
    if (out || (eat ? body : body.slice(0, -1)).includes(to)) {
      lives--;
      paint();
      // The wall it hit lights up.
      if (out)
        animate(
          pen,
          [
            { borderColor: 'var(--bad)', transform: `translate(${dir[0] * 5}px, ${dir[1] * 5}px)` },
            { transform: 'none' },
          ],
          420,
        );
      // It blinks from head to tail.
      body.forEach((c, i) =>
        animate(cells[c], [{ opacity: 1 }, { opacity: 0.15 }, { opacity: 1 }], {
          duration: 260,
          delay: i * 25,
          iterations: 2,
        }),
      );
      if (!lives) return u.end((ate / GOAL) * 100, tr`You ate ${ate} of ${GOAL}.`, 700);
      u.say(tr`Ouch. ${lives} ${lives === 1 ? 'life' : 'lives'} left.`, 'bad');
      return later(reset, 900);
    }
    body.unshift(to);
    if (eat) {
      ate++;
      fx('ok');
      u.set((ate / GOAL) * 100, 'Score ');
      if (ate >= GOAL) {
        paint();
        return u.end(100, tr('The snake is full.'), 500);
      }
      feed();
      animate(cells[to], [{ transform: 'scale(1.7)' }, { transform: 'none' }], 220);
      animate(cells[food[0]], [{ transform: 'scale(0)' }, { transform: 'none' }], 220);
    } else body.pop();
    paint();
    later(tick, speed);
  };
  const steer = (x: number, y: number) => {
    if (u.over() || !body) return;
    // Two turns wait at most. A third one takes the place of the second, so the snake follows the latest swipe.
    if (turns.length > 1) turns.pop();
    const d = turns.at(-1) || dir;
    if (moving && ((d[0] === -x && d[1] === -y) || (d[0] === x && d[1] === y))) return;
    if (!moving) {
      // Straight back into its own neck isn't a start.
      if (x === -dir[0] && y === -dir[1]) return;
      dir = [x, y];
      moving = true;
      hold();
      u.say('');
      later(tick, 60);
    } else turns.push([x, y]);
  };
  setKeys((e) => {
    const w = wayOf(e);
    if (!w) return;
    e.preventDefault();
    steer(...w);
  });
  const hold = swipes(u.body, steer, { turns: true });
  u.body.append(info, pen, dpad(steer));
  (document.activeElement as HTMLElement | null)?.blur();
  u.say(tr('Use the arrows, or swipe, to start.'));
  reset();
}
