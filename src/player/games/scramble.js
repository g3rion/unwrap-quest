import { h, shuffle } from '../../shared/dom.js';
import { P, W, draw } from '../state.js';
import typed from './typed.js';

export default function scramble(u) {
  const ws = draw('scramble', 4, P.wordle).map(({ w, hint }) => {
    let s = w;
    for (let k = 0; k < 30 && s === w; k++) s = shuffle(w).join('');
    return { q: s, n: [w], hint };
  });
  typed(
    u,
    ws,
    90,
    (e) => h('div', { className: 'big', textContent: e.q.toUpperCase().split('').join(' ') }),
    (g, w) => g === w || (W && W.has(g) && [...g].sort().join('') === [...w].sort().join('')),
  );
}
