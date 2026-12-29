import { tr } from './i18n.ts';
import { btn } from './dom.ts';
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
let own: string | number | null = kept();
const put = (n: number) => {
  if (n) document.documentElement.dataset.text = n as unknown as string;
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
      put(own as number);
      try {
        localStorage.setItem(KEY, own as unknown as string);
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
    b.dataset.on = now() as unknown as string;
  };
  paint();
  return b;
};
