import type { Season } from '../start/season.ts';
import { tr, getLang } from '../shared/i18n.ts';
import { screen } from '../shared/screen.ts';
import { type Child, h, btn } from '../shared/dom.ts';
import { every, leave, cleanup } from './loop.ts';
import { sceneOf } from './opening.ts';
import { D } from './state.ts';
import { backOf } from '../shared/own.ts';
import { fx, move, calm, confetti } from './fx.ts';
import { type Splinter, MIN, HOUR, DAY, CX, CY, STAGES, gone, line, splinters } from './glass.ts';
// The wait before an opening date. A wall of glass hides a scene from the gift's theme. The closer the date, the more of
// it has cracked and fallen, and what is behind it wakes up. Nothing behind the glass comes from the rewards: it's one of
// the living pictures of the start page that suits the theme, the thing that opens, and a teaser if the giver wrote one.
// A birthday in December is still no Christmas, so these have `of` and only follow the seasons of the year.
// A splinter with its own piece of the drawing. `off` is one that has fallen.
type Shard = Splinter & { e: SVGElement; off?: boolean };
type Behind = { season?: Season; of?: string[] };
export const BEHIND: Record<string, Behind> = {
  christmas: { season: 'christmas' },
  halloween: { season: 'halloween' },
  spring: { season: 'spring' },
  love: { season: 'valentine' },
  birthday: { of: ['factory', 'heap', 'city'] },
  thanks: { of: ['pond', 'valley', 'sea'] },
  graduation: { of: ['stars', 'city', 'valley'] },
  paper: { of: ['room', 'valley', 'pond'] },
  wedding: { of: ['heap', 'pond', 'city'] },
  anniversary: { of: ['city', 'stars', 'sea'] },
  baby: { of: ['room', 'stars', 'factory'] },
  parents: { of: ['pond', 'valley', 'room'] },
  home: { of: ['room', 'city', 'valley'] },
  arcade: { of: ['stars', 'city', 'factory', 'sea'] },
};
// The same gift shows the same place on every visit.
const place = ({ NAMES }: { NAMES: string[] }) => {
  const { season, of } = BEHIND[D.theme] || ({} as Behind),
    all = of || NAMES,
    n = [...(D.id || 'gift')].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7);
  return { season, plain: !!of, scene: all[n % all.length] };
};
const two = (n: number) => String(n).padStart(2, '0');
// `left` tells how many milliseconds there are to go, and `done` comes after the burst. `extra` stands under the clock.
export function countdown(app: HTMLElement, left: () => number, done: () => void, extra?: Child) {
  const s = sceneOf(D.theme),
    glass = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    all = splinters(D.id || 'gift') as Shard[],
    thing = h('div', { className: 'thing' }, h('div', { className: 'glow' }), ...s.parts),
    tease = D.teaser ? h('p', { className: 'tease', textContent: D.teaser }) : null,
    // Hidden from screen readers too, until it can be seen.
    back = h('div', { className: 'behind', ariaHidden: 'true' }, h('div', { className: 'stage' }, thing), tease),
    clock = h('div', { className: 'big', role: 'timer' }),
    say = h('p', { className: 'mut stagesay', role: 'status' }),
    wall = h('div', { className: 'wall' }, back, glass);
  glass.setAttribute('viewBox', '0 0 100 100');
  glass.setAttribute('preserveAspectRatio', 'none');
  glass.setAttribute('aria-hidden', 'true');
  for (const p of all) {
    p.e = document.createElementNS(glass.namespaceURI, 'polygon') as SVGElement;
    p.e.setAttribute('points', p.p.map((q) => q.map((v) => v.toFixed(2)).join()).join(' '));
    p.e.style.setProperty('--s', (p.shade * 16).toFixed(1) + '%');
    glass.append(p.e);
  }
  const fall = (p: Shard) =>
    move(
      p.e,
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${(p.luck - 0.5) * 14}px, 130px) rotate(${(p.luck - 0.5) * 60}deg)`, opacity: 0 },
      ],
      { duration: 900 + p.luck * 500, easing: 'cubic-bezier(.5,0,.9,.6)' },
    );
  // A knock on the glass
  glass.onpointerdown = (e) => {
    const p = all.find((q) => q.e === e.target);
    if (p && !p.off) move(p.e, [{ scale: 1 }, { scale: 0.93, rotate: `${(p.luck - 0.5) * 5}deg` }, { scale: 1 }], 260);
  };
  let awake = false,
    first = true,
    over = false,
    stop = () => {},
    last = -1;
  const burst = () => {
    over = true;
    stop();
    const end = () => {
      wall.remove();
      done();
    };
    clock.textContent = '';
    if (calm) return end();
    fx('win');
    confetti(160);
    for (const p of all)
      if (!p.off)
        move(
          p.e,
          [
            { transform: 'none', opacity: 1 },
            { transform: `translate(${(p.x - CX) * 3}px, ${(p.y - CY) * 3}px) scale(1.6)`, opacity: 0 },
          ],
          { duration: 700, fill: 'forwards', easing: 'ease-out' },
        );
    move(thing, [{ scale: 1 }, { scale: 1.9 }], { duration: 1100, fill: 'forwards', easing: 'ease-in' });
    move(wall, [{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1200, fill: 'forwards' });
    setTimeout(end, 1200);
  };
  const tick = () => {
    if (over) return;
    const ms = left(),
      sec = Math.max(0, Math.ceil(ms / 1000));
    if (ms <= 0) return burst();
    const g = gone(sec),
      d = Math.floor(sec / DAY);
    // Setting it colours every splinter again, so only when it has changed.
    if (g.toFixed(3) !== wall.style.getPropertyValue('--g')) wall.style.setProperty('--g', g.toFixed(3));
    wall.dataset.gone = g.toFixed(2);
    // As long as the glass is whole, nobody could see it.
    if (g > 0 && !awake) {
      awake = true;
      if (backOf(D)) wall.prepend(h('img', { className: 'mine', src: D.back, alt: '' }));
      else
        import('../start/index.ts').then((m) => wall.isConnected && m.show({ ...place(m), home: wall, fresh: true }));
    }
    wall.classList.toggle('near', sec <= 10 * MIN);
    wall.classList.toggle('now', sec <= MIN);
    if (sec <= MIN) back.removeAttribute('aria-hidden');
    for (const p of all) {
      const off = p.at! <= g;
      if (off !== !!p.off) {
        p.off = off;
        // It keeps falling for a moment after it has let go.
        const run = off && !first && fall(p);
        if (run) run.onfinish = () => p.off && (p.e.style.visibility = 'hidden');
        else p.e.style.visibility = off ? 'hidden' : '';
      }
    }
    first = false;
    if (sec === last) return;
    last = sec;
    clock.classList.toggle('huge', sec <= MIN);
    clock.textContent =
      sec <= MIN
        ? (sec as unknown as string)
        : `${d ? tr`${d} ${d === 1 ? 'day' : 'days'} ` : ''}${two(Math.floor(sec / HOUR) % 24)}:${two(Math.floor(sec / MIN) % 60)}:${two(sec % 60)}`;
    const now = tr(line(sec));
    if (say.textContent !== now) say.textContent = now;
    if (sec <= MIN) move(clock, [{ scale: 1.25 }, { scale: 1 }], { duration: 300, easing: 'ease-out' });
    if (sec <= 10) fx('tick');
  };
  document.body.classList.add('waiting');
  cleanup.push(() => document.body.classList.remove('waiting'));
  screen(
    app,
    'wait',
    2,
    wall,
    h(
      'div',
      { className: 'until' },
      h('h1', { textContent: D.title }),
      clock,
      say,
      D.openAt
        ? h('p', {
            className: 'small',
            textContent: tr`Opens on ${new Date(D.openAt).toLocaleString(getLang(), { dateStyle: 'full', timeStyle: 'short' })}. You can close this page and come back later.`,
          })
        : '',
      extra || '',
    ),
  );
  tick();
  if (!over) stop = every(tick, 200);
}

// For the creator: every stage at the press of a button, with a clock that runs on from there.
export function rehearse(app: HTMLElement, back: () => void) {
  let target = Date.now() + STAGES[0][0] * 1000;
  const names: [string, number][] = [
    [tr('2 weeks'), 14 * DAY],
    [tr('1 week'), 7 * DAY],
    [tr('3 days'), 3 * DAY],
    [tr('24 hours'), DAY],
    [tr('12 hours'), 12 * HOUR],
    [tr('6 hours'), 6 * HOUR],
    [tr('3 hours'), 3 * HOUR],
    [tr('10 minutes'), 10 * MIN],
    [tr('1 minute'), MIN],
    [tr('The last 5 seconds'), 5],
  ];
  const show = () => {
    leave();
    const bar = h(
      'div',
      { className: 'row rehearse' },
      ...names.map(([n, s]) =>
        btn(n, () => {
          target = Date.now() + s * 1000;
        }),
      ),
      btn(
        tr('Back to the creator'),
        () => {
          leave();
          back();
        },
        { className: 'main' },
      ),
    );
    countdown(
      app,
      () => target - Date.now(),
      () => {
        target = Date.now() + STAGES[0][0] * 1000;
        show();
      },
      bar,
    );
  };
  show();
}
