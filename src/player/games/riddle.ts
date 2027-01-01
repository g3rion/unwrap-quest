import type { Clue } from '../riddle-rules.ts';
import type { Ui, Probe } from '../play.ts';
import { art } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { every, later, now } from '../loop.ts';
import { fx, move } from '../fx.ts';
import { riddle as make, holds } from '../riddle-rules.ts';
// Pictures instead of words, so that the clues read well in every language
const KINDS = [
  ['Dog', 'Cat', 'Owl', 'Frog', 'Penguin', 'Fox', 'Tortoise', 'Panda'],
  ['Apple', 'Cheese', 'Cake', 'Pineapple', 'Doughnut', 'Carrot', 'Burger', 'Grapes'],
  ['Guitar', 'Bicycle', 'Camera', 'Football', 'Kite', 'Umbrella', 'Drum', 'Rocket'],
  ['Cactus', 'Sunflower', 'Tulip', 'Clover', 'Rose', 'Mushroom', 'Fir tree', 'Palm tree'],
];
export default function riddle(u: Ui) {
  const [kinds, houses] = ({ easy: [3, 3], hard: [4, 4] } as Record<string, number[]>)[u.level] || [3, 4],
    pics = shuffle(KINDS.slice(0, kinds)).map((k) => shuffle(k).slice(0, houses)),
    { where, clues } = make(kinds, houses),
    t0 = now(),
    // put[kind][house] is the number of the thing somebody has put there, or -1
    put = pics.map(() => Array(houses).fill(-1));
  let pick: number[] | null = null,
    slips = 0,
    cost = 0;
  const worth = () => Math.max(20, 100 - slips * 10 - Math.max(0, (now() - t0) / 1000 - 210) / 6) - cost;
  const pic = ([k, i]: number[]) => {
    const e = art(pics[k][i]);
    (e as unknown as { title: string }).title = tr(pics[k][i]);
    e.setAttribute('role', 'img');
    e.setAttribute('aria-label', tr(pics[k][i]));
    e.removeAttribute('aria-hidden');
    return e;
  };
  const HOW = {
    same: tr(' is in the same house as '),
    not: tr(' isn’t in the same house as '),
    next: tr(' is right next to '),
    left: tr(' is somewhere to the left of '),
  };
  const say = (c: Clue) =>
    c.how === 'in' ? [pic(c.a), tr` is in house ${c.b + 1}`] : [pic(c.a), HOW[c.how], pic(c.b)];
  const list = h('ul', { className: 'leads' }, ...clues.map((c) => h('li', {}, ...say(c)))),
    street = h('div', { className: 'street' }),
    shelf = h('div', { className: 'things' });
  street.style.setProperty('--n', houses);
  (street as Probe).where = where;
  const known = () => put.map((row) => pics[0].map((_, i) => row.indexOf(i)));
  const paint = () => {
    const w = known();
    // A clue is crossed out or marked once both of its things are somewhere.
    clues.forEach((c, i) => {
      const there = w[c.a[0]][c.a[1]] >= 0 && (c.how === 'in' || w[c.b[0]][c.b[1]] >= 0);
      list.children[i].className = !there ? '' : holds(c, w) ? 'fits' : 'wrong';
    });
    street.replaceChildren(
      ...Array.from({ length: houses }, (_, x) =>
        h(
          'div',
          { className: 'house' },
          h('b', { textContent: x + 1 }),
          ...put.map((row, k) => {
            const b = h('button', { type: 'button', onclick: () => set(k, x) }, row[x] < 0 ? '' : pic([k, row[x]]));
            b.classList.toggle('wait', pick?.[0] === k && row[x] < 0);
            b.setAttribute(
              'aria-label',
              tr`House ${x + 1}, shelf ${k + 1}: ` + (row[x] < 0 ? tr('Empty') : tr(pics[k][row[x]])),
            );
            b.dataset.k = k as unknown as string;
            b.dataset.x = x as unknown as string;
            return b;
          }),
        ),
      ),
    );
    shelf.replaceChildren(
      ...pics.map((row, k) =>
        h(
          'div',
          {},
          ...row.map((name, i) => {
            const b = h(
              'button',
              {
                type: 'button',
                ariaLabel: tr(name),
                disabled: put[k].includes(i),
                onclick: () => {
                  pick = pick?.[0] === k && pick[1] === i ? null : [k, i];
                  fx('tick');
                  paint();
                },
              },
              art(name),
            );
            b.dataset.thing = `${k}-${i}`;
            b.setAttribute('aria-pressed', pick?.[0] === k && pick[1] === i);
            return b;
          }),
        ),
      ),
    );
  };
  const set = (k: number, x: number) => {
    if (u.over()) return;
    u.say('');
    if (pick?.[0] === k) {
      put[k][x] = pick[1];
      pick = null;
      fx('tick');
    } else if (put[k][x] >= 0) {
      // Back into the hand, so that it can go somewhere else
      pick = [k, put[k][x]];
      put[k][x] = -1;
    } else return u.say(tr('Pick a picture for this shelf first, from the row below.'), '');
    paint();
    const e = street.querySelector(`[data-k="${k}"][data-x="${x}"]`);
    move(e!, [{ scale: 0.8 }, { scale: 1.08 }, { scale: 1 }], 200);
    if (put.flat().includes(-1)) return;
    const w = known();
    if (clues.every((c) => holds(c, w))) return u.end(worth(), tr('Everybody is at home. Solved!'), 900);
    slips++;
    u.set(worth());
    u.say(tr('Something doesn’t fit yet. The clues it breaks are marked.'), 'bad');
  };
  paint();
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr('Everything here lives in one of the houses. Use the clues to put it in.'),
    }),
    list,
    street,
    shelf,
    h(
      'div',
      { className: 'row' },
      btn(tr('Start again'), () => {
        if (u.over()) return;
        put.forEach((r) => r.fill(-1));
        pick = null;
        paint();
      }),
      u.hint(
        15,
        () => {
          const w = known(),
            all = where.flatMap((row, k) => row.map((x, i) => [k, i, x])),
            [k, i, x] = shuffle(all.filter(([k, i, x]) => w[k][i] !== x))[0];
          // Whoever sits there moves out.
          const was = put[k].indexOf(i);
          if (was >= 0) put[k][was] = -1;
          put[k][x] = i;
          pick = null;
          later(() => {
            paint();
            if (!put.flat().includes(-1) && clues.every((c) => holds(c, known())))
              u.end(worth(), tr('Everybody is at home. Solved!'), 900);
          }, 0);
          return tr`${tr(pics[k][i])}: house ${x + 1}. It’s there now.`;
        },
        () => (cost = 15),
      ),
    ),
  );
  u.set(100);
  every(() => !u.over() && u.set(worth(), 'Worth ', true), 5000);
  u.timer(400, () => u.end(0, tr('Out of time.')));
}
