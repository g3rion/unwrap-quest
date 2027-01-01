import type { Level } from '../../shared/types.ts';
import type { Ui, Probe } from '../play.ts';
import { art } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h } from '../../shared/dom.ts';
import { later } from '../loop.ts';
import { fx, move } from '../fx.ts';
import { fleet, ring } from '../ships-rules.ts';
const SEA: Partial<Record<Level, [number, number[], number]>> = {
  easy: [7, [3, 3, 2], 14],
  hard: [9, [4, 3, 2, 2, 2], 20],
};
export default function ships(u: Ui) {
  // The size of the sea, the ships, and how many misses cost nothing
  const [n, lengths, free] = SEA[u.level] || [8, [4, 3, 2, 2], 18],
    all = fleet(n, lengths),
    left = all.map((s) => new Set(s)),
    MOST = free + 22;
  let misses = 0,
    cost = 0;
  const worth = () => Math.max(10, 100 - Math.max(0, misses - free) * 4) - cost;
  const info = h('p', { className: 'mut' }),
    list = h('div', { className: 'fleet', role: 'img' }),
    cells = Array.from({ length: n * n }, (_, i) =>
      h('button', {
        type: 'button',
        ariaLabel: tr`Row ${((i / n) | 0) + 1}, place ${(i % n) + 1}`,
        onclick: () => shoot(i),
      }),
    ),
    sea = h('div', { className: 'ships' }, ...cells);
  sea.style.setProperty('--n', n);
  (sea as Probe).fleet = all;
  const paint = () => {
    list.replaceChildren(
      ...lengths.map((len, k) =>
        h('span', { className: left[k].size ? '' : 'sunk' }, ...Array.from({ length: len }, () => h('i'))),
      ),
    );
    const afloat = left.filter((s) => s.size).length;
    list.setAttribute('aria-label', tr`Ships still afloat: ${afloat}`);
    info.textContent = tr`Misses: ${misses}, ${free} are free.`;
  };
  const mark = (i: number, cls: string, text: string) => {
    cells[i].className = cls;
    cells[i].disabled = true;
    cells[i].setAttribute('aria-label', `${tr`Row ${((i / n) | 0) + 1}, place ${(i % n) + 1}`}: ${text}`);
  };
  const shoot = (i: number) => {
    if (u.over() || cells[i].disabled) return;
    const k = all.findIndex((s) => s.includes(i));
    if (k < 0) {
      misses++;
      mark(i, 'water', tr('water'));
      move(cells[i], [{ scale: 0.6 }, { scale: 1.1 }, { scale: 1 }], 260);
      fx('tick');
      u.set(worth());
      paint();
      if (misses >= MOST) {
        all.flat().forEach((c) => cells[c].classList.contains('hit') || cells[c].classList.add('shown'));
        const down = left.filter((s) => !s.size).length;
        u.end(down * 6, tr`Out of shots. You sank ${down} of ${all.length} ships.`, 1200);
      }
      return;
    }
    left[k].delete(i);
    mark(i, 'hit', tr('hit'));
    cells[i].append(art('Bang'));
    move(cells[i], [{ scale: 0.4 }, { scale: 1.25 }, { scale: 1 }], 320);
    if (left[k].size) u.say(tr('Hit!'), 'ok');
    else {
      // Around a ship there is only water, so nobody has to look there.
      all[k].forEach((c, j) => {
        cells[c].classList.add('sunk');
        for (const r of ring(c, n)) if (!cells[r].disabled) mark(r, 'water', tr('water'));
        move(cells[c], [{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 0' }], {
          duration: 420,
          delay: j * 70,
        });
      });
      u.say(tr`Sunk! That was a ship of ${all[k].length}.`, 'ok');
    }
    paint();
    if (left.every((s) => !s.size)) u.end(worth(), tr`The whole fleet is down, with ${misses} misses.`, 900);
  };
  paint();
  u.body.append(
    info,
    list,
    sea,
    h(
      'div',
      { className: 'row' },
      u.hint(
        10,
        () => {
          const i = [...left.filter((s) => s.size).sort((a, b) => b.size - a.size)[0]][0];
          for (let c = 0; c < n; c++) cells[((i / n) | 0) * n + c].classList.add('glow');
          later(() => cells.forEach((c) => c.classList.remove('glow')), 5000);
          return tr`There is a ship in row ${((i / n) | 0) + 1}.`;
        },
        () => (cost = 10),
      ),
    ),
  );
  u.set(100);
  u.timer(300, () => {
    const down = left.filter((s) => !s.size).length;
    u.end(down * 6, tr('Out of time.'));
  });
}
