// The page for the person who makes the gift.
import { tr } from './shared/i18n.js';
import './style.css';
import { setTheme } from './shared/theme.js';
import { open } from './player/state.js';
import { board } from './player/board.js';
import { rehearse } from './player/wait.js';
import { leave } from './player/loop.js';
import { enter, back } from './shared/nav.js';
import { creator } from './creator/index.js';
const make = async () => {
  leave();
  await creator(tryOut);
};
const tryOut = (gift, waiting) => {
  open(gift, { preview: true });
  setTheme(gift.theme);
  enter(make);
  if (waiting) return rehearse(document.getElementById('app'), back);
  board(back, true);
  scrollTo(0, 0);
};
if (crypto.subtle) make();
else document.getElementById('app').textContent = tr('This page needs a secure address (https) and a current browser.');
