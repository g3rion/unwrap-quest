import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import { sensible, draw, fitting } from '../state.ts';
import { read, was, names } from '../match.ts';
import { about } from '../category.ts';
import { move } from '../fx.ts';

export default function clues(u: Ui) {
  const n = u.by(2, 2, 3),
    DROP = u.by(50, 65, 90),
    cs = draw('clues', n, fitting('clues', 'clues', n));
  u.rounds(cs.length);
  let i = 0,
    sum = 0;
  const log: string[] = [];
  const next = () => {
    if (i >= cs.length) return u.end(sum / cs.length, log.join('\n'));
    const c = cs[i++];
    // An easy one begins with two clues, and the second is free.
    const r0 = Math.min(u.by(2, 1, 1), c.c.length - 1);
    let r = r0;
    const ul = h('div', { className: 'sort' }),
      add = (r: number) => {
        const e = h('div', {}, h('span', { textContent: c.c[r - 1] }));
        ul.append(e);
        move(
          e,
          [
            { opacity: 0, transform: 'translateY(-10px)' },
            { opacity: 1, transform: 'none' },
          ],
          220,
        );
      };
    for (let k = 1; k <= r; k++) add(k);
    const go = (v: number) => {
        sum += v;
        u.add(v / cs.length, 100 / cs.length);
        log.push(`${c.n[0]}: ${v}`);
        next();
      },
      miss = (t: string) => {
        if (r >= c.c.length) {
          go(0);
          return u.say(tr`It was ${c.n[0]}.`, 'bad');
        }
        r++;
        u.slip();
        add(r);
        u.say(t, 'bad');
      };
    u.turn();
    u.about(about(c, c.n[0]));
    u.body.replaceChildren(h('p', { className: 'mut small', textContent: tr`Mystery ${i} of ${cs.length}` }), ul);
    u.body.append(
      u.ask(tr('Your guess'), (g) => {
        const x = read(g, c.n, names());
        if (x.ok) {
          go(Math.round(100 - (DROP * (r - r0)) / Math.max(1, c.c.length - r0)));
          u.say(was(g, x) + tr('Correct.'), 'ok');
        } else if (x.name) miss(tr`${was(g, x)}Not ${x.name}.`);
        else if (!sensible(g)) u.say(tr`“${g}” isn’t in my dictionary. That was free.`, 'bad');
        else miss(tr`Not ${g}.`);
      }),
      h(
        'p',
        { style: 'margin-top:12px' },
        btn(tr('Next clue'), () => miss(tr('Here’s another clue.'))),
      ),
    );
    u.slide();
  };
  next();
  u.timer(n * 90, () => u.end(sum / cs.length, tr('Out of time.')));
}
