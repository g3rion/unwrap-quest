import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, rnd } from '../../shared/dom.ts';
import { later } from '../loop.ts';
import { fx, move } from '../fx.ts';
const ROUNDS = 5;
// How different two colours look: the distance in OKLab, where equal steps look equal. 100 is black against white.
export const oklab = ([H, s, l]: number[]) => {
  s /= 100;
  l /= 100;
  const f = (n: number) => {
      const k = (n + H / 30) % 12;
      return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    },
    [r, g, b] = [f(0), f(8), f(4)].map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)),
    [L, M, S] = [
      0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b,
      0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b,
      0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b,
    ].map(Math.cbrt);
  return [
    0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S,
    1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S,
    0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S,
  ];
};
export const apart = (a: number[], b: number[]) => Math.hypot(...oklab(a).map((x, i) => x - oklab(b)[i])) * 100;
const css = ([a, b, c]: number[]) => `hsl(${a} ${b}% ${c}%)`;
export default function shade(u: Ui) {
  // Up to this far away it's as good as the same, and from that far on it's worth nothing.
  const [near, far] = ({ easy: [5, 30], hard: [2.5, 18] } as Record<string, number[]>)[u.level] || [3.5, 22];
  let i = 0;
  const round = () => {
    const three = u.level !== 'easy',
      goal = [rnd(72) * 5, three ? 35 + rnd(60) : 75, 28 + rnd(46)],
      mine = [180, three ? 50 : 75, 50];
    let done = false,
      cost = 0;
    const box = h('div', { className: 'shade' }, h('div'), h('div')),
      info = h('p', {
        className: 'mut',
        textContent: tr`Colour ${i + 1} of ${ROUNDS}. Make the right half like the left one.`,
      });
    (box as Probe).goal = goal;
    (box.firstChild as HTMLElement).style.background = css(goal);
    const rows = (
      [
        [tr('Colour'), 0, 359],
        [tr('Strength'), 0, 100],
        [tr('Brightness'), 0, 100],
      ] as [string, number, number][]
    ).map(([name, min, max], k) => {
      const r = h('input', {
        type: 'range',
        min,
        max,
        step: 1,
        ariaLabel: name,
        oninput: () => {
          mine[k] = +r.value;
          paint();
        },
      });
      r.value = mine[k] as unknown as string;
      return h('label', { className: 'mixer', hidden: k === 1 && !three }, h('span', { textContent: name }), r);
    });
    const paint = () => {
      (box.lastChild as HTMLElement).style.background = css(mine);
      const bars = [
        Array.from({ length: 13 }, (_, k) => css([k * 30, mine[1], mine[2]])),
        [0, 50, 100].map((x) => css([mine[0], x, mine[2]])),
        [0, 50, 100].map((x) => css([mine[0], mine[1], x])),
      ];
      rows.forEach((r, k) => r.style.setProperty('--ramp', `linear-gradient(90deg, ${bars[k].join(', ')})`));
    };
    const over = (late?: boolean) => {
      if (done || u.over()) return;
      done = true;
      u.stop!();
      const d = apart(goal, mine),
        share = late && !touched() ? 0 : Math.max(0, Math.min(1, 1 - (d - near) / (far - near))),
        pts = Math.max(0, (100 / ROUNDS) * share - cost);
      box.classList.add('met');
      fx(share > 0.5 ? 'ok' : 'bad');
      move(box, [{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], 300);
      u.say(
        share === 1
          ? tr('Nobody could tell them apart.')
          : share > 0.7
            ? tr('Very close.')
            : share > 0.3
              ? tr('Not far off.')
              : tr('That’s another colour.'),
        '',
      );
      u.add(pts, 100 / ROUNDS);
      later(next, 1400);
    };
    const touched = () => mine[0] !== 180 || mine[2] !== 50 || (three && mine[1] !== 50);
    paint();
    u.body.replaceChildren(
      info,
      box,
      ...rows,
      h(
        'div',
        { className: 'row' },
        btn(tr('That’s it'), () => over(), { className: 'main' }),
        u.hint(
          3,
          () => {
            mine[0] = goal[0];
            (rows[0].lastChild as HTMLInputElement).value = goal[0] as unknown as string;
            paint();
            return tr('The first slider is right now.');
          },
          () => (cost = 3),
        ),
      ),
    );
    u.slide();
    u.timer(60, () => over(true));
  };
  const next = () => {
    if (++i >= ROUNDS) return u.end(u.raw || 0, tr('A good eye pays off.'));
    u.say('');
    u.turn();
    round();
  };
  u.rounds(ROUNDS);
  round();
}
