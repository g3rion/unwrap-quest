import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import { move, fx } from '../fx.ts';
import { later, cleanup, setKeys, now } from '../loop.ts';
// Boxes slide in from the side. What sticks out over the edge of the one below is cut off.
const FLOORS = 15,
  TALL = 26,
  SEEN = 9,
  RAINBOW = ['var(--hot)', 'var(--ice)', 'var(--red)', 'var(--ok)'];

export default function tower(u: Ui) {
  const stack = h('div', { className: 'stack' }),
    sky = h('div', { className: 'tower' }, stack),
    lab = h('p', { className: 'mut' });
  let n = 0,
    sum = 0,
    streak = 0,
    below = { x: 0.3, w: 0.4 },
    box: HTMLDivElement,
    x = 0,
    t0 = 0,
    frozen = false,
    side = 1;
  const speed = () => (0.42 + 0.03 * n) * (({ easy: 0.7, hard: 1.3 } as Record<string, number>)[u.level] || 1);
  const block = (at: number, w: number, i: number, cls = '') => {
    const e = h('div', { className: 'floor ' + cls });
    e.style.cssText = `left:${at * 100}%;width:${w * 100}%;bottom:${i * TALL}px;--c:${RAINBOW[i % RAINBOW.length]}`;
    return e;
  };
  const start = () => {
    lab.textContent = tr`Box ${n + 1} of ${FLOORS}. Press space or tap to drop it.`;
    side = -side;
    x = side < 0 ? 0 : 1 - below.w;
    box = block(x, below.w, n + 1, 'moving');
    stack.append(box);
    stack.style.transform = `translateY(${Math.max(0, n + 3 - SEEN) * TALL}px)`;
    t0 = now();
    frozen = false;
    // Whoever has fallen asleep keeps what they have.
    u.timer(12, () => over(tr('Out of time.')));
  };
  const over = (text: string) => u.end(sum, `${text} ${tr`${n} of ${FLOORS} boxes stand.`}`, 900);
  const drop = () => {
    if (frozen || u.over()) return;
    frozen = true;
    u.stop!();
    const off = x - below.x,
      near = Math.abs(off) <= 0.012,
      left = near ? below.x : Math.max(x, below.x),
      w = near ? below.w : below.w - Math.abs(off);
    if (w <= 0.012) {
      move(box, [{ transform: 'none' }, { transform: `translateY(260px) rotate(${side * -50}deg)`, opacity: 0 }], {
        duration: 700,
        fill: 'forwards',
        easing: 'ease-in',
      });
      fx('bad');
      return over(tr('It fell off.'));
    }
    if (!near) {
      const rest = block(off < 0 ? x : below.x + below.w, Math.abs(off), n + 1, 'cut');
      stack.append(rest);
      const run = move(
        rest,
        [{ transform: 'none' }, { transform: `translateY(220px) rotate(${off < 0 ? -40 : 40}deg)`, opacity: 0 }],
        { duration: 650, fill: 'forwards', easing: 'ease-in' },
      );
      if (run) run.onfinish = () => rest.remove();
      else rest.remove();
    }
    streak = near ? streak + 1 : 0;
    // Three in a row, dead on, and the box grows a little.
    below = { x: left, w };
    if (streak >= 3 && w < 0.4) {
      const by = Math.min(0.03, 0.4 - w);
      below = { x: Math.max(0, left - by / 2), w: w + by };
    }
    box.className = 'floor' + (near ? ' exact' : '');
    box.style.left = below.x * 100 + '%';
    box.style.width = below.w * 100 + '%';
    move(box, [{ scale: '1 .7' }, { scale: near ? '1.05 1.1' : '1' }, { scale: '1' }], 240);
    n++;
    sum = (n * 100) / FLOORS;
    fx(near ? 'ok' : 'tick');
    u.set(sum, 'Score ');
    u.say(near ? tr('Exactly on top!') : '', '');
    if (n === FLOORS) return u.end(100, tr('The whole tower stands.'), 700);
    later(start, 260);
  };
  stack.append(block(below.x, below.w, 0));
  sky.onpointerdown = (e) => e.button === 0 && drop();
  sky.style.height = SEEN * TALL + 'px';
  u.body.append(
    lab,
    sky,
    btn(tr('Drop'), (e) => e.detail === 0 && drop(), {
      className: 'main',
      onpointerdown: (e) => e.button === 0 && drop(),
    }),
  );
  (document.activeElement as HTMLElement | null)?.blur();
  setKeys((e) => {
    if (e.code !== 'Space') return;
    e.preventDefault();
    if (!e.repeat) drop();
  });
  u.set(0, 'Score ');
  start();
  let live = true;
  cleanup.push(() => (live = false));
  (function f() {
    if (!live) return;
    if (!frozen && !u.over()) {
      const room = 1 - below.w,
        p = (((now() - t0) / 1000) * speed()) / room,
        k = p % 2 < 1 ? p % 2 : 2 - (p % 2);
      x = (side < 0 ? k : 1 - k) * room;
      box!.style.left = x * 100 + '%';
    }
    requestAnimationFrame(f);
  })();
}
