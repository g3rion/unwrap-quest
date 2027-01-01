import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import { later } from '../loop.ts';
import { fx, move } from '../fx.ts';
import { SEATS, deal, free, fits } from '../peaks-rules.ts';
const SUITS = ['♠', '♥', '♣', '♦'];
export default function peaks(u: Ui) {
  const { cards, stock, way } = deal(),
    N = SEATS.length;
  let gone: number[] = [],
    s = 0,
    top = stock[0],
    past: [number[], number, number][] = [],
    streak = 0,
    cost = 0,
    undo = u.by(Infinity, Infinity, 3);
  const RANKS = [tr('A'), '2', '3', '4', '5', '6', '7', '8', '9', '10', tr('J'), tr('Q'), tr('K')],
    // The number of a card decides its suit, too.
    name = (c: number) => RANKS[c % 13] + SUITS[(c / 13) | 0],
    face = (c: number) => {
      const e = h('span', { className: 'face' + (((c / 13) | 0) % 2 ? ' red' : '') });
      e.append(h('b', { textContent: RANKS[c % 13] }), h('i', { textContent: SUITS[(c / 13) | 0] + '\uFE0E' }));
      return e;
    };
  const worth = () => Math.max(0, (gone.length * 100) / N - cost);
  const all = SEATS.map(([x, y], i) => {
      const b = h('button', { type: 'button', onclick: () => take(i) }, face(cards[i]));
      b.style.cssText = `--x:${x};--y:${y}`;
      return b;
    }),
    table = h('div', { className: 'peaks' }, ...all),
    pile = h('div', { className: 'pile' }),
    more = h('button', { type: 'button', className: 'stock', onclick: () => next() }),
    info = h('p', { className: 'mut' });
  (table as Probe).way = way;
  const paint = () => {
    all.forEach((b, i) => {
      const open = free(gone, i);
      b.hidden = gone.includes(i);
      b.classList.toggle('down', !open);
      b.disabled = !open;
      b.setAttribute('aria-label', open ? name(cards[i]) : tr('Face down'));
    });
    pile.replaceChildren(face(top));
    pile.setAttribute('aria-label', tr`On the pile: ${name(top)}`);
    more.textContent = (stock.length - 1 - s) as unknown as string;
    more.disabled = s >= stock.length - 1;
    more.setAttribute('aria-label', tr`New card, ${stock.length - 1 - s} left`);
    info.textContent = tr`${N - gone.length} cards to clear.`;
  };
  const stuck = () => s >= stock.length - 1 && !SEATS.some((_, i) => free(gone, i) && fits(cards[i], top));
  const after = () => {
    paint();
    u.set(worth(), 'Score ');
    if (gone.length === N) return u.end(100 - cost, tr('All three peaks are cleared!'), 700);
    if (stuck()) u.say(tr('No card fits any more. Undo a few moves, or stop here.'), '');
    end.hidden = !stuck();
  };
  const take = (i: number) => {
    if (u.over() || !free(gone, i)) return;
    if (!fits(cards[i], top)) {
      move(
        all[i],
        [0, -5, 4, -2, 0].map((x) => ({ translate: `${x}px 0` })),
        220,
      );
      return u.say(tr('It has to be one higher or one lower than the card on the pile.'), '');
    }
    u.say(++streak > 3 ? tr`${streak} in a row!` : '');
    const from = all[i].getBoundingClientRect(),
      to = pile.getBoundingClientRect();
    past.push([gone, s, top]);
    gone = [...gone, i];
    top = cards[i];
    after();
    fx(streak > 3 ? 'ok' : 'tick');
    move(
      pile.firstChild as Element,
      [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: 'none' }],
      { duration: 240, easing: 'ease-out' },
    );
  };
  const next = () => {
    if (u.over() || s >= stock.length - 1) return;
    past.push([gone, s, top]);
    top = stock[++s];
    streak = 0;
    u.say('');
    after();
    fx('tick');
    move(pile.firstChild as Element, [{ transform: 'translateX(-70px) rotateY(90deg)' }, { transform: 'none' }], 220);
  };
  const end = btn(tr('Stop here'), () => !u.over() && u.end(worth(), tr`${gone.length} of ${N} cards cleared.`), {
    className: 'main',
    hidden: true,
  });
  pile.setAttribute('role', 'img');
  u.body.append(
    info,
    table,
    h('div', { className: 'hand' }, more, pile),
    h(
      'div',
      { className: 'row' },
      btn(undo > 9 ? tr('Undo') : tr`Undo (${undo})`, (e) => {
        if (u.over() || !past.length || !undo) return;
        if (--undo < 9) (e.currentTarget as HTMLElement).textContent = tr`Undo (${undo})`;
        [gone, s, top] = past.pop()!;
        streak = 0;
        // Taking back costs nothing, but the points of the card go with it.
        u.say('');
        after();
      }),
      u.hint(
        5,
        () => {
          const i = SEATS.findIndex((_, k) => free(gone, k) && fits(cards[k], top));
          if (i < 0) return { free: tr('Nothing fits. Take a new card.') };
          all[i].classList.add('glow');
          later(() => all[i].classList.remove('glow'), 4000);
          return tr`${name(cards[i])} fits.`;
        },
        () => (cost = 5),
      ),
      end,
    ),
  );
  u.set(0, 'Score ');
  after();
  u.timer(360, () => u.end(worth(), tr`Out of time, with ${gone.length} of ${N} cards cleared.`));
}
