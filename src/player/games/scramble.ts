import { h, shuffle } from '../../shared/dom.ts';
import { W, draw, fitting } from '../state.ts';
import { norm } from '../../shared/text.ts';
import typed from './typed.ts';

export default function scramble(u) {
  const n = u.by(4, 4, 6),
    pool = fitting(
      'scramble',
      'wordle',
      n,
      u.by(
        (e) => e.w.length < 6,
        null,
        (e) => e.w.length > 5,
      ),
    ),
    ws = draw('scramble', n, pool).map(({ w, hint, topic, sub, mine }) => {
      let s = w;
      for (let k = 0; k < 30 && s === w; k++) s = shuffle(w).join('');
      return { q: s, n: [w], hint, topic, sub, mine };
    });
  typed(
    u,
    ws,
    n > 4 ? 160 : 90,
    (e) => h('div', { className: 'big', textContent: e.q.toUpperCase().split('').join(' ') }),
    (g, word) => {
      const w = norm(word);
      return g === w || (W.has(g) && [...g].sort().join('') === [...w].sort().join(''));
    },
  );
}
