import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, rnd } from '../../shared/dom.ts';
import { D } from '../state.ts';
import { lookOf } from '../../shared/games.ts';
import { move } from '../fx.ts';
import { later, cleanup, setKeys, now } from '../loop.ts';

export default function crit(u: Ui) {
  let n = 0,
    sum = 0,
    frozen = false;
  const N = 6,
    plain = lookOf('crit', D);
  u.rounds(6);
  const z = h('div', { className: 'z' }),
    z2 = h('div', { className: 'z z2' }),
    m = h('div', { className: 'm' }),
    lab = h('p', { className: 'mut' });
  let c: number,
    w: number,
    sp,
    t0,
    x = 0;
  const set = () => {
    w = (0.2 - 0.022 * n) * u.by(1.7, 1, 0.85);
    c = 0.2 + rnd(600) / 1000;
    sp = (0.55 + 0.13 * n) * (({ easy: 0.7, hard: 1.25 } as Record<string, number>)[u.level] || 1);
    t0 = now();
    z.style.cssText = `left:${(c - w / 2) * 100}%;width:${w * 100}%`;
    z2.style.cssText = `left:${(c - w / 6) * 100}%;width:${(w / 3) * 100}%`;
    lab.textContent = plain
      ? tr`Try ${n + 1} of ${N}. Press space or the button. Gold gives full points, red gives half.`
      : tr`Shot ${n + 1} of ${N}. Press space or the button. Gold is a crit, red is half.`;
    for (const e of [z, z2]) move(e, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 200);
    frozen = false;
  };
  const fire = () => {
    if (frozen || u.over()) return;
    frozen = true;
    const d = Math.abs(x - c),
      v = d <= w / 6 ? 2 : d <= w / 2 ? 1 : 0;
    sum += v;
    u.add((v * 100) / (2 * N), 100 / N);
    move(m, [{ transform: 'scaleX(1)' }, { transform: `scaleX(${v === 2 ? 9 : 4})` }, { transform: 'scaleX(1)' }], 300);
    if (v)
      move(
        v === 2 ? z2 : z,
        [{ filter: 'brightness(1)' }, { filter: 'brightness(1.8)' }, { filter: 'brightness(1)' }],
        420,
      );
    u.say(
      (plain ? [tr('Miss.'), tr('Close.'), tr('Bullseye!')] : [tr('Miss.'), tr('Hit.'), tr('Crit!')])[v],
      v ? 'ok' : 'bad',
    );
    n++;
    if (n >= N)
      u.end(
        (sum * 100) / (2 * N),
        plain ? tr`${sum} of ${2 * N} points on the target.` : tr`${sum} of ${2 * N} damage.`,
        900,
      );
    else later(set, 800);
  };
  u.body.append(
    lab,
    h('div', { className: 'crit' }, z, z2, m), // Fires on press. A click only counts on release, which put the marker about 5% further on.
    btn(plain ? tr('Stop!') : tr('Fire'), (e) => e.detail === 0 && fire(), {
      className: 'main',
      onpointerdown: (e) => e.button === 0 && fire(),
    }),
  );
  document.activeElement && (document.activeElement as HTMLElement).blur();
  setKeys((e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) fire();
    }
  });
  set();
  let live = true;
  cleanup.push(() => (live = false));
  (function f() {
    if (!live) return;
    if (!frozen) {
      const p = (((now() - t0!) / 1000) * sp!) % 2;
      x = p < 1 ? p : 2 - p;
      m.style.left = x * 100 + '%';
    }
    requestAnimationFrame(f);
  })();
}
