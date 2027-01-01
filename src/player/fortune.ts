import { art, artUrl } from '../shared/art.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn, rnd } from '../shared/dom.ts';
import { screen } from '../shared/screen.ts';
import { enter, back } from '../shared/nav.ts';
import { D, S, save, sync, next } from './state.ts';
import { type Prize, turns, until, most, prizes } from './fortune-rules.ts';
import { leave, cleanup, later } from './loop.ts';
import { fx, move, calm, confetti, rise } from './fx.ts';
// What the wheel gives and how often it turns is in fortune-rules.ts.
const app = document.getElementById('app')!;
const TURN = 45,
  at = (deg: number, r: number) => [
    100 + r * Math.sin((deg * Math.PI) / 180),
    100 - r * Math.cos((deg * Math.PI) / 180),
  ];
const drawn = (all: { text?: string; pic?: string; n?: number }[]) =>
  `<svg viewBox="0 0 200 200" aria-hidden="true">${all
    .map((p, i) => {
      const [a, b] = [at(i * TURN - 22.5, 94), at(i * TURN + 22.5, 94)],
        [x, y] = at(i * TURN, 66);
      return `<path class="slice s${i % 4}${p.n === Math.max(...all.map((q) => q.n || 0)) ? ' best-of' : ''}" d="M100 100L${a}A94 94 0 0 1 ${b}z"/>
        <g transform="rotate(${i * TURN} ${x} ${y})">${
          p.pic
            ? `<image href="${artUrl(p.pic)}" x="${x - 15}" y="${y - 15}" width="30" height="30"/>`
            : `<text x="${x}" y="${y + 7}">${p.text}</text>`
        }</g>`;
    })
    .join(
      '',
    )}${all.map((_, i) => `<circle class="peg" cx="${at(i * TURN + 22.5, 94)[0]}" cy="${at(i * TURN + 22.5, 94)[1]}" r="3.4"/>`).join('')}<circle class="hub" cx="100" cy="100" r="17"/><path class="hub-star" d="M100 89l3.3 7 7.7.9-5.700 5.300 1.500 7.600-6.800-3.800-6.800 3.800 1.500-7.600-5.700-5.300 7.700-.9z"/></svg>`;

export function spin(board: () => void) {
  leave();
  enter(board);
  const draw = () => {
    const all = prizes(),
      disc = h('button', {
        type: 'button',
        className: 'disc-of',
        ariaLabel: tr('Spin the wheel'),
        onclick: () => go(),
      }),
      flap = h('i', { className: 'flap', ariaHidden: 'true' }),
      out = h('div', { className: 'spun', role: 'status' }),
      start = btn(tr('Spin'), () => go(), { className: 'main' });
    disc.innerHTML = drawn(all);
    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      // Another tab may have used this turn.
      sync();
      if (turns() < 1) return back();
      const win = rnd(8),
        p = all[win];
      // It counts at once, so closing the page while the wheel turns takes nothing away.
      S.spun = (S.spun || 0) + 1;
      if (p.n) S.extra = (S.extra || 0) + p.n;
      if (p.hint) S.hints = (S.hints || 0) + 1;
      if (p.wake) S.awake = Date.now();
      save();
      start.disabled = true;
      const end = 360 * (5 + rnd(3)) - win * TURN + (Math.random() - 0.5) * (TURN - 9),
        ms = calm ? 0 : 3600 + rnd(1700),
        soft = 2.6 + Math.random() * 1.2,
        t0 = performance.now();
      let peg = 0,
        frame = 0;
      cleanup.push(() => cancelAnimationFrame(frame));
      const step = () => {
        const t = ms ? Math.min(1, (performance.now() - t0) / ms) : 1,
          a = end * (1 - (1 - t) ** soft),
          n = Math.floor((a + 22.5) / TURN);
        (disc.firstChild as SVGElement).style.rotate = a + 'deg';
        if (n !== peg) {
          peg = n;
          if (t < 1) fx('tick');
          move(flap, [{ rotate: '-26deg' }, { rotate: '0deg' }], { duration: 150, easing: 'ease-out' });
        }
        if (t < 1) frame = requestAnimationFrame(step);
        else landed(p);
      };
      step();
    };
    const landed = (p: Prize) => {
      fx('win');
      app.querySelector<HTMLElement>('.fortune .top button')!.hidden = true;
      out.replaceChildren(
        h('p', { className: 'won' }, p.pic ? art(p.pic) : '', ' ' + p.say),
        h(
          'p',
          { className: 'row', style: 'justify-content:center' },
          turns() > 0 ? btn(tr('Spin again'), () => draw(), { className: 'main' }) : '',
          btn(tr('Back to the games'), () => back(), { className: turns() > 0 ? '' : 'main' }),
        ),
      );
      rise(out);
      confetti(p.text === all[4].text ? 130 : 60, out);
      later(() => out.querySelector<HTMLElement>('.main')!.focus(), 300);
    };
    out.append(h('p', {}, start));
    screen(
      app,
      'fortune',
      3,
      h(
        'div',
        { className: 'card fortune' },
        h(
          'div',
          { className: 'top' },
          h('h2', { textContent: tr('Wheel of fortune') }),
          btn(tr('Not now'), () => back()),
        ),
        h('div', { className: 'spinner' }, disc, flap),
        out,
      ),
    );
    scrollTo(0, 0);
    start.focus({ preventScroll: true });
  };
  draw();
}
// The line on the page with the games: a turn to take, or how far the next one is
export function wheel(board: () => void) {
  if (!D.wheel || !next() || most() < 1) return '';
  const n = turns();
  if (n < 1 && !until()) return '';
  const pic = h('i', { ariaHidden: 'true' });
  pic.innerHTML = drawn(Array.from({ length: 8 }, () => ({ text: '' })));
  const e =
    n > 0
      ? h(
          'button',
          { type: 'button', className: 'chance on', onclick: () => spin(board) },
          pic,
          h('b', { textContent: n === 1 ? tr('Spin the wheel of fortune') : tr`Spin the wheel of fortune (${n})` }),
        )
      : h(
          'p',
          { className: 'chance' },
          pic,
          h('span', {
            textContent:
              until() === 1
                ? tr('Wheel of fortune: score points in one more game to spin it')
                : tr`Wheel of fortune: score points in ${until()} more games to spin it`,
          }),
        );
  e.dataset.key = 'wheel';
  return e;
}
