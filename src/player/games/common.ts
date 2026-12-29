import type { Ui } from '../play.ts';
import { art } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd, shuffle } from '../../shared/dom.ts';
import { fx, move } from '../fx.ts';
import { later } from '../loop.ts';
import { deck } from '../deck.ts';
const PICS =
  'Apple,Banana,Grapes,Strawberry,Watermelon,Pineapple,Carrot,Corn,Mushroom,Avocado,Cheese,Pretzel,Burger,Doughnut,Lollipop,Candy,Cake,Coffee,Dog,Cat,Panda,Lion,Pig,Frog,Tortoise,Penguin,Owl,Elephant,Giraffe,Octopus,Fish,Dolphin,Crab,Butterfly,Bee,Cactus,Sunflower,Tulip,Clover,Palm tree,Rainbow,Snowman,Flame,Star,Moon,Lightning,Wave,Car,Tractor,Rocket,Helicopter,Boat,Bicycle,Football,Dice,Balloon,Present,Teddy,Guitar,Drum,Headphones,Camera,Light bulb,Key,Bell,Scissors,Crown,Glasses,Umbrella,Ghost,Robot,Pumpkin,Trophy,Target,Magnet,Sock'.split(
    ',',
  );
// Where the pictures lie on a round card: one in the middle, when there are many, and the others around it.
const seats = (k: number) => {
  const core = k > 6 ? 1 : 0,
    ring = k - core,
    turn = rnd(360);
  return [
    ...(core ? [[50, 50]] : []),
    ...Array.from({ length: ring }, (_, i) => {
      const a = ((turn + (i * 360) / ring) * Math.PI) / 180,
        r = ring > 6 ? 35 : 30;
      return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
    }),
  ];
};

export default function common(u: Ui) {
  const N = 12,
    n = ({ easy: 3, hard: 7 } as Record<string, number>)[u.level] || 5,
    pics = shuffle(PICS),
    cards = shuffle(deck(n));
  let i = 0,
    good = 0,
    slips = 0,
    done = false;
  const worth = () => Math.max(0, (good * 100) / N - slips * 4);
  const card = (all: number[], both: number | undefined) => {
    const at = seats(all.length),
      size = all.length > 6 ? 15 : all.length > 4 ? 18 : 23;
    return h(
      'div',
      { className: 'disc' },
      ...shuffle(all).map((k, j) => {
        const b = h('button', {
          type: 'button' as const,
          ariaLabel: tr(pics[k]),
          onclick: () => pick(b, k === both),
        });
        b.append(art(pics[k]));
        b.dataset.pic = pics[k];
        b.style.cssText = `left:${at[j][0]}%;top:${at[j][1]}%;rotate:${rnd(360)}deg;font-size:${size * (0.85 + rnd(40) / 100)}cqw`;
        return b;
      }),
    );
  };
  const pick = (b: HTMLButtonElement, right: boolean) => {
    if (done || u.over()) return;
    if (!right) {
      slips++;
      move(
        b,
        [0, -6, 5, -3, 0].map((x) => ({ translate: `${x}px 0` })),
        240,
      );
      u.say(tr('Only on one of them. That cost 4 points.'), 'bad');
      return u.set(worth(), 'Score ');
    }
    done = true;
    good++;
    u.body
      .querySelectorAll<HTMLElement>('.disc button')
      .forEach((e) => e.classList.toggle('hit', e.dataset.pic === b.dataset.pic));
    fx('ok');
    u.say('');
    u.pip('full');
    u.set(worth(), 'Score ');
    later(next, 420);
  };
  const next = () => {
    if (i >= N) return u.end(worth(), slips ? tr`All ${N} found, with ${slips} wrong taps.` : tr`All ${N} found.`);
    const [a, b] = [cards[i % cards.length], cards[(i + 1) % cards.length]],
      both = a.find((k) => b.includes(k));
    i++;
    done = false;
    u.turn();
    u.body.replaceChildren(
      h('p', { className: 'mut', textContent: tr('One picture is on both cards. Tap it.') }),
      h('div', { className: 'discs' }, card(a, both), card(b, both)),
    );
    u.slide();
  };
  u.rounds(N);
  next();
  u.timer(100, () => u.end(worth(), tr`Out of time, with ${good} of ${N} found.`));
}
