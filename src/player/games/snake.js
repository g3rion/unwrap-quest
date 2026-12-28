import { art } from '../../shared/art.js';
import { tr } from '../../shared/i18n.js';
import { h, btn, rnd } from '../../shared/dom.js';
import { D } from '../state.js';
import { later, setKeys } from '../loop.js';
import { move as animate, fx } from '../fx.js';
const N = 13,
  GOAL = 12,
  FOOD = ['Apple', 'Strawberry', 'Cherries', 'Grapes', 'Orange'];

export default function snake(u) {
  const speed = { easy: 210, hard: 120 }[D.level] || 160;
  let body,
    dir,
    turns,
    food,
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
  const steer = (x, y) => {
    if (u.over() || !body) return;
    const d = turns.at(-1) || dir;
    if (moving && ((d[0] === -x && d[1] === -y) || (d[0] === x && d[1] === y))) return;
    if (!moving) {
      // Straight back into its own neck isn't a start.
      if (x === -dir[0] && y === -dir[1]) return;
      dir = [x, y];
      moving = true;
      u.say('');
      later(tick, 60);
    } else if (turns.length < 2) turns.push([x, y]);
  };
  const WAY = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
    a: [-1, 0],
    d: [1, 0],
    w: [0, -1],
    s: [0, 1],
  };
  setKeys((e) => {
    const w = WAY[e.key];
    if (!w) return;
    e.preventDefault();
    steer(...w);
  });
  let down = null;
  pen.onpointerdown = (e) => {
    down = [e.clientX, e.clientY];
    pen.setPointerCapture(e.pointerId);
  };
  pen.onpointermove = (e) => {
    if (!down) return;
    const x = e.clientX - down[0],
      y = e.clientY - down[1];
    if (Math.max(Math.abs(x), Math.abs(y)) < 22) return;
    down = [e.clientX, e.clientY];
    Math.abs(x) > Math.abs(y) ? steer(Math.sign(x), 0) : steer(0, Math.sign(y));
  };
  pen.onpointerup = pen.onpointercancel = () => (down = null);
  const pad = (t, name, x, y, area) => {
    const b = btn(t, (e) => e.detail === 0 && steer(x, y), {
      ariaLabel: name,
      onpointerdown: (e) => {
        e.preventDefault();
        steer(x, y);
      },
    });
    b.style.gridArea = area;
    return b;
  };
  u.body.append(
    info,
    pen,
    h(
      'div',
      { className: 'dpad' },
      pad('▲', tr('Up'), 0, -1, 'u'),
      pad('◀', tr('Left'), -1, 0, 'l'),
      pad('▶', tr('Right'), 1, 0, 'r'),
      pad('▼', tr('Down'), 0, 1, 'd'),
    ),
  );
  document.activeElement?.blur();
  u.say(tr('Use the arrows, or swipe, to start.'));
  reset();
}
