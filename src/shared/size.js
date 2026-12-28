import { tr } from './i18n.js';
import { btn } from './dom.js';
// Three sizes of text. Whoever plays or makes a gift picks one for this device. The giver can suggest one in the gift.
const KEY = 'keyhunt-text',
  SIZES = 3;
const kept = () => {
  try {
    return localStorage.getItem(KEY);
  } catch (e) {
    return null; // storage is off
  }
};
let own = kept();
const put = (n) => {
  if (n) document.documentElement.dataset.text = n;
  else delete document.documentElement.dataset.text;
};
const now = () => +(document.documentElement.dataset.text || 0);
// A choice made on this device comes before what the gift suggests.
export const textSize = (gift = 0) => put(Math.min(SIZES - 1, +(own ?? gift) || 0));
if (globalThis.document) textSize();
export const sizeBtn = () => {
  const b = btn(
    '',
    () => {
      own = (now() + 1) % SIZES;
      put(own);
      try {
        localStorage.setItem(KEY, own);
      } catch (e) {
        /* storage is off */
      }
      paint();
    },
    { className: 'snd size', innerHTML: '<i>A</i><b>A</b>' },
  );
  const paint = () => {
    b.title = [tr('Text size: normal'), tr('Text size: larger'), tr('Text size: largest')][now()];
    b.setAttribute('aria-label', b.title);
    b.dataset.on = now();
  };
  paint();
  return b;
};
