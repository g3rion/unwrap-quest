import { h } from './dom.ts';
import type { Lang } from './types.ts';
import { getLang, LANGS } from './i18n.ts';
// The languages as flags. They are drawn, because Windows shows flag emoji as two letters.
const FLAG = {
  en: '<path fill="#012169" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="8" d="M0 0l60 40M60 0L0 40"/><path stroke="#c8102e" stroke-width="3" d="M0 0l60 40M60 0L0 40"/><path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/><path stroke="#c8102e" stroke-width="8" d="M30 0v40M0 20h60"/>',
  pl: '<path fill="#fff" d="M0 0h60v20H0z"/><path fill="#dc143c" d="M0 20h60v20H0z"/>',
};
export const flags = (pick: (l: Lang) => void) => {
  const change = (id: Lang) => {
    pick(id);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
      document
        .getElementById('app')!
        .animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
  };
  const box = h(
    'div',
    { className: 'flags' },
    ...(Object.entries(LANGS) as [Lang, string][]).map(([id, name]) => {
      const b = h('button', {
        type: 'button',
        title: name,
        ariaLabel: name,
        lang: id,
        onclick: () => change(id),
      });
      b.setAttribute('aria-pressed', id === getLang());
      b.innerHTML = `<svg viewBox="0 0 60 40" aria-hidden="true">${FLAG[id]}</svg>`;
      return b;
    }),
  );
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Language / Język');
  return box;
};
