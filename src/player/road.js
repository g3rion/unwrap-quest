import { h } from '../shared/dom.js';
import { art } from '../shared/art.js';
import { S, line, needs, next } from './state.js';
// The bar with the points. It runs to the last reward, with a mark where each one opens.
export function road(pts) {
  const most = Math.max(...line().map(needs)),
    e = h(
      'div',
      { className: 'road' + (line().length > 10 ? ' many' : '') },
      h('div', { className: 'bar' }, h('div')),
      ...line().map((r) => {
        const m = h('i', { title: `${r.name}: ${needs(r)}` }, S.found[r.id] ? '✓' : art('Present'));
        m.className = S.found[r.id] ? 'got' : pts >= needs(r) ? 'ready' : '';
        m.style.left = (needs(r) / most) * 100 + '%';
        return m;
      }),
    );
  e.fill = (p) => (e.firstChild.firstChild.style.transform = `scaleX(${next() ? Math.min(1, p / most) : 1})`);
  return e;
}
