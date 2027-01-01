import type { Ui, Probe } from '../play.ts';
import { art } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { move, fx } from '../fx.ts';
import { later, now } from '../loop.ts';

export default function pest(u: Ui) {
  const cells = Array.from({ length: 12 }, () => h('button', { type: 'button' })),
    BAD = ['Lizard', 'Beetle', 'Alien', 'Crab'],
    SEC = 28,
    // How long a monster stays and how soon the next one comes, in ms, at the start and by how much less at the end;
    // how many of ten are presents, and what hitting one costs.
    [stay, less, gap, sooner, gifts, cost] = (
      {
        easy: [1250, 400, 780, 380, 3, 0.05],
        hard: [820, 300, 540, 270, 4, 0.1],
      } as Record<string, number[]>
    )[u.level] || [980, 360, 640, 320, 3, 0.08];
  let shown = 0,
    hitn = 0,
    slip = 0;
  const worth = (of: number) => Math.min(100, ((hitn / of) * 1.06 - slip * cost) * 100),
    up = () => u.set(worth(Math.max(12, shown)), 'Score ');
  cells.forEach((c, i) => {
    c.setAttribute('aria-label', tr('Hole ') + (i + 1));
    c.onpointerdown = c.onclick = () => {
      if (u.over() || !(c as Probe).k) return;
      const k = (c as Probe).k;
      (c as Probe).k = 0;
      clearTimeout((c as Probe).t);
      if (k === 1) {
        hitn++;
        fx('tick');
        c.replaceChildren(art('Bang'));
      } else {
        slip++;
        fx('bad');
        c.replaceChildren(art('Broken heart'));
      }
      move(c, [{ transform: 'scale(1.35) rotate(8deg)' }, { transform: 'none' }], 200);
      up();
      setTimeout(() => {
        if (!(c as Probe).k) c.textContent = '';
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
      free = cells.filter((c) => !(c as Probe).k);
    if (free.length) {
      const c = free[rnd(free.length)],
        good = rnd(10) >= gifts;
      (c as Probe).k = good ? 1 : 2;
      if (good) shown++;
      c.replaceChildren(art(good ? BAD[rnd(4)] : 'Present'));
      move(c, [{ transform: 'translateY(18px) scale(.5)' }, { transform: 'none' }], 130);
      (c as Probe).t = setTimeout(
        () => {
          (c as Probe).k = 0;
          move(c, [{ transform: 'none' }, { transform: 'translateY(18px) scale(.4)', opacity: 0 }], 130);
          setTimeout(() => {
            if (!(c as Probe).k) c.textContent = '';
          }, 120);
        },
        stay - less * k,
      );
    }
    // Now and then two come at once.
    later(spawn, rnd(6) ? gap - sooner * k : 90);
  };
  later(spawn, 700);
  u.timer(SEC, () => {
    // Nobody could reach the ones that are still up when the time ends.
    shown -= cells.filter((c) => (c as Probe).k === 1).length;
    u.end(
      worth(Math.max(1, shown)),
      tr`You hit ${hitn} of ${shown} monsters${slip ? tr` and ${slip} ${slip === 1 ? 'present' : 'presents'}` : ''}.`,
    );
  });
}
