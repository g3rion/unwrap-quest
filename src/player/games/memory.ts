import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { fx, move } from '../fx.ts';

export default function memory(u: Ui) {
  // What so many numbers are worth. The last one ends the game.
  const MEM = u.by(
    [0, 0, 0, 25, 45, 65, 85, 100],
    [0, 0, 0, 0, 20, 40, 55, 70, 80, 90, 95, 100],
    [0, 0, 0, 0, 5, 15, 25, 36, 48, 61, 74, 87, 100],
  );
  let n = u.by(3, 4, 5),
    lives = u.by(3, 2, 1),
    best = 0;
  const round = () => {
    const at = shuffle([...Array(30).keys()]).slice(0, n);
    let k = 0;
    u.turn();
    u.body.replaceChildren(
      h('p', {
        className: 'mut',
        textContent: tr`Click 1 to ${n} in order. The numbers vanish when you click 1, or after a few seconds. ${lives} ${lives === 1 ? 'life' : 'lives'} left.`,
      }),
    );
    const g = h('div', { className: 'mem' }),
      bs: HTMLButtonElement[] = [];
    let hidden = false;
    const hide = () => {
      if (hidden) return;
      hidden = true;
      at.forEach((c, i) => {
        if (i >= k) {
          bs[c].textContent = '';
          bs[c].classList.add('hid');
          move(bs[c], [{ transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
        }
      });
    };
    for (let c = 0; c < 30; c++) {
      const i = at.indexOf(c),
        b = btn(
          i < 0 ? '' : i + 1,
          () => {
            if (u.over()) return;
            if (i === k) {
              k++;
              b.classList.add('no');
              hide();
              fx('tick');
              if (k === n) {
                best = n;
                u.set(MEM[best], 'Score ');
                n++;
                if (n >= MEM.length) return u.end(100, tr('Perfect.'));
                u.say(tr('Correct. One more.'), 'ok');
                round();
              }
            } else {
              lives--;
              b.classList.add('w');
              u.say(tr('Wrong one.'), 'bad');
              if (!lives) return u.end(MEM[best], best ? tr`You remembered ${best}.` : tr('You didn’t clear a round.'));
              round();
            }
          },
          { className: i < 0 ? 'no' : '' },
        );
      b.setAttribute('aria-label', i < 0 ? tr('Empty') : tr('Tile'));
      if (i >= 0) b.setAttribute('aria-label', tr('Tile ') + (c + 1));
      bs.push(b);
      g.append(b);
    }
    u.body.append(g);
    u.slide();
    u.timer(2.5 + n * 0.9, hide);
  };
  round();
}
