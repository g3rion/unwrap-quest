// The page for the person who makes the gift.
import { tr } from './shared/i18n.js';
import './style.css';
import { setTheme } from './shared/theme.js';
import { textSize } from './shared/size.js';
import './shared/lively.js';
import { leave } from './player/loop.js';
import { enter, back } from './shared/nav.js';
import { creator } from './creator/index.js';
import { refresh, outdated } from './shared/newest.js';
import { h, btn } from './shared/dom.js';
const make = async () => {
  leave();
  textSize();
  await creator(tryOut);
};
const tryOut = async (gift, waiting) => {
  const { open, board, rehearse } = await import('./player/all.js');
  open(gift, { preview: true });
  setTheme(gift.theme, gift);
  textSize(gift.text);
  enter(make);
  if (waiting) return rehearse(document.getElementById('app'), back);
  board(back, true);
  scrollTo(0, 0);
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
if (crypto.subtle) make();
else document.getElementById('app').textContent = tr('This page needs a secure address (https) and a current browser.');
