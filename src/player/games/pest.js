import { tr } from '../../shared/i18n.js';
import { h, rnd } from '../../shared/dom.js';
import { move, fx } from '../fx.js';
import { later, now } from '../loop.js';

export default function pest(u) {
  const cells = Array.from({ length: 12 }, () => h('button', { type: 'button' })),
    BAD = ['🦎', '🪲', '👾', '🦀'],
    SEC = 28;
  let shown = 0,
    hitn = 0,
    slip = 0;
  const up = () => u.set(Math.min(100, ((hitn / Math.max(12, shown)) * 1.12 - slip * 0.05) * 100), 'Score ');
  cells.forEach((c, i) => {
    c.setAttribute('aria-label', tr('Hole ') + (i + 1));
    c.onpointerdown = c.onclick = () => {
      if (u.over() || !c.k) return;
      const k = c.k;
      c.k = 0;
      clearTimeout(c.t);
      if (k === 1) {
        hitn++;
        fx('tick');
        c.textContent = '💥';
      } else {
        slip++;
        fx('bad');
        c.textContent = '💔';
      }
      move(c, [{ transform: 'scale(1.35) rotate(8deg)' }, { transform: 'none' }], 200);
      up();
      setTimeout(() => {
        if (!c.k) c.textContent = '';
      }, 220);
    };
  });
  u.body.append(
    h('p', { textContent: tr('Hit the monsters as they pop up. Leave the presents alone.') }),
    h('div', { className: 'pest' }, ...cells),
  );
  u.slide();
  const t0 = now();
  const spawn = () => {
    if (u.over()) return;
    const k = (now() - t0) / SEC / 1000,
      free = cells.filter((c) => !c.k);
    if (free.length) {
      const c = free[rnd(free.length)],
        good = rnd(4) > 0;
      c.k = good ? 1 : 2;
      if (good) shown++;
      c.textContent = good ? BAD[rnd(4)] : '🎁';
      move(c, [{ transform: 'translateY(18px) scale(.5)' }, { transform: 'none' }], 130);
      c.t = setTimeout(
        () => {
          c.k = 0;
          move(c, [{ transform: 'none' }, { transform: 'translateY(18px) scale(.4)', opacity: 0 }], 130);
          setTimeout(() => {
            if (!c.k) c.textContent = '';
          }, 120);
        },
        1350 - 450 * k,
      );
    }
    later(spawn, 820 - 400 * k);
  };
  later(spawn, 700);
  u.timer(SEC, () =>
    u.end(
      ((hitn / Math.max(1, shown)) * 1.12 - slip * 0.05) * 100,
      tr`You hit ${hitn} of ${shown} monsters${slip ? tr` and ${slip} ${slip === 1 ? 'present' : 'presents'}` : ''}.`,
    ),
  );
}
