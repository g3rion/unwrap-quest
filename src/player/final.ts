import { art } from '../shared/art.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn, rnd, shuffle } from '../shared/dom.ts';
import { screen } from '../shared/screen.ts';
import { enter, back } from '../shared/nav.ts';
import { leave, later, cleanup, now } from './loop.ts';
import { fx, move, calm, deal, confetti } from './fx.ts';
// The final challenge before the last reward: three locks, each one a very short game. Nobody can fail here, a mistake
// only costs a moment, and whoever has enough points may also skip it.
const app = document.getElementById('app')!;
type Spark = HTMLButtonElement & { x?: number; y?: number };

// Catch ten sparks. Three are there at a time.
function sparks(body: HTMLElement, win: () => void) {
  const field = h('div', { className: 'sparks' });
  let left = 10;
  const place = (e: Spark) => {
    // Not on top of another one
    for (let i = 0; i < 20; i++) {
      const [x, y] = [8 + rnd(84), 12 + rnd(76)];
      if (
        i < 19 &&
        ([...field.children] as Spark[]).some((o) => o !== e && Math.hypot(o.x! - x, (o.y! - y) * 0.6) < 20)
      )
        continue;
      Object.assign(e, { x, y });
      e.style.left = x + '%';
      e.style.top = y + '%';
      break;
    }
    move(e, [{ scale: 0 }, { scale: 1.2 }, { scale: 1 }], 220);
  };
  const add = () => {
    const e = btn(
      '✦',
      () => {
        fx('tick');
        left--;
        count.textContent = left as unknown as string;
        if (!left) {
          field.inert = true;
          return win();
        }
        if (left < 3) return e.remove();
        place(e);
      },
      { ariaLabel: tr('Spark') },
    );
    field.append(e);
    place(e);
  };
  const count = h('b', { textContent: left });
  body.append(h('p', {}, tr('Catch the sparks. Left: '), count), field);
  for (let i = 0; i < 3; i++) add();
}
// Nine numbers, from the smallest to the biggest
function numbers(body: HTMLElement, win: () => void) {
  const nums = shuffle(Array.from({ length: 60 }, (_, i) => i + 1)).slice(0, 9),
    want = [...nums].sort((a, b) => a - b);
  const grid = h(
    'div',
    { className: 'nine' },
    ...nums.map((n) =>
      btn(n, (e) => {
        if (n !== want[0]) {
          fx('bad');
          return void move(
            e.currentTarget as Element,
            [0, -6, 6, -4, 0].map((x) => ({ translate: x + 'px 0' })),
            240,
          );
        }
        fx('tick');
        want.shift();
        (e.currentTarget as HTMLButtonElement).classList.add('got');
        (e.currentTarget as HTMLButtonElement).disabled = true;
        if (!want.length) win();
      }),
    ),
  );
  body.append(h('p', { textContent: tr('Tap the numbers from the smallest to the biggest.') }), grid);
}
// A hand goes round, and three times it has to stop in the gold part.
function dial(body: HTMLElement, win: () => void) {
  const e = h('div', { className: 'dial' });
  let hits = 0,
    zone = rnd(360),
    at = 0,
    live = true,
    t = now();
  const size = () => 70 - hits * 12,
    draw = () => {
      const p = (a: number) => [100 + 80 * Math.sin((a * Math.PI) / 180), 100 - 80 * Math.cos((a * Math.PI) / 180)];
      e.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80"/><path class="zone" d="M${p(zone)}A80 80 0 0 1 ${p(zone + size())}"/><path class="hand" d="M100 100V26"/><circle class="hub" cx="100" cy="100" r="9"/></svg>`;
    };
  draw();
  const stop = btn(
    tr('Stop!'),
    () => {
      if (!live) return;
      const off = (((at - zone) % 360) + 360) % 360;
      if (off > size()) {
        fx('bad');
        return void move(
          e,
          [0, -6, 6, -4, 0].map((x) => ({ translate: x + 'px 0' })),
          240,
        );
      }
      hits++;
      fx('ok');
      count.textContent = (3 - hits) as unknown as string;
      move(e, [{ scale: 1 }, { scale: 1.07 }, { scale: 1 }], 220);
      if (hits === 3) {
        live = false;
        return win();
      }
      zone = (zone + 120 + rnd(120)) % 360;
      draw();
    },
    { className: 'main' },
  );
  const count = h('b', { textContent: 3 });
  body.append(h('p', {}, tr('Stop the hand in the gold part. Left: '), count), e, stop);
  stop.focus({ preventScroll: true });
  cleanup.push(() => (live = false));
  (function go() {
    if (!live) return;
    const was = t;
    t = now();
    at = (at + (t - was) * (calm ? 0.09 : 0.14)) % 360;
    e.querySelector('.hand')!.setAttribute('transform', `rotate(${at} 100 100)`);
    requestAnimationFrame(go);
  })();
}

export function challenge(name: string, open: () => void, board: () => void) {
  // Leaving this page leads to the games, or to the reward once the locks are open or skipped.
  let passed = false;
  const done = () => {
    if (passed) return;
    passed = true;
    back();
  };
  leave();
  enter(() => {
    leave();
    (passed ? open : board)();
  });
  const LOCKS = [sparks, numbers, dial],
    locks = h('div', { className: 'locks', ariaHidden: 'true' }, ...LOCKS.map(() => h('i', {}, art('Lock')))),
    body = h('div', { className: 'lockbody' }),
    title = h('p', { className: 'mut' });
  let n = 0;
  const next = () => {
    title.textContent = tr`Lock ${n + 1} of ${LOCKS.length}`;
    body.replaceChildren();
    LOCKS[n](body, () => {
      const e = locks.children[n];
      fx('win');
      e.replaceChildren(art('Open lock'));
      e.className = 'got';
      move(e, [{ scale: 1 }, { scale: 1.6, rotate: '-14deg' }, { scale: 1 }], 420);
      n++;
      later(() => {
        if (n < LOCKS.length) return next();
        confetti(120, locks);
        title.textContent = '';
        body.replaceChildren(h('h3', { textContent: tr('All the locks are open!') }));
        move(
          body,
          [
            { scale: 0.8, opacity: 0 },
            { scale: 1, opacity: 1 },
          ],
          300,
        );
        later(done, calm ? 300 : 1100);
      }, 650);
    });
    move(
      body,
      [
        { opacity: 0, translate: '50px 0' },
        { opacity: 1, translate: '0 0' },
      ],
      {
        duration: 260,
        easing: 'ease-out',
      },
    );
    deal(body);
  };
  screen(
    app,
    'final',
    3,
    h(
      'div',
      { className: 'card final' },
      h('h2', { textContent: tr('The final challenge') }),
      h('p', { textContent: tr`Three locks guard “${name}”. Open them one after another.` }),
      locks,
      title,
      body,
      h(
        'p',
        { className: 'row' },
        btn(tr('Back to the games'), () => back(), { className: 'quiet' }),
        btn(tr('Skip and open it'), done, { className: 'quiet' }),
      ),
    ),
  );
  scrollTo(0, 0);
  next();
}
