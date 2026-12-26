import { tr } from '../../shared/i18n.js';
import { h, btn } from '../../shared/dom.js';
import { D } from '../state.js';
import { every, now } from '../loop.js';
import { fx } from '../fx.js';
import { deal, fits, pour as move, done, solve } from '../pour-rules.js';

export default function pour(u) {
  const COLOURS = [
    ['#ef6b7b', tr('Red')],
    ['#7fb4ff', tr('Blue')],
    ['#ffcf5c', tr('Yellow')],
    ['#6fcf97', tr('Green')],
    ['#c79bf2', tr('Purple')],
    ['#ff9f5a', tr('Orange')],
  ];
  const first = deal({ easy: 4, hard: 6 }[D.level] || 5),
    past = [],
    t0 = now();
  let t = first,
    from = -1,
    cost = 0;
  const worth = () => Math.max(50, 100 - Math.max(0, (now() - t0) / 1000 - 120) / 4) - cost;
  const go = (i, j) => {
    past.push(t);
    t = move(t, i, j);
    from = -1;
    fx('tick');
    paint(j);
    if (done(t)) u.end(worth(), tr('Every glass has one colour.'), 700);
  };
  const tap = (i) => {
    if (u.over()) return;
    if (from === i) from = -1;
    else if (from >= 0 && fits(t[from], t[i])) return go(from, i);
    else from = t[i].length ? i : -1;
    paint();
  };
  const box = h('div', { className: 'glasses' });
  const paint = (into) =>
    box.replaceChildren(
      ...t.map((x, i) => {
        const g = h(
          'button',
          {
            type: 'button',
            className: 'glass' + (i === from ? ' up' : '') + (i === into ? ' into' : ''),
            onclick: () => tap(i),
          },
          ...x.map((c) => {
            const l = h('i');
            l.style.background = COLOURS[c][0];
            return l;
          }),
        );
        g.setAttribute(
          'aria-label',
          tr`Glass ${i + 1}: ` +
            (x.length
              ? [...x]
                  .reverse()
                  .map((c) => COLOURS[c][1])
                  .join(', ')
              : tr('Empty')),
        );
        return g;
      }),
    );
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr(
        'Tap a glass, then the one to pour into. A colour only goes onto the same colour or into an empty glass.',
      ),
    }),
    box,
    h(
      'div',
      { className: 'row' },
      btn(tr('Undo'), () => {
        if (u.over() || !past.length) return;
        t = past.pop();
        from = -1;
        paint();
      }),
      btn(tr('Start again'), () => {
        if (u.over()) return;
        t = first;
        past.length = 0;
        from = -1;
        paint();
      }),
      u.hint(
        10,
        () => {
          const p = solve(t);
          return p
            ? tr`Pour glass ${p[0][0] + 1} into glass ${p[0][1] + 1}.`
            : { free: tr('There is no way on from here. Undo a few moves.') };
        },
        () => (cost = 10),
      ),
    ),
  );
  paint();
  u.set(100);
  every(() => !u.over() && u.set(worth()), 5000);
  u.timer(360, () => u.end(0, tr('Out of time.')));
}
