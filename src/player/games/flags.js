import { tr } from '../../shared/i18n.js';
import { h, btn, shuffle } from '../../shared/dom.js';
import { P, draw } from '../state.js';
import { fix, was, start } from '../match.js';
import { country, local, localPart } from '../countries.js';
import { later } from '../loop.js';

const TWINS = [
  ['Chad', 'Romania'],
  ['Indonesia', 'Monaco'],
];

export default function flags(u) {
  const fs = draw('flags', 5, P.flags, 0);
  let i = 0,
    sum = 0;
  const log = [],
    V = [20, 18, 16, 13, 10, 6];
  u.rounds(5);
  const next = () => {
    if (i >= fs.length) return u.end((sum * 5) / fs.length, log.join('\n'));
    const f = fs[i++];
    let r = 0,
      cost = 0;
    const order = shuffle([0, 1, 2, 3, 4, 5]),
      cover = h('div', {}, ...order.map(() => h('i')));
    cover.children[order[0]].className = 'off';
    const go = (v) => {
      v = Math.max(0, v - cost);
      sum += v;
      u.add((v * 5) / fs.length, 20);
      log.push(tr`${local(f.n[0])}: ${v} points`);
      [...cover.children].forEach((c) => (c.className = 'off'));
      u.body.inert = true;
      later(() => {
        u.body.inert = false;
        next();
      }, 750);
    };
    const miss = (t) => {
      if (++r > 5) {
        go(0);
        return u.say(tr`That was ${local(f.n[0])}.`, 'bad');
      }
      cover.children[order[r]].className = 'off';
      u.slip();
      u.say(t, 'bad');
    };
    u.turn();
    u.about(P.places[f.n[0]] ? tr`Continent: ${localPart(P.places[f.n[0]])}.` : '', 3);
    u.body.replaceChildren(
      h('p', { className: 'mut small', textContent: tr`Flag ${i} of ${fs.length}` }),
      h(
        'div',
        { className: 'flag' },
        h('img', {
          alt: tr('Part of a flag'),
          draggable: false,
          src: f.src,
        }),
        cover,
      ),
    );
    u.body.append(
      u.ask(tr('Country'), (g) => {
        // Two pairs of flags differ only in a shade or in their shape, so either name will do.
        const x = country(g, f.n, (n) => TWINS.some((t) => t.includes(n) && t.includes(f.n[0])));
        if (x.ok) {
          go(V[r]);
          u.say(was(g, x) + tr('Correct.'), 'ok');
        } else if (x.name) miss(tr`${was(g, x)}Not ${x.name}.`);
        else u.say(tr`“${g}” isn’t a country I know. That was free.`, 'bad');
      }),
      h(
        'div',
        { className: 'row', style: 'margin-top:12px' },
        btn(tr('Show more'), () => miss(tr('Here’s another piece.'))),
        u.hint(
          3,
          () => {
            const c = P.places[f.n[0]],
              seen = u
                .tried()
                .map((g) =>
                  fix(
                    g,
                    Object.keys(P.places).map((x) => [x]),
                  ),
                )
                .some((x) => x && P.places[x.e[0]] === c);
            return c && !seen ? tr`Think ${localPart(c)}.` : start(local(f.n[0]), u.tried());
          },
          () => (cost = 3),
        ),
      ),
    );
    u.slide();
  };
  next();
  u.timer(150, () => u.end((sum * 5) / fs.length, tr('Out of time.\n') + log.join('\n')));
}
