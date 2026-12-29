import type { Ui } from '../play.ts';
import { art } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h, shuffle } from '../../shared/dom.ts';
import { fx, move } from '../fx.ts';
const turn = (e: HTMLButtonElement) =>
  move(e, [{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
import { later } from '../loop.ts';
const PICS =
  'Strawberry,Octopus,Bicycle,Balloon,Fox,Cactus,Headphones,Doughnut,Owl,Boat,Sock,Lemon,Tortoise,Kite,Dice,Sunflower,Duck,Rocket'.split(
    ',',
  );

export default function pairs(u: Ui) {
  const N = u.by(6, 8, 10),
    // Perfect memory takes about this many turns, so that still pays full points.
    PAR = u.by(10, 13, 16),
    COST = u.by(4, 5, 6);
  const deck = shuffle(
      shuffle(PICS)
        .slice(0, N)
        .flatMap((a) => [a, a]),
    ),
    info = h('p', { className: 'mut' });
  let up: number[] = [],
    turns = 0,
    found = 0;
  const worth = () => Math.max(20, 100 - Math.max(0, turns - PAR) * COST);
  const cards = deck.map((a, i) =>
    h('button', {
      type: 'button',
      ariaLabel: tr`Card ${i + 1}, face down`,
      onclick: () => {
        const c = cards[i];
        if (u.over() || up.length === 2 || up.includes(i) || c.classList.contains('hit')) return;
        c.replaceChildren(art(a));
        c.dataset.pic = a;
        c.classList.add('up');
        turn(c);
        c.setAttribute('aria-label', tr`Card ${i + 1}, ${tr(a)}`);
        fx('tick');
        up.push(i);
        if (up.length < 2) return;
        turns++;
        info.textContent = tr`${turns} ${turns === 1 ? 'turn' : 'turns'}`;
        const [x, y] = up;
        if (deck[x] === deck[y]) {
          up = [];
          cards[x].classList.add('hit');
          cards[y].classList.add('hit');
          for (const k of [x, y])
            move(cards[k], [{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: 300, delay: 160 });
          fx('ok');
          u.set(worth());
          if (++found === N) u.end(worth(), tr`All ${N} pairs in ${turns} turns.`, 500);
          return;
        }
        u.set(worth());
        later(() => {
          for (const k of up) {
            cards[k].replaceChildren();
            delete cards[k].dataset.pic;
            cards[k].classList.remove('up');
            turn(cards[k]);
            cards[k].setAttribute('aria-label', tr`Card ${k + 1}, face down`);
          }
          up = [];
        }, 750);
      },
    }),
  );
  info.textContent = tr('Turn over two cards at a time.');
  u.body.append(info, h('div', { className: 'pairs' }, ...cards));
  u.set(100);
  u.timer(180, () => u.end((found * 32) / N, tr`Out of time, with ${found} of ${N} pairs.`));
}
