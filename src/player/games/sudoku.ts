import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import { every, now, setKeys } from '../loop.ts';
import { move as animate, fx } from '../fx.ts';
import { make, near } from '../sudoku-grid.ts';

export default function sudoku(u: Ui) {
  const { g, full } = make(({ easy: 22, hard: 13 } as Record<string, number>)[u.level] || 17),
    at = [...g],
    t0 = now();
  let on = g.indexOf(0),
    cost = 0;
  const worth = () => Math.max(50, 100 - Math.max(0, (now() - t0) / 1000 - 150) / 4) - cost;
  const cells = g.map((v, i) =>
    h('button', {
      type: 'button',
      onclick: () => {
        on = i;
        paint();
      },
    }),
  );
  const paint = () => {
    cells.forEach((c, i) => {
      const bad = at[i] && near[i].some((k) => at[k] === at[i]);
      c.textContent = (at[i] || '') as string;
      c.className =
        (g[i] ? 'given' : '') +
        (i === on ? ' on' : at[on] && at[i] === at[on] ? ' same' : '') +
        (bad ? ' bad' : '') +
        (i % 6 === 2 ? ' right' : '') +
        ([1, 3].includes((i / 6) | 0) ? ' low' : '');
      c.setAttribute('aria-label', tr`Row ${((i / 6) | 0) + 1}, column ${(i % 6) + 1}, ${at[i] || 'empty'}`);
    });
  };
  const put = (v: number) => {
    if (u.over() || g[on]) return;
    at[on] = v;
    fx('tick');
    paint();
    if (v) animate(cells[on], [{ transform: 'scale(1.3)' }, { transform: 'none' }], 160);
    // A row, column or box that has just been finished lights up.
    const row = (on / 6) | 0,
      col = on % 6,
      part = (k: number) => ((k / 12) | 0) * 2 + (((k % 6) / 3) | 0);
    for (const same of [
      (k: number) => ((k / 6) | 0) === row,
      (k: number) => k % 6 === col,
      (k: number) => part(k) === part(on),
    ]) {
      const all = [...at.keys()].filter(same);
      if (v && new Set(all.map((k) => at[k])).size === 6 && all.every((k) => at[k]))
        all.forEach((k, i) =>
          animate(cells[k], [{ filter: 'none' }, { filter: 'brightness(1.9)' }, { filter: 'none' }], {
            duration: 340,
            delay: i * 45,
          }),
        );
    }
    if (at.every(Boolean) && at.every((v, i) => near[i].every((k) => at[k] !== v)))
      u.end(worth(), tr('Every number is in its place.'), 500);
    else if (at.every(Boolean)) u.say(tr('Full, but some numbers repeat. They are marked in red.'), 'bad');
  };
  setKeys((e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6 }[e.key];
    if (step) {
      e.preventDefault();
      on = (on + step + 36) % 36;
      cells[on].focus();
      paint();
    } else if (/^[1-6]$/.test(e.key)) put(+e.key);
    else if (/^(Backspace|Delete|0)$/.test(e.key)) put(0);
  });
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr('Every row, every column and every box holds the numbers 1 to 6, each of them once.'),
    }),
    h('div', { className: 'sudoku' }, ...cells),
    h(
      'div',
      { className: 'digits' },
      ...[1, 2, 3, 4, 5, 6].map((v) => btn(String(v), () => put(v))),
      btn('⌫', () => put(0), { ariaLabel: tr('Delete') }),
    ),
    u.hint(
      10,
      () => {
        const wrong = at.findIndex((v, i) => v && v !== full[i]),
          i = wrong >= 0 ? wrong : g[on] || at[on] ? at.indexOf(0) : on;
        on = i;
        at[i] = full[i];
        g[i] = full[i];
        paint();
        if (at.every(Boolean)) u.end(worth() - 10, tr('Every number is in its place.'), 500);
        return tr`Row ${((i / 6) | 0) + 1}, square ${(i % 6) + 1} is ${full[i]}. It’s on the grid now.`;
      },
      () => (cost = 10),
    ),
  );
  u.set(100);
  paint();
  every(() => !u.over() && u.set(worth()), 5000);
  u.timer(420, () => u.end(0, tr('Out of time.')));
}
