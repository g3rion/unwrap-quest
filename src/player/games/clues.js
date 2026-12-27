import { tr } from '../../shared/i18n.js';
import { h, btn } from '../../shared/dom.js';
import { P, sensible, draw } from '../state.js';
import { read, was, names } from '../match.js';
import { about } from '../category.js';
import { move } from '../fx.js';

export default function clues(u) {
  const cs = draw('clues', 2, P.clues);
  u.rounds(cs.length);
  let i = 0,
    sum = 0;
  const log = [];
  const next = () => {
    if (i >= cs.length) return u.end(sum / cs.length, log.join('\n'));
    const c = cs[i++];
    let r = 1;
    const ul = h('div', { className: 'sort' }),
      add = () => {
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
    add();
    const go = (v) => {
        sum += v;
        u.add(v / cs.length, 100 / cs.length);
        log.push(`${c.n[0]}: ${v}`);
        next();
      },
      miss = (t) => {
        if (r >= c.c.length) {
          go(0);
          return u.say(tr`It was ${c.n[0]}.`, 'bad');
        }
        r++;
        u.slip();
        add();
        u.say(t, 'bad');
      };
    u.turn();
    u.about(about(c, c.n[0]));
    u.body.replaceChildren(h('p', { className: 'mut small', textContent: tr`Mystery ${i} of ${cs.length}` }), ul);
    u.body.append(
      u.ask(tr('Your guess'), (g) => {
        const x = read(g, c.n, names());
        if (x.ok) {
          go(Math.round(100 - (65 * (r - 1)) / Math.max(1, c.c.length - 1)));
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
  u.timer(180, () => u.end(sum / cs.length, tr('Out of time.')));
}
