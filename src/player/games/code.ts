import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { P } from '../state.ts';
import { was } from '../match.ts';
import { move, fx } from '../fx.ts';

export default function code(u: Ui) {
  const COL = [
      [tr('R'), '#ef6b7b'],
      [tr('G'), '#6fcf97'],
      [tr('B'), '#7fb4ff'],
      [tr('Y'), '#ffcf5c'],
      [tr('W'), '#eaf0e8'],
      [tr('P'), '#c79bf2'],
      [tr('O'), '#f2914a'],
      [tr('T'), '#3fb8b0'],
    ].slice(0, u.by(5, 6, 8)),
    // How long the code is, and what it is worth after each try
    N = u.by(4, 4, 5),
    CODE = u.by(
      [100, 100, 100, 100, 100, 95, 85, 70],
      [100, 100, 100, 100, 95, 85, 70, 55],
      [100, 100, 100, 100, 100, 95, 85, 72, 58, 44],
    ),
    sec = shuffle(COL.map((_, i) => i)).slice(0, N),
    hist: { g: number[]; a: number; b: number }[] = [];
  let cur: number[] = [];
  const ball = (i: number) => {
    const b = h('span', { className: 'ball', textContent: COL[i][0] });
    b.style.background = COL[i][1];
    return b;
  };
  const pop = (i: number, from: number) =>
    move(
      u.body.querySelectorAll('.bau')[hist.length].children[i],
      [{ transform: `scale(${from})` }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'none' }],
      { duration: 200, easing: 'ease-out' },
    );
  const show = () => {
    const row = (a: number[], t?: string) =>
      h(
        'div',
        { className: 'bau' },
        ...Array.from({ length: N }, (_, i) => (a[i] == null ? h('span', { className: 'ball e' }) : ball(a[i]))),
        t ? h('span', { textContent: t }) : '',
      );
    u.body.replaceChildren(
      h('p', { className: 'mut', textContent: tr`${N} different colours, no repeats. You get ${CODE.length} tries.` }),
      ...hist.map((x) => row(x.g, tr`${x.a} in place, ${x.b} misplaced`)),
      row(cur),
      h(
        'div',
        { className: 'row', style: 'margin:14px 0' },
        ...COL.map((c, i) => {
          const b = btn(
            c[0],
            () => {
              if (cur.length >= N) return;
              cur.push(i);
              show();
              pop(cur.length - 1, 0.2);
            },
            { className: 'ball' },
          );
          b.style.background = c[1];
          b.setAttribute(
            'aria-label',
            [tr('Red'), tr('Green'), tr('Blue'), tr('Yellow'), tr('White'), tr('Purple'), tr('Orange'), tr('Teal')][i],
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
            for (let c = 0; c < COL.length; c++)
              b += Math.min(g.filter((x) => x === c).length, sec.filter((x) => x === c).length);
            g.forEach((x, i) => (a += (x === sec[i]) as unknown as number));
            hist.push({ g, a, b: b - a });
            cur = [];
            show();
            u.set(CODE[Math.min(CODE.length - 1, hist.length)]);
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
            if (a === N) u.end(CODE[hist.length - 1], w, 500);
            else if (hist.length >= CODE.length) u.end(0, w, 500);
          },
          { className: 'main', disabled: cur.length < N },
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
