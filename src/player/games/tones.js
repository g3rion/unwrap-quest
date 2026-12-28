import { tr } from '../../shared/i18n.js';
import { h, btn, shuffle } from '../../shared/dom.js';
import { D, S, save } from '../state.js';
import { later } from '../loop.js';
import { fx, move } from '../fx.js';
import { play } from '../sound.js';
const ALL = 'bell,drum,up,down,cuckoo,cricket,wave,horn,drops,clock,harp'.split(',');
// What to see of each sound, for those who can't hear it
const SIGNS = {
  bell: '◉',
  drum: '●●●',
  up: '╱',
  down: '╲',
  cuckoo: '▀▄',
  cricket: '⁖⁖',
  wave: '≈',
  horn: '▶▶',
  drops: '∴',
  clock: '╎╎╎',
  harp: '⟋⋮',
};
// Pairs by ear: the cards look all the same.
export default function tones(u) {
  const n = { easy: 4, hard: 8 }[D.level] || 6,
    deck = shuffle(
      shuffle(ALL)
        .slice(0, n)
        .flatMap((x) => [x, x]),
    ),
    // About what a good memory needs
    free = Math.round(n * 1.8);
  let up = [],
    turns = 0,
    found = 0,
    see = false,
    busy = false;
  const worth = () => Math.max(20, 100 - Math.max(0, turns - free) * 5);
  const info = h('p', { className: 'mut', textContent: tr('Tap two cards that sound the same.') }),
    cards = deck.map((x, i) => {
      const b = h('button', { type: 'button', ariaLabel: tr`Card ${i + 1}`, onclick: () => tap(i) }, h('i'), h('span'));
      b.tone = x;
      return b;
    });
  const show = (i, on) => {
    cards[i].classList.toggle('up', on);
    cards[i].lastChild.textContent = on && see ? SIGNS[deck[i]] : '';
  };
  const tap = (i) => {
    if (u.over() || busy || up.includes(i)) return;
    loud.hidden = !S.mute;
    play(deck[i]);
    move(cards[i], [{ scale: 1 }, { scale: 1.08 }, { scale: 0.97 }, { scale: 1 }], 420);
    // The ones that are found can be heard again.
    if (cards[i].classList.contains('hit')) return;
    show(i, true);
    up.push(i);
    if (up.length < 2) return;
    turns++;
    info.textContent = tr`${turns} ${turns === 1 ? 'turn' : 'turns'}`;
    busy = true;
    const [a, b] = up,
      same = deck[a] === deck[b];
    later(
      () => {
        up = [];
        busy = false;
        for (const k of [a, b]) {
          show(k, same);
          cards[k].classList.toggle('hit', same);
        }
        u.set(worth());
        if (!same) return;
        fx('ok');
        if (++found === n) u.end(worth(), tr`All ${n} pairs in ${turns} turns.`, 500);
      },
      same ? 700 : 1000,
    );
  };
  const loud = h('p', { className: 'tip', hidden: !S.mute }, tr('The sound is off, and this game needs it.') + ' ');
  loud.append(
    btn(tr('Turn sounds on'), () => {
      S.mute = false;
      save();
      loud.hidden = true;
      play('bell');
    }),
  );
  const signs = btn(
    tr('Show signs for the sounds'),
    () => {
      see = !see;
      signs.setAttribute('aria-pressed', see);
      up.forEach((i) => show(i, true));
      cards.forEach((c, i) => c.classList.contains('hit') && show(i, true));
    },
    { className: 'quiet' },
  );
  signs.setAttribute('aria-pressed', false);
  u.body.append(loud, info, h('div', { className: 'pairs tones' }, ...cards), h('p', { className: 'center' }, signs));
  u.set(100);
  u.timer(240, () => u.end(Math.round((found * 30) / n), tr`Out of time, with ${found} of ${n} pairs.`));
}
