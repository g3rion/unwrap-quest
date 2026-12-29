import type { XY } from '../../shared/types.ts';
import type { Ui } from '../play.ts';
import { tr, getLang } from '../../shared/i18n.ts';
import { h, btn, rnd } from '../../shared/dom.ts';
import { P, draw, inPolish } from '../state.ts';
import { local, localPart } from '../countries.ts';
import { view, drawn, partOf, isIn, nearest, heart, km } from '../map.ts';
import { fx, move } from '../fx.ts';
import { later } from '../loop.ts';
const NS = 'http://www.w3.org/2000/svg';
const svg = (t: string, p: Record<string, string | number>, ...c: SVGElement[]) => {
  const e = document.createElementNS(NS, t);
  for (const k in p) e.setAttribute(k, p[k]);
  e.append(...c);
  return e;
};
const pin = (kind: string) =>
  svg(
    'g',
    { class: 'pin ' + kind, visibility: 'hidden' },
    svg('path', { d: 'M0 0C-7-17-24-29-24-49a24 24 0 0 1 48 0C24-29 7-17 0 0z' }),
    svg('circle', { cy: -49, r: 9 }),
  );
const at = (e: SVGElement, [x, y]: XY) => {
  e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  e.setAttribute('visibility', 'visible');
};
// A tap this near counts in full, and one this far away counts nothing. The map is 1000 wide.
const NEAR = 24,
  FAR = 330;

// A country to find, and where the place is, for the robots in test/arcade.js
type Place = SVGElement & { goal?: boolean; spot?: XY };
export default function place(u: Ui) {
  const all = draw('place', 5, P.spots, 0);
  let i = 0,
    sum = 0;
  const log: string[] = [];
  u.rounds(all.length);
  const next = () => {
    if (i >= all.length) return u.end(sum, log.join('\n'));
    const s = all[i++],
      name = s.whole ? local(s.n) : (inPolish() && s.pl) || s.n,
      goal = s.at || heart(s.n),
      close = view(partOf(s.country)),
      v = u.level === 'hard' || !close.has(goal) ? view('World') : close,
      mine = pin('guess'),
      right = pin('truth'),
      way = svg('path', { class: 'way' }),
      ring = svg('circle', { class: 'near', r: 150, visibility: 'hidden' }),
      lands = drawn(v).map(([n, d]) => {
        const e = svg('path', { d });
        if (n === s.country) (e as Place).goal = true;
        return e;
      }),
      map = svg('svg', { viewBox: `0 0 ${v.w} ${v.h}`, class: 'map', tabindex: 0, role: 'application' });
    map.append(svg('g', { class: 'lands' }, ...lands), ring, way, mine, right);
    map.style.setProperty('--r', v.w / v.h);
    map.setAttribute(
      'aria-label',
      tr('A map. Move the pin with the arrow keys and press Enter, or tap where you think the place is.'),
    );
    let put: XY | null = null,
      cost = 0,
      done = false;
    const set = (p: number[]) => {
      if (done || u.over()) return;
      put = [Math.max(0, Math.min(v.w, p[0])), Math.max(0, Math.min(v.h, p[1]))];
      at(mine, put);
      ok.disabled = false;
      fx('tick');
    };
    map.onclick = (e) => {
      const b = map.getBoundingClientRect();
      set([((e.clientX - b.left) / b.width) * v.w, ((e.clientY - b.top) / b.height) * v.h]);
    };
    map.onkeydown = (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (e.key === 'Enter' && put) go();
      if (!d) return;
      e.preventDefault();
      const n = e.shiftKey ? 50 : 12,
        [x, y] = put || [v.w / 2, v.h / 2];
      set([x + d[0] * n, y + d[1] * n]);
    };
    const go = () => {
      if (done || u.over()) return;
      done = true;
      u.stop!();
      const spot = put && v.back(put),
        hit = put && s.whole && isIn(spot!, s.n),
        to = s.whole ? (hit ? spot! : put ? nearest(spot!, s.n) : goal) : goal,
        there = v.put(to),
        far = put ? Math.hypot(put[0] - there[0], put[1] - there[1]) : FAR,
        full = 100 / all.length,
        pts = Math.max(0, full * Math.min(1, 1 - (far - NEAR) / (FAR - NEAR)) - cost),
        dist = put && Math.round(km(spot!, to));
      sum += pts;
      u.add(pts, full);
      ok.disabled = true;
      lands.forEach((e) => (e as Place).goal && e.classList.add('goal'));
      if (!hit) {
        at(right, there);
        move(
          right.firstChild as Element,
          [
            { transform: 'translateY(-60px)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          320,
        );
        if (put) {
          way.setAttribute('d', `M${put.join(' ')}L${there.join(' ')}`);
          move(way, [{ opacity: 0 }, { opacity: 1 }], 400);
        }
      }
      const where = s.whole ? name : `${name}, ${local(s.country)}`;
      u.say(
        !put
          ? tr`Out of time. That’s where it is: ${where}.`
          : hit || dist! < 1
            ? tr`Right there: ${where}.`
            : tr`${where}: ${dist!.toLocaleString(getLang())} km away.`,
        pts >= full / 2 ? 'ok' : 'bad',
      );
      log.push(`${name}: ${put ? (hit ? '✓' : `${dist!.toLocaleString(getLang())} km`) : '–'}`);
      later(next, 2300);
    };
    const ok = btn(tr('Here!'), go, { className: 'main', disabled: true });
    u.say('');
    u.turn();
    u.body.replaceChildren(
      h('p', { className: 'mut small', textContent: tr`Place ${i} of ${all.length}` }),
      h('h3', { textContent: tr`Find it on the map: ${name}`, style: 'margin-bottom:12px' }),
      map,
      h(
        'div',
        { className: 'row' },
        ok,
        u.hint(
          4,
          () => {
            const c = v.put(goal),
              a = rnd(628) / 100,
              r = rnd(90);
            ring.setAttribute('cx', c[0] + Math.cos(a) * r);
            ring.setAttribute('cy', c[1] + Math.sin(a) * r);
            ring.setAttribute('visibility', 'visible');
            return v.name === 'World'
              ? tr`Think ${localPart(partOf(s.country))}. It’s inside the circle.`
              : tr('It’s inside the circle.');
          },
          () => (cost = 4),
        ),
      ),
    );
    (map as Place).spot = v.put(goal);
    u.slide();
    u.timer(30, go);
  };
  next();
}
