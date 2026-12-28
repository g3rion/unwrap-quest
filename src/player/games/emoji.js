import { h } from '../../shared/dom.js';
import { draw, fitting } from '../state.js';
import typed from './typed.js';

export default function emoji(u) {
  const n = u.by(4, 5, 7);
  typed(u, draw('emoji', n, fitting('emoji', 'emoji', n)), n * 30, (e) =>
    h('div', { className: 'emo', textContent: e.q }),
  );
}
