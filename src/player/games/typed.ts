import type { Reading } from '../match.ts';
import type { Entry } from '../../shared/types.ts';
import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import { sensible } from '../state.ts';
import { read, was, start, names } from '../match.ts';
import { about } from '../category.ts';
import { norm } from '../../shared/text.ts';

// Something to name: `n` are the right answers.
type Asked = Entry & { n: string[] };
export default function typed<T extends Asked>(
  u: Ui,
  qs: T[],
  sec: number,
  view: (e: T) => Node,
  exact?: (g: string, word: string) => boolean,
) {
  let i = 0,
    sum = 0;
  const log: string[] = [],
    V = 100 / qs.length,
    // What is left after so many wrong tries
    worth = (n: number) => u.by(n > 2 ? 0.7 : 1, n > 1 ? 0.6 : 1, Math.max(0.25, 1 - 0.3 * n));
  u.rounds(qs.length);
  const next = () => {
    if (i >= qs.length) return u.end(sum, log.join('\n'));
    const q = qs[i++];
    let tries = 0,
      cost = 0;
    u.turn();
    u.about(about(q, q.n[0]));
    u.body.replaceChildren(h('p', { className: 'mut small', textContent: tr`${i} of ${qs.length}` }), view(q));
    u.body.append(
      u.ask(tr('Your answer'), (g) => {
        const x = exact ? ({ ok: exact(norm(g), q.n[0]) } as Reading) : read(g, q.n, names());
        if (x.ok) {
          const v = V * Math.max(0, worth(tries) - cost);
          sum += v;
          u.add(v, V);
          log.push(q.n[0]);
          next();
          u.say(was(g, x) + tr('Correct.'), 'ok');
        } else if (!x.name && !sensible(g)) u.say(tr`“${g}” isn’t in my dictionary. That was free.`, 'bad');
        else {
          tries++;
          u.slip();
          u.say(tr`${was(g, x)}Not ${x.name || g}.`, 'bad');
        }
      }),
      h(
        'div',
        { className: 'row', style: 'margin-top:12px' },
        u.hint(
          Math.round(V / 5),
          () => q.hint || start(q.n[0], u.tried()),
          () => (cost = 0.2),
        ),
        btn(tr('Skip'), () => {
          u.add(0, V);
          log.push(tr`${q.n[0]} (skipped)`);
          next();
          u.say(tr`It was ${q.n[0]}.`);
        }),
      ),
    );
    u.slide();
  };
  next();
  u.timer(sec, () =>
    u.end(
      sum,
      tr('Out of time.\n') +
        [...log, ...qs.slice(i - 1).map((q: { n: unknown[] }) => tr`${q.n[0]} (missed)`)].join('\n'),
    ),
  );
}
