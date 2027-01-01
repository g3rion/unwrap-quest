import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { fx } from '../fx.ts';
import { later } from '../loop.ts';

export default function simon(u: Ui) {
  // What so many lights are worth. The last one ends the game.
  const SCORE = u.by(
      [0, 0, 20, 40, 60, 80, 100],
      [0, 0, 0, 20, 35, 50, 65, 80, 90, 100],
      [0, 0, 0, 0, 10, 20, 31, 43, 57, 71, 85, 100],
    ),
    LAST = SCORE.length - 1,
    PACE = u.by(1.25, 1, 0.78);
  const NAMES = [tr('Red'), tr('Green'), tr('Blue'), tr('Yellow')],
    pads = NAMES.map((n, i) =>
      h('button', {
        type: 'button',
        className: 'pad p' + i,
        ariaLabel: n,
        textContent: '▲■●★'[i],
        onpointerdown: (e) => e.button === 0 && press(i),
        onclick: (e) => e.detail === 0 && press(i),
      }),
    );
  const info = h('p', { className: 'mut' });
  let seq: number[] = [],
    at = 0,
    lives = u.by(3, 2, 1),
    open = false,
    best = 0;
  const flash = (i: number, ms: number) => {
    pads[i].classList.add('lit');
    fx('pad' + i);
    setTimeout(() => pads[i].classList.remove('lit'), ms);
  };
  const show = () => {
    open = false;
    at = 0;
    info.textContent = tr`Watch. ${seq.length} lights, ${lives} ${lives === 1 ? 'life' : 'lives'} left.`;
    const gap = Math.max(330, 640 - seq.length * 35) * PACE;
    seq.forEach((s, k) => later(() => flash(s, gap * 0.6), 600 + k * gap));
    later(
      () => {
        open = true;
        info.textContent = tr('Your turn.');
      },
      600 + seq.length * gap,
    );
  };
  const press = (i: number) => {
    if (!open || u.over()) return;
    flash(i, 160);
    if (i !== seq[at]) {
      open = false;
      u.say(tr('Wrong light.'), 'bad');
      if (!--lives)
        return u.end(SCORE[best], best ? tr`You repeated ${best} lights.` : tr('You didn’t finish a round.'), 600);
      return later(show, 900);
    }
    if (++at < seq.length) return;
    open = false;
    best = seq.length;
    u.set(SCORE[best], 'Score ');
    if (best >= LAST) return u.end(100, tr`${LAST} in a row. Perfect.`, 600);
    u.say(tr('Right. One more.'), 'ok');
    seq.push(rnd(4));
    later(show, 700);
  };
  seq = Array.from({ length: u.by(2, 3, 4) }, () => rnd(4));
  u.body.append(info, h('div', { className: 'simon' }, ...pads));
  later(show, 400);
}
