import { tr } from './i18n.js';
import { h, btn } from './dom.js';
// The two manuals: one before the creator for the giver, one before the games for the player. Each part is a heading and a text.
// The player's one must never mention the hidden way out or the quiet help.
export const GIVER = [
  [
    'What this is',
    'You hide something digital, such as a game key, a voucher, a letter, a link or a file, behind small games. The other person plays, collects points and opens your rewards.',
  ],
  [
    '1. Rewards',
    'Add one reward or several and set how many points each one needs. The app suggests numbers that fit the games you pick. A reward can carry a message, and it can hide under a scratch card or in a box.',
  ],
  [
    '2. Look',
    'Pick the occasion, type their name, and write a message for the start and one for the end. {name} in a text turns into their name.',
  ],
  [
    '3. Games',
    'Take a ready-made set or tick the games yourself. Then choose what they like and how well they know it, so nobody gets questions about things they have never heard of. Some topics can be narrowed down, for example to one mythology or one series.',
  ],
  [
    '4. Questions and music',
    'You can skip this step, everything is filled in. Add songs, your own pictures or your own questions if you want it personal.',
  ],
  [
    '5. Safety',
    'A password locks the gift for real, in the link and in the file. You can also set an opening date, for example their birthday. Then you can send the gift early: until that moment they can’t play and only see a countdown behind a wall of glass, which breaks more and more as the time comes closer. After it the games open by themselves. See the countdown shows you every stage. Without a date they can play at once. There is also a hidden way out in case they have had enough: they double-click or double-tap an empty spot on the page with the games, type your secret word and press Enter, and everything opens. The game never mentions it, so only you can tell them.',
  ],
  [
    '6. Send',
    'Press Try it and play a round yourself. Then make a link, or a file they open on the start page under Play. Send the password separately. Save your own copy too, because only that lets you change the gift on another computer. The copy can have a password as well.',
  ],
  [
    'Good to know',
    'Everything stays in this browser until you send it. Whoever has the link or the file and the password can open the gift. The questions and answers in the games are in English.',
  ],
];
export const PLAYER = [
  ['What this is', 'Somebody hid something here for you. Play small games, collect points and open it.'],
  [
    'How points work',
    'Every game gives up to 100 points. Only your best try counts, so playing again can never cost you anything.',
  ],
  [
    'Opening rewards',
    'The bar at the top shows how far you are, and every present on it is a reward. When you reach one, press Open. Points are never used up, they count towards the next reward too.',
  ],
  [
    'Choosing games',
    'Play whatever you like, in any order. You don’t need all the games. After a try, a game rests for a few minutes and shows how long, so take another one meanwhile. There is always something open.',
  ],
  [
    'If you don’t know a game',
    'A few short steps come up before your first try. The question mark brings them back, and the clock stops while you read. Most games also have a hint.',
  ],
  [
    'Taking a break',
    'Your points are kept in this browser. Come back on the same device, and you carry on where you stopped.',
  ],
];
// `start` is the label of the button that leads on.
export const manual = (title, parts, start, go) =>
  h(
    'div',
    { className: 'manual' },
    h('div', { className: 'top' }, h('h1', { textContent: title }), btn(tr('Skip'), go, { className: 'quiet' })),
    h(
      'div',
      { className: 'parts' },
      ...parts.map(([a, b]) => h('section', {}, h('h3', { textContent: tr(a) }), h('p', { textContent: tr(b) }))),
    ),
    btn(start, go, { className: 'main' }),
  );
