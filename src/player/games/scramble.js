import { h, shuffle } from '../../shared/dom.js';
import { P, W, draw } from '../state.js';
import { norm } from '../../shared/text.js';
import typed from './typed.js';

export default function scramble(u) {
  const ws = draw('scramble', 4, P.wordle).map(({ w, hint, topic, sub, mine }) => {
    let s = w;
    for (let k = 0; k < 30 && s === w; k++) s = shuffle(w).join('');
    return { q: s, n: [w], hint, topic, sub, mine };
  });
  typed(
    u,
    ws,
    90,
    (e) => h('div', { className: 'big', textContent: e.q.toUpperCase().split('').join(' ') }),
    (g, word) => {
      const w = norm(word);
      return g === w || (W && W.has(g) && [...g].sort().join('') === [...w].sort().join(''));
    },
  );
}
