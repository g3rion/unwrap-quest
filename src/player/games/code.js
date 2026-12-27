import { tr } from '../../shared/i18n.js';
import { h, btn, shuffle } from '../../shared/dom.js';
import { P } from '../state.js';
import { was } from '../match.js';
import { move, fx } from '../fx.js';
const CODE = [100, 100, 100, 100, 95, 85, 70, 55];

export default function code(u) {
  const COL = [
      [tr('R'), '#ef6b7b'],
      [tr('G'), '#6fcf97'],
      [tr('B'), '#7fb4ff'],
      [tr('Y'), '#ffcf5c'],
      [tr('W'), '#eaf0e8'],
      [tr('P'), '#c79bf2'],
    ],
    sec = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4),
    hist = [];
  let cur = [];
  const ball = (i) => {
    const b = h('span', { className: 'ball', textContent: COL[i][0] });
    b.style.background = COL[i][1];
    return b;
  };
  const pop = (i, from) =>
    move(
      u.body.querySelectorAll('.bau')[hist.length].children[i],
      [{ transform: `scale(${from})` }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'none' }],
      { duration: 200, easing: 'ease-out' },
    );
  const show = () => {
    const row = (a, t) =>
      h(
        'div',
        { className: 'bau' },
        ...Array.from({ length: 4 }, (_, i) => (a[i] == null ? h('span', { className: 'ball e' }) : ball(a[i]))),
        t ? h('span', { textContent: t }) : '',
      );
    u.body.replaceChildren(
      h('p', { className: 'mut', textContent: tr('Four different colours, no repeats. You get eight tries.') }),
      ...hist.map((x) => row(x.g, tr`${x.a} in place, ${x.b} misplaced`)),
      row(cur),
      h(
        'div',
        { className: 'row', style: 'margin:14px 0' },
        ...COL.map((c, i) => {
          const b = btn(
            c[0],
            () => {
              if (cur.length > 3) return;
              cur.push(i);
              show();
              pop(cur.length - 1, 0.2);
            },
            { className: 'ball' },
          );
          b.style.background = c[1];
          b.setAttribute(
            'aria-label',
            [tr('Red'), tr('Green'), tr('Blue'), tr('Yellow'), tr('White'), tr('Purple')][i],
          );
          return b;
        }),
      ),
      h(
        'div',
        { className: 'row' },
        btn(
          tr('Check'),
          () => {
            if (u.over()) return;
            const g = cur;
            let a = 0,
              b = 0;
            for (let c = 0; c < 6; c++)
              b += Math.min(g.filter((x) => x === c).length, sec.filter((x) => x === c).length);
            g.forEach((x, i) => (a += x === sec[i]));
            hist.push({ g, a, b: b - a });
            cur = [];
            show();
            u.set(CODE[Math.min(7, hist.length)]);
            {
              const e = u.body.querySelectorAll('.bau')[hist.length - 1];
              [...e.children].forEach((c, i) =>
                move(
                  c,
                  [
                    { transform: 'scale(.4)', opacity: 0.2 },
                    { transform: 'none', opacity: 1 },
                  ],
                  { duration: 220, delay: i * 70, fill: 'backwards' },
                ),
              );
              fx('tick');
            }
            const w = tr('The code was ') + sec.map((i) => COL[i][0]).join(' ') + '.';
            if (a === 4) u.end(CODE[hist.length - 1], w, 500);
            else if (hist.length >= 8) u.end(0, w, 500);
          },
          { className: 'main', disabled: cur.length < 4 },
        ),
        btn(
          tr('Undo'),
          () => {
            cur.pop();
            show();
            pop(cur.length, 1.3);
          },
          { disabled: !cur.length },
        ),
      ),
    );
  };
  show();
  u.slide();
  u.set(100);
  u.timer(300, () => u.end(0, tr('Out of time.')));
}
