import type { Ui } from '../play.ts';
import { h } from '../../shared/dom.ts';
import { draw, fitting } from '../state.ts';
import typed from './typed.ts';

export default function emoji(u: Ui) {
  const n = u.by(4, 5, 7);
  typed(u, draw('emoji', n, fitting('emoji', 'emoji', n)), n * 30, (e) =>
    h('div', { className: 'emo', textContent: e.q }),
  );
}
