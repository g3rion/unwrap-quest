import pl from './pl.js';
// The page texts are written in English in the code: tr('Skip'), or tr`Flag ${i} of ${n}` with values in it.
// pl.js holds the Polish ones under the same English text, with {0}, {1}… for the values, or a function of them.
const DICT = { pl };
export const LANGS = { en: 'English', pl: 'Polski' };
// The one picked on the start page, or else the browser's own.
export const browserLang = () => {
  try {
    const l = localStorage.getItem('keyhunt-lang');
    if (LANGS[l]) return l;
  } catch (e) {
    /* storage is off */
  }
  return /^pl\b/i.test(globalThis.navigator?.language || '') ? 'pl' : 'en';
};
export const keepLang = (l) => {
  try {
    localStorage.setItem('keyhunt-lang', l);
  } catch (e) {
    /* storage is off */
  }
  setLang(l);
};
let lang;
export const getLang = () => lang;
export function setLang(l) {
  lang = LANGS[l] ? l : 'en';
  if (globalThis.document) document.documentElement.lang = lang;
}
setLang(browserLang());
const fill = (s, v) => s.replace(/\{(\d)\}/g, (_, i) => v[i]);
export function tr(s, ...v) {
  const key = typeof s === 'string' ? s : s.reduce((a, x, i) => `${a}{${i - 1}}${x}`),
    other = DICT[lang]?.[key];
  return typeof other === 'function' ? other(...v) : fill(other ?? key, v);
}
