import type { XY } from '../shared/types.ts';
import { art } from '../shared/art.ts';
import { tr } from '../shared/i18n.ts';
import { h } from '../shared/dom.ts';
import { move, calm, fx } from './fx.ts';
import { cleanup, later } from './loop.ts';
import { winding, along, stops, reached } from './way.ts';
// The games on a map: they lie along a way through the place of the theme, and the rewards stand where their points are
// reached. Every game can be played at any time. A pin shows how far the points have come.
const NS = 'http://www.w3.org/2000/svg';
// Trees, houses and whatever else stands in the landscape behind the page, small enough to stand by the way
function things() {
  const all: [SVGGraphicsElement, DOMRect][] = [];
  for (const e of document.querySelectorAll<SVGGraphicsElement>(
    '#scene .land [data-act], #scene .top-row [data-act]',
  )) {
    const b = e.getBBox();
    if (b.width < 12 || b.width > 300 || b.height > 300) continue;
    const k = b.width > b.height ? b.width / b.height : 1;
    if (k > 2.4) continue;
    all.push([e, b]);
  }
  return all;
}
// `tiles` are the buttons of the games, `rewards` [{ name, need, got, ready, go }]. `was` and `pts` are the points before
// and now, so that the pin can walk.
// `notes` are [{ need, got, read, go }], letters that lie on the way between two places.
export type Stop = { name: string; need: number; got?: boolean; ready?: boolean; go: () => void };
export type Mail = { need: number; got: boolean; read: boolean; go: () => void };
// The map, with the pin and what makes it walk
type Trail = HTMLDivElement & { pin: HTMLElement; walk: () => void };
export function trail(
  tiles: HTMLElement[],
  rewards: Stop[],
  who: string | undefined,
  was: number,
  pts: number,
  notes: Mail[] = [],
) {
  const order = stops(
      tiles.length,
      rewards.map((r) => r.need),
    ),
    land = document.createElementNS(NS, 'svg'),
    pin = h(
      'div',
      { className: 'pin', ariaHidden: 'true' },
      h('b', { textContent: [...(who || '★')][0].toUpperCase() }),
    ),
    doors = rewards.map((r) => {
      const e = h(
        'button',
        {
          type: 'button',
          className: 'stop' + (r.got ? ' got' : r.ready ? ' ready' : ''),
          onclick: r.go,
        },
        h('i', { ariaHidden: 'true' }, r.got ? '✓' : art('Present')),
        h('b', { textContent: r.name }),
        h('small', { textContent: r.got ? tr(' Opened').trim() : tr`${r.need} points` }),
      );
      return e;
    }),
    mail = notes.map((n) =>
      h(
        'button',
        {
          type: 'button',
          className: 'mail' + (n.read ? ' read' : n.got ? ' here' : ''),
          disabled: !n.got,
          ariaLabel: n.got ? tr('A note') : tr('A note further along the way'),
          onclick: n.go,
        },
        art('Letter'),
      ),
    ),
    decor = h('div', { className: 'scenic', ariaHidden: 'true' }),
    items = order.map((i) => (i < 0 ? doors[~i] : tiles[i])),
    box = h('div', { className: 'trail' }, land, decor, ...items, ...mail, pin) as Trail;
  land.setAttribute('class', 'path');
  land.setAttribute('aria-hidden', 'true');
  const found = things();
  let way: ReturnType<typeof winding>,
    marks: XY[],
    wide = 0;
  const set = (l: number) => {
    const [x, y] = along(way, l);
    // At the very start it would stand half outside.
    pin.style.left = Math.max(17, x) + 'px';
    // Next to a game it stands on the way, and at a game above it.
    const near = Math.min(...way.at.map(([a, b]) => Math.hypot(a - x, b - y)));
    pin.style.top = y - 38 * Math.max(0, Math.min(1, (62 - near) / 30)) + 'px';
    land.querySelector<SVGElement>('.done')!.style.strokeDashoffset = (way.far.at(-1)! - l) as unknown as string;
  };
  const lay = () => {
    const w = box.clientWidth;
    if (!w || w === wide) return;
    wide = w;
    const n = w < 560 ? 3 : w < 820 ? 4 : 6,
      high = w < 560 ? 148 : 168,
      side = w < 560 ? w / 6 : w / (n * 2) + 6,
      rows = Math.ceil(items.length / n);
    way = winding(items.length, n, w, high, side);
    marks = order
      .map((i, k) => [i, way.until[k]])
      .filter(([i]) => i < 0)
      .map(([i, l]) => [rewards[~i].need, l] as XY);
    box.style.height = rows * high + 14 + 'px';
    box.style.setProperty('--at', Math.min(way.gap - 6, 150) + 'px');
    items.forEach((e, i) => {
      e.style.left = way.at[i][0] + 'px';
      e.style.top = way.at[i][1] + 'px';
    });
    const d = 'M' + way.steps.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L'),
      // Hills across the map, one behind every row
      hills = Array.from({ length: rows + 1 }, (_, i) => {
        const y = (i - 0.35) * high,
          b = high * 0.22 * (i % 2 ? 1 : -1);
        return `<path class="${i % 2 ? 'b' : 'a'}" d="M0 ${y}Q${w * 0.25} ${y - b} ${w * 0.5} ${y}T${w} ${y}V${rows * high + 14}H0z"/>`;
      }).join('');
    land.setAttribute('viewBox', `0 0 ${w} ${rows * high + 14}`);
    land.innerHTML = `${hills}<path class="edge" d="${d}"/><path class="lane" d="${d}"/><path class="done" d="${d}"/>`;
    land.querySelector<SVGElement>('.done')!.style.strokeDasharray = `${way.far.at(-1)} ${way.far.at(-1)}`;
    // One thing in the gaps between four places, not in every one
    decor.replaceChildren();
    if (found.length)
      for (let r = 0, k = 0; r < rows; r++)
        for (let c = 0; c < n - 1; c++) {
          if ((r * 3 + c * 2) % (n > 4 ? 3 : 4) > 1) continue;
          const [e, b] = found[(k * 7 + r) % found.length],
            size = Math.min((high * (0.33 + ((k * 5) % 3) * 0.05)) / b.height, (way.gap * 0.34) / b.width),
            s = document.createElementNS(NS, 'svg');
          s.setAttribute('viewBox', `${b.x - 2} ${b.y - 2} ${b.width + 4} ${b.height + 4}`);
          s.append(e.cloneNode(true));
          s.style.width = b.width * size + 'px';
          s.style.left = side + (c + 0.5) * way.gap + (((k * 11) % 5) - 2) * 4 + 'px';
          s.style.top = (r + 0.97) * high + ((k * 7) % 3) * 4 + 'px';
          decor.append(s);
          k++;
        }
    // Halfway between the two places next to where its points are reached
    mail.forEach((e, i) => {
      const l = reached(marks, notes[i].need),
        next = way.until.findIndex((x) => x > l),
        k = next < 0 ? way.until.length - 1 : Math.max(1, next),
        [x, y] = along(way, k < 1 ? l : (way.until[k - 1] + way.until[k]) / 2);
      e.style.left = x + 'px';
      e.style.top = y + 'px';
    });
    set(reached(marks, was));
  };
  const seen = new ResizeObserver(() => requestAnimationFrame(lay));
  seen.observe(box);
  cleanup.push(() => seen.disconnect());
  // The pin walks from where it was to where the new points take it.
  box.walk = () => {
    lay();
    const [a, b] = [reached(marks, was), reached(marks, pts)];
    was = pts;
    if (calm || b <= a) return set(b);
    const t0 = performance.now(),
      long = Math.min(2200, 700 + (b - a) * 2);
    let foot = 0;
    const go = () => {
      const t = Math.min(1, (performance.now() - t0) / long);
      set(a + (b - a) * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2));
      if (t * 6 > foot) {
        foot++;
        fx('tick');
      }
      if (t < 1 && box.isConnected) requestAnimationFrame(go);
      else {
        const e = doors[rewards.findIndex((r) => r.ready)];
        if (e) move(e, [{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], 500);
      }
    };
    go();
  };
  box.pin = pin;
  later(() => lay(), 0);
  return box;
}
