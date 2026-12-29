import pl from './pl.ts';
import type { Lang } from './types.ts';
// A text in another language: as it is, or put together from the values
export type Text = string | ((...v: any[]) => string);
// The page texts are written in English in the code: tr('Skip'), or tr`Flag ${i} of ${n}` with values in it.
// pl.ts holds the Polish ones under the same English text, with {0}, {1}… for the values, or a function of them.
const DICT: Partial<Record<Lang, Record<string, Text>>> = { pl };
export const LANGS: Record<Lang, string> = { en: 'English', pl: 'Polski' };
// The one picked with the flags, or else English.
export const keptLang = (): Lang => {
  try {
    const l = localStorage.getItem('keyhunt-lang') as Lang;
    if (LANGS[l]) return l;
  } catch (e) {
    /* storage is off */
  }
  return 'en';
};
export const keepLang = (l: Lang) => {
  try {
    localStorage.setItem('keyhunt-lang', l);
  } catch (e) {
    /* storage is off */
  }
  setLang(l);
};
let lang: Lang;
export const getLang = () => lang;
export function setLang(l?: Lang) {
  lang = LANGS[l!] ? l! : 'en';
  if (globalThis.document) document.documentElement.lang = lang;
}
setLang(keptLang());
const fill = (s: string, v: unknown[]) => s.replace(/\{(\d)\}/g, (_, i) => v[i] as string);
export function tr(s: string | TemplateStringsArray, ...v: unknown[]): string {
  const key = typeof s === 'string' ? s : s.reduce((a, x, i) => `${a}{${i - 1}}${x}`),
    other = DICT[lang]?.[key];
  return typeof other === 'function' ? other(...v) : fill(other ?? key, v);
}
