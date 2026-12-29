import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { cleanup, now, setKeys } from '../loop.ts';
import { fx, move } from '../fx.ts';
// Everything is measured in hundredths of the width of the field. The field is 100 wide and 118 high.
const HIGH = 118,
  COLS = 7,
  ROWS = 5,
  TOP = 10,
  BRICK = 6.4,
  R = 1.9,
  FLOOR = 108;
export default function bricks(u: Ui) {
  const { speed, wide } = (
      { easy: { speed: 58, wide: 27 }, hard: { speed: 92, wide: 17 } } as Record<
        string,
        { speed: number; wide: number }
      >
    )[u.level] || {
      speed: 74,
      wide: 21,
    },
    total = COLS * ROWS,
    wall = Array.from({ length: total }, (_, i) => {
      const e = h('i', { className: 'brick' });
      e.style.cssText = `left:${((i % COLS) * 100) / COLS}%;top:${((TOP + ((i / COLS) | 0) * BRICK) / HIGH) * 100}%;--c:${['var(--red)', 'var(--hot)', 'var(--ok)', 'var(--ice)', 'var(--mut)'][(i / COLS) | 0]}`;
      return e;
    }),
    paddle = h('i', { className: 'paddle' }),
    ball = h('i', { className: 'puck' }),
    pen = h('div', { className: 'bricks', role: 'img', ariaLabel: tr('Bricks to break') }, ...wall, paddle, ball),
    info = h('p', { className: 'mut' });
  paddle.style.width = wide + '%';
  let there = wall.map(() => true),
    broken = 0,
    lives = 3,
    px = 50,
    x = 50,
    y = 0,
    dx = 0,
    dy = 0,
    flying = false,
    keys = 0,
    live = true,
    t = now();
  (pen as Probe).state = () => ({ x, y, dx, dy, flying, px });
  const worth = () => (broken * 100) / total;
  const paint = () => {
    paddle.style.left = px - wide / 2 + '%';
    ball.style.left = x + '%';
    ball.style.top = (y / HIGH) * 100 + '%';
  };
  const tell = () => (info.textContent = tr`Bricks left: ${total - broken}. Lives: ${lives}.`);
  const steer = (to: number) => (px = Math.max(wide / 2, Math.min(100 - wide / 2, to)));
  const launch = () => {
    if (flying || u.over()) return;
    flying = true;
    u.say('');
    dx = speed * (rnd(2) ? 0.35 : -0.35);
    dy = -Math.sqrt(speed * speed - dx * dx);
    fx('tick');
  };
  const over = (text: string) => u.end(worth(), text, 700);
  const step = (s: number) => {
    x += dx * s;
    y += dy * s;
    if (x < R || x > 100 - R) {
      x = Math.max(R, Math.min(100 - R, x));
      dx = -dx;
    }
    if (y < R) {
      y = R;
      dy = Math.abs(dy);
    }
    // The paddle sends it off to the side it was hit on.
    if (dy > 0 && y > FLOOR - R && y < FLOOR + 4 && Math.abs(x - px) < wide / 2 + R) {
      const now_ = speed * (1 + (broken / total) * 0.35),
        lean = Math.max(-0.82, Math.min(0.82, ((x - px) / (wide / 2)) * 0.8));
      dx = now_ * lean;
      dy = -Math.sqrt(now_ * now_ - dx * dx);
      y = FLOOR - R;
      fx('tick');
      move(paddle, [{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 0' }], 140);
    }
    const row = Math.floor((y - TOP) / BRICK),
      col = Math.floor((x / 100) * COLS),
      i = row * COLS + col;
    if (row >= 0 && row < ROWS && there[i]) {
      there[i] = false;
      broken++;
      // Which side it came from: the one it was still outside of a moment ago
      const was = Math.floor((y - dy * s - TOP) / BRICK);
      if (was !== row) dy = -dy;
      else dx = -dx;
      const run = move(
        wall[i],
        [
          { opacity: 1, scale: 1 },
          { opacity: 0, scale: 1.35 },
        ],
        { duration: 220, fill: 'forwards' },
      );
      if (run) run.onfinish = () => wall[i].remove();
      else wall[i].remove();
      fx('pad' + (row % 4));
      u.set(worth(), 'Score ', true);
      tell();
      if (broken === total) return over(tr('Not one brick is left.'));
    }
    if (y > HIGH + 4) {
      lives--;
      flying = false;
      tell();
      if (!lives) return over(tr`You broke ${broken} of ${total} bricks.`);
      u.say(tr`Missed. ${lives} ${lives === 1 ? 'life' : 'lives'} left. Tap to go on.`, 'bad');
    }
  };
  pen.onpointermove = pen.onpointerdown = (e) => {
    const b = pen.getBoundingClientRect();
    steer(((e.clientX - b.left) / b.width) * 100);
    if (e.type === 'pointerdown') {
      e.preventDefault();
      if (e.isTrusted) pen.setPointerCapture(e.pointerId);
      launch();
    }
  };
  (pen as Probe).steer = steer;
  (pen as Probe).launch = launch;
  setKeys((e) => {
    if (e.key === ' ') launch();
    else if (e.key === 'ArrowLeft') keys = -1;
    else if (e.key === 'ArrowRight') keys = 1;
    else return;
    e.preventDefault();
  });
  const up = (e: { key: string }) => /Arrow(Left|Right)/.test(e.key) && (keys = 0);
  addEventListener('keyup', up);
  cleanup.push(() => {
    live = false;
    removeEventListener('keyup', up);
  });
  (document.activeElement as HTMLElement | null)?.blur();
  tell();
  u.say(tr('Slide your finger, the mouse or use the arrows. Tap or press space to start.'));
  u.body.append(info, pen);
  u.set(0, 'Score ');
  u.timer(150, () => over(tr('Out of time.')));
  (function f() {
    if (!live) return;
    const n = now(),
      s = Math.min(0.05, (n - t) / 1000);
    t = n;
    if (!u.over()) {
      if (keys) steer(px + keys * s * 110);
      if (flying) for (let k = 0; k < 4 && flying && !u.over(); k++) step(s / 4);
      else {
        x = px;
        y = FLOOR - R;
      }
      paint();
    }
    requestAnimationFrame(f);
  })();
}
