import { h } from './dom.js';
// Pictures in one colour on a 64 by 64 sheet. `cut` is a line and `dots` a shape in the colour of the ground.
const ICON = {
  plus: '<path d="M26 8h12v18h18v12H38v18H26V38H8V26h18z"/>',
  pad: '<path d="M20 15h24c9 0 13 7 15 18 2 10 1 18-5 18-5 0-7-4-10-9-1-2-3-3-5-3H25c-2 0-4 1-5 3-3 5-5 9-10 9-6 0-7-8-5-18 2-11 6-18 15-18z"/><path class="cut" d="M20 22v10M15 27h10"/><g class="dots"><circle cx="44" cy="22.5" r="2.2"/><circle cx="44" cy="31.5" r="2.2"/><circle cx="39.5" cy="27" r="2.2"/><circle cx="48.5" cy="27" r="2.2"/></g>',
  gift: '<rect x="11" y="31" width="42" height="26" rx="4"/><rect x="7" y="20" width="50" height="13" rx="3"/><path d="M32 20C26 6 11 6 13 14c1 5 11 6 19 6zm0 0c6-14 21-14 19-6-1 5-11 6-19 6z"/><path class="cut" d="M32 22v35M11 34h42"/>',
  star: '<path d="M32 6l7.7 16.6 18.1 2.2-13.4 12.4 3.5 18L32 46.3 16.1 55.2l3.5-18L6.2 24.8l18.1-2.2z"/>',
  look: '<path d="M32 7C17 7 6 18 6 32s11 25 24 25c5 0 7-3 6-7-2-5 1-9 6-9h7c6 0 9-4 9-10C58 17 47 7 32 7z"/><g class="dots"><circle cx="18" cy="30" r="4"/><circle cx="26" cy="19" r="4"/><circle cx="39" cy="18" r="4"/><circle cx="48" cy="27" r="4"/></g>',
  note: '<path d="M24 12l30-6v36a8.5 7 0 1 1-6-6.7V19l-18 3.6V48a8.5 7 0 1 1-6-6.7z"/>',
  lock: '<path d="M18 28v-7a14 14 0 0 1 28 0v7h-7v-7a7 7 0 0 0-14 0v7z"/><rect x="11" y="27" width="42" height="30" rx="6"/><g class="dots"><circle cx="32" cy="39" r="4.5"/><path d="M30 41h4l2 9h-8z"/></g>',
  date: '<path d="M14 11h36a6 6 0 0 1 6 6v34a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V17a6 6 0 0 1 6-6z"/><rect x="17" y="5" width="6" height="12" rx="3"/><rect x="41" y="5" width="6" height="12" rx="3"/><path class="cut" d="M8 23h48M32 31v9l7 5"/>',
  door: '<path d="M14 6h36a3 3 0 0 1 3 3v49H11V9a3 3 0 0 1 3-3z"/><path class="dots" d="M18 13h28v45H18z"/><path d="M18 13l20 7v43l-20-5z"/><circle class="dots" cx="33" cy="40" r="2.5"/>',
  send: '<path d="M5 29L58 7 47 56 31 43l-8 11-2-17z"/><path class="cut" d="M21 37l31-25-21 31"/>',
  info: '<circle cx="32" cy="32" r="26"/><path class="cut" style="stroke-width:6" d="M32 29v17M32 18v.1"/>',
  ask: '<circle cx="32" cy="32" r="26"/><path class="cut" style="stroke-width:5.5" d="M24 25c0-11 17-10 16 0-1 6-8 6-8 12M32 46v.1"/>',
  cup: '<path d="M9 24h38v5h3a9 9 0 0 1 0 18h-5c-3 6-8 9-17 9C15 56 9 48 9 38zm38 11v6h2a3 3 0 0 0 0-6z"/><path d="M20 18c-4-5 4-6 0-12h4c4 6-4 7 0 12zm12 0c-4-5 4-6 0-12h4c4 6-4 7 0 12z"/>',
  key: '<path d="M44 6a14 14 0 0 0-13.3 18.3L6 49v9h11v-7h7v-7h7l5.7-5.7A14 14 0 1 0 44 6z"/><circle class="dots" cx="47" cy="17" r="4"/>',
};
export const icon = (k) => {
  const e = h('span', { className: 'ico' });
  e.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[k]}</svg>`;
  return e;
};
