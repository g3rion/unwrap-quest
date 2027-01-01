import type { Ui } from '../play.ts';
import { art } from '../../shared/art.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd, shuffle } from '../../shared/dom.ts';
import { fx, move } from '../fx.ts';
// Things that look alike. One stands in for the other in the second picture.
const TWINS =
  'Apple/Tomato,Lemon/Pear,Dog/Bear,Cat/Fox,Fir tree/Leafy tree,Tulip/Rose,Car/Taxi,Bus/Tram,Football/Basketball,Moon/Star,Fish/Dolphin,Butterfly/Bee,Biscuit/Doughnut,Balloon/Kite,Umbrella/Parasol,House/Cottage,Frog/Tortoise,Cherries/Strawberry,Bell/Present,Cap/Top hat,Carrot/Pepper,Pig/Cow,Sunflower/Flower,Candle/Light bulb'
    .split(',')
    .map((p) => p.split('/'));

export default function spot(u: Ui) {
  const N = 5,
    [W, H] = ({ easy: [5, 4], hard: [6, 6] } as Record<string, number[]>)[u.level] || [5, 5],
    bag = shuffle([...TWINS, ...TWINS, ...TWINS].slice(0, W * H)).map((t) => shuffle(t)),
    odd = new Set(shuffle([...bag.keys()]).slice(0, N)),
    found = new Set();
  let slips = 0;
  const worth = () => Math.max(0, found.size * (100 / N) - slips * 5);
  const pick = (i: number) => {
    if (u.over() || found.has(i)) return;
    if (!odd.has(i)) {
      slips++;
      for (const s of sides)
        move(
          s.children[i],
          [0, -6, 5, -3, 0].map((x) => ({ translate: `${x}px 0` })),
          240,
        );
      u.say(tr('These two are the same. That cost 5 points.'), 'bad');
      return u.set(worth(), 'Score ');
    }
    found.add(i);
    [...sides[0].children, ...sides[1].children].forEach((e, k) => k % (W * H) === i && e.classList.add('hit'));
    fx('ok');
    u.say(tr`Found ${found.size} of ${N}.`, '');
    u.set(worth(), 'Score ');
    if (found.size === N) u.end(worth(), tr('You found every difference.'), 700);
  };
  const side = (second: boolean) => {
    const e = h(
      'div',
      { className: 'scene' },
      ...bag.map((t, i) => {
        const name = t[second && odd.has(i) ? 1 : 0],
          b = h(
            'button',
            {
              type: 'button',
              ariaLabel: `${tr(name)}, ${tr`row ${((i / W) | 0) + 1}, column ${(i % W) + 1}`}`,
              onclick: () => pick(i),
            },
            art(name),
          );
        b.dataset.pic = name;
        return b;
      }),
    );
    e.style.setProperty('--w', W);
    return e;
  };
  const sides = [side(false), side(true)];
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr`The two pictures differ in ${N} places. Tap them. A wrong tap costs 5 points.`,
    }),
    h('div', { className: 'scenes' }, ...sides),
  );
  u.timer(120, () => {
    odd.forEach((i) => found.has(i) || sides[1].children[i].classList.add('miss'));
    u.end(worth(), tr`Out of time, with ${found.size} of ${N} found.`, 600);
  });
}
