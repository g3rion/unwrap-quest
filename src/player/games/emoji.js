import { h } from '../../shared/dom.js';
import { P, draw } from '../state.js';
import typed from './typed.js';

export default function emoji(u) {
  typed(u, draw('emoji', 5, P.emoji), 150, (e) => h('div', { className: 'emo', textContent: e.q }));
}
