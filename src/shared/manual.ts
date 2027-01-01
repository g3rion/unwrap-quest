import { sizeBtn } from './size.ts';
import { tr } from './i18n.ts';
import { type Child, h, btn } from './dom.ts';
import { icon } from './icons.ts';
// The two manuals: one before the creator for the giver, one before the games for the player. Each part is a screen of its own:
// a heading, a text and an icon.
// The player's one must never mention the hidden way out or the quiet help.
// A heading, a text, an icon, and what else stands there
export type Part = [string, string, string, Child?];
export const GIVER: Part[] = [
  [
    'What this is',
    'You hide something digital, such as a game key, a voucher, a letter, a link or a file, behind small games. The other person plays, collects points and opens your rewards. Four questions are enough for a gift, and you can change everything afterwards.',
    'info',
  ],
  [
    '1. Rewards',
    'Add one reward or several: a code, a letter, a link, a file, your own voice, a coupon for something you do for them, or a few boxes of which they can open only one. Set how many points each one needs. The slider sets how long it should take, and the points follow it. A reward can carry a message, and it can be wrapped: under a scratch card, in a sealed envelope, in a chest with a lock and more. A code can also show itself sign by sign while the points come in. If there are more rewards, some of them can open for a task instead of points, for example for five different games.',
    'gift',
  ],
  [
    '2. Look',
    'Pick a theme, type their name, and write a message for the start and one for the end. {name} in a text turns into their name. You can also take a colour and a background photo of your own. Up to five short notes can lie on the map between the games. In every landscape something sleeps that can be woken with a click and played with, for a few extra points. The gift never says so, so it’s theirs to find. With a photo of your own there is no landscape. On a wide screen the preview stands beside, and it changes while you type.',
    'look',
  ],
  [
    '3. Games',
    'Take a ready-made set or tick the games yourself. Then choose what they like and how well they know it, so nobody gets questions about things they have never heard of. Some topics can be narrowed down, for example to one mythology or one series. How hard it is you set for all games, for a group or for each game, and next to a game you see what the level changes. If the gift is for a child, tick that at the top, and the games, the questions and the time follow. The games lie on a map or in tiles, and three quick locks can wait before the last reward. A wheel of fortune gives a small extra every few games, unless you turn it off.',
    'pad',
  ],
  [
    '4. Questions and music',
    'You can skip this step. Name that tune needs your songs: record them from another tab or add files. Your own questions make it personal: type them into the fields, and they come up first. How well do you know me? is a game about the two of you, and your photos can become a jigsaw.',
    'note',
  ],
  [
    '5. Safety: what opens the gift',
    'Whoever has the link can open the gift. If it could fall into the wrong hands, choose something they also need: a password, a question only they can answer, or a PIN. After ten wrong answers to a question or a PIN the gift locks itself. You see the wrong answers in the step Send and can let them try again there. A password also works in a file.',
    'lock',
  ],
  [
    '5. Safety: an opening date',
    'You can also set an opening date, for example their birthday. Then you can send the gift early: until that moment they can’t play and only see a countdown behind a wall of glass, which breaks more and more as the time comes closer. After it the games open by themselves. See the countdown shows you every stage. Without a date they can play at once.',
    'date',
  ],
  [
    '5. Safety: the hidden way out',
    'There is also a hidden way out in case they have had enough: they double-click or double-tap an empty spot on the page with the games, type your secret word and press Enter, and everything opens. The game never mentions it, so only you can tell them.',
    'door',
  ],
  [
    '6. Send',
    'Press Try it and play a round yourself. The list above the buttons shows what they will get and what may be missing. Then make a link, or a file they open on the start page, under Open a gift. Files, pictures and songs don’t fit into a link, so such a gift is sealed and kept online until 90 days after it can be opened. A short link comes with a QR code that you can print on a card. If you want to know when the gift is opened, tick that here: they are told, and they can write back. Send the password separately. Save your own copy too, because only that lets you change the gift on another computer. The copy can have a password as well. If many people should get the same gift, write a list of names: everybody gets a link of their own, and if you like, a key of their own.',
    'send',
  ],
  [
    'Good to know',
    'Everything stays in this browser until you make the link. What goes online is sealed, and only the link opens it. Whoever has the link or the file and the password can open the gift. Every change can be undone with Ctrl+Z or the arrows at the top. The questions and answers in the games follow the language of the gift, and you can pick another one in the step Questions and music.',
    'key',
  ],
];
export const PLAYER: Part[] = [
  ['What this is', 'Somebody hid something here for you. Play small games, collect points and open it.', 'gift'],
  [
    'How points work',
    'Every game gives up to 100 points. Only your best try counts, so playing again can never cost you anything.',
    'star',
  ],
  [
    'Opening rewards',
    'The bar at the top shows how far you are, and every present on it is a reward. When you reach one, press Open. Points are never used up, they count towards the next reward too. A present with a stamp card opens for a task instead of points. And every few games there may be a spin of the wheel of fortune.',
    'key',
  ],
  [
    'Choosing games',
    'Play whatever you like, in any order. You don’t need all the games. After a try, a game rests for a few minutes and shows how long, so take another one meanwhile. There is always something open.',
    'pad',
  ],
  [
    'If you don’t know a game',
    'A few short steps come up before your first try. The question mark brings them back, and the clock stops while you read. Most games also have a hint.',
    'ask',
  ],
  [
    'Taking a break',
    'Your points are kept in this browser. Come back on the same device, and you carry on where you stopped. What you have won waits under the button at the top, and at the end you can save it all as one page.',
    'cup',
  ],
];
// One part at a time, with Next and Back, the arrow keys, a swipe or the dots. `start` is the label of the button that leads on.
// `extra` stands above the parts.
export const manual = (title: string, parts: Part[], start: string, go: () => void, extra?: Child) => {
  let at = 0;
  const slides = parts.map(([a, b, i, more]) =>
      h('div', { className: 'slide' }, icon(i), h('h2', { textContent: tr(a) }), h('p', { textContent: tr(b) }), more),
    ),
    dots = parts.map(([a], i) => btn('', () => show(i), { ariaLabel: tr(a), title: tr(a) })),
    prev = btn(tr('Previous'), () => show(at - 1), { className: 'quiet' }),
    next = btn('', () => (at === parts.length - 1 ? go() : show(at + 1)), { className: 'main' }),
    skip = btn(tr('Skip'), go, { className: 'quiet skip' });
  const show = (i: number) => {
    if (!parts[i]) return;
    at = i;
    slides.forEach((e, k) => {
      e.className = 'slide' + (k < i ? ' past' : k === i ? ' on' : '');
      e.inert = k !== i;
    });
    dots.forEach((e, k) => e.setAttribute('aria-current', k === i));
    prev.style.visibility = i ? '' : 'hidden';
    next.textContent = i === parts.length - 1 ? start : tr('Next');
  };
  show(0);
  let from: Touch;
  const box = h(
    'div',
    {
      className: 'manual',
      onkeydown: (e) => {
        if (e.key === 'ArrowRight') show(at + 1);
        if (e.key === 'ArrowLeft') show(at - 1);
      },
      ontouchstart: (e) => (from = e.touches[0]),
      ontouchend: (e) => {
        const x = e.changedTouches[0].clientX - from.clientX,
          y = e.changedTouches[0].clientY - from.clientY;
        if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) show(at + (x < 0 ? 1 : -1));
      },
    },
    h('div', { className: 'top' }, h('h1', { textContent: title }), h('div', { className: 'row' }, sizeBtn(), skip)),
    extra,
    h('div', { className: 'card slides' }, ...slides),
    h('div', { className: 'pager' }, prev, h('div', { className: 'dots' }, ...dots), next),
  );
  setTimeout(() => next.focus({ preventScroll: true }));
  return box;
};
