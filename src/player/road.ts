import { h } from '../shared/dom.ts';
import { art } from '../shared/art.ts';
import { S, line, needs, next } from './state.ts';
// The bar with the points. It runs to the last reward, with a mark where each one opens.
// `fill` moves the bar to a number of points.
type Road = HTMLElement & { fill: (points: number) => void };
export function road(pts: number) {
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
    ) as HTMLElement as Road;
  e.fill = (p) =>
    ((e.firstChild!.firstChild as HTMLElement).style.transform = `scaleX(${next() ? Math.min(1, p / most) : 1})`);
  return e;
}
