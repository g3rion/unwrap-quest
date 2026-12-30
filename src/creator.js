// The page for the person who makes the gift.
import { tr } from './shared/i18n.js';
import './style.css';
import { setTheme } from './shared/theme.js';
import { textSize } from './shared/size.js';
import './shared/lively.js';
import { leave } from './player/loop.js';
import { enter, back } from './shared/nav.js';
import { creator, first } from './creator/index.js';
import { refresh, outdated } from './shared/newest.js';
import { h, btn } from './shared/dom.js';
import { able, dec, fromUrl } from './shared/bytes.js';
const make = async (shape) => {
  leave();
  textSize();
  await creator(tryOut, shape);
};
const tryOut = async (gift, waiting) => {
  const { open, board, rehearse } = await import('./player/all.js');
  open(gift, { preview: true });
  setTheme(gift.theme, gift);
  textSize(gift.text);
  enter(() => make());
  if (waiting) return rehearse(document.getElementById('app'), back);
  board(back, true);
  scrollTo(0, 0);
};
// From "Try it" on the start page: straight into a game, then the present, then a gift of their own.
const look = async () => {
  history.replaceState(history.state, '', location.hash === '#create-try' ? '#create' : location.pathname);
  textSize();
  await first(async (gift) => {
    const { open, board, play, toys } = await import('./player/all.js'),
      home = () => (location.href = document.body.dataset.play || location.pathname),
      show = () => board(null, { short: true, home, use: () => make('first') });
    open(gift, { preview: true });
    setTheme(gift.theme, gift);
    enter(home);
    play('pairs', show);
    document.getElementById('app').prepend(
      h('p', {
        className: 'intro first',
        textContent: tr('Somebody hid a present for you. Win some points in this game, and it opens.'),
      }),
    );
    document
      .getElementById('app')
      .append(h('p', { className: 'center' }, btn(tr('To the start page'), home, { className: 'leave' })));
    toys(() => document.querySelector('#app .key') && show(), true).catch(() => {});
  });
};
refresh();
// Everything typed is kept in the browser, so loading again loses nothing. It still waits for the giver to say so.
let told;
outdated(() => {
  if (told) return;
  told = h(
    'div',
    { className: 'undo' },
    h('span', { textContent: tr('There is a new version of this page.') }),
    btn(tr('Load it'), async () => {
      await refresh();
      location.reload();
    }),
  );
  told.setAttribute('role', 'status');
  document.body.append(told);
});
// From the end of a gift: what to take over is in the address.
const answer = () => {
  const from = /^#(?:create-)?back=([\w-]+)$/.exec(location.hash);
  if (!from) return make();
  history.replaceState(history.state, '', /^#create/.test(location.hash) ? '#create' : location.pathname);
  try {
    return make(JSON.parse(dec.decode(fromUrl(from[1]))));
  } catch (e) {
    return make();
  }
};
if (crypto.subtle && able()) /^#(create-)?try$/.test(location.hash) ? look() : answer();
else document.getElementById('app').textContent = tr('This page needs a secure address (https) and a current browser.');
