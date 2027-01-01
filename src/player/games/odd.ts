import type { Group } from '../../shared/types.ts';
import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, rnd, shuffle } from '../../shared/dom.ts';
import { P, draw, fitting } from '../state.ts';
import { later } from '../loop.ts';

export default function odd(u: Ui) {
  const N = u.by(6, 8, 10),
    LOSS = u.by(0, 0, 0.5);
  let n = 0,
    sc = 0,
    bad = 0;
  u.rounds(N);
  const gs = draw('odd', N, fitting('odd', 'groups', N));
  const next = () => {
    if (n >= N) return u.end(((sc - bad * LOSS) * 100) / N, tr`${sc} of ${N} right.`);
    const g = gs[n++];
    // The stranger comes from the same topic when it should be hard, and from another one when it should be easy.
    const all = P.groups.filter((x) => x !== g && !x.t.some((t) => g.t.includes(t))),
      near = all.filter(
        u.by(
          (x: Group) => x.topic !== g.topic,
          () => true,
          (x: Group) => x.topic === g.topic,
        ),
      ),
      others = near.length ? near : all,
      o = others[rnd(others.length)] || P.groups.find((x) => x !== g)!;
    let done = false;
    u.say('');
    const it = shuffle([
        ...shuffle(g.t)
          .slice(0, 3)
          .map((t): { t: string; odd?: boolean } => ({ t })),
        { t: o.t[rnd(4)], odd: true },
      ]),
      bs = it.map((x) => btn(x.t, () => pick(x)));
    const pick = (x: { t: string; odd?: boolean } | null) => {
      if (done || u.over()) return;
      done = true;
      u.stop!();
      const ok = !!(x && x.odd);
      if (ok) sc++;
      else if (x) bad++;
      u.add(ok ? 100 / N : x ? (-LOSS * 100) / N : 0, 100 / N);
      bs.forEach((b, j) => {
        b.disabled = true;
        b.className = it[j].odd ? 'r' : it[j] === x ? 'w' : '';
      });
      u.say(tr`${ok ? tr('Yes.') : x ? tr('No.') : tr('Too slow.')} The others: ${g.n}.`, ok ? 'ok' : 'bad');
      later(next, 1700);
    };
    u.turn();
    u.body.replaceChildren(
      h('h3', { textContent: tr('Three belong together. Which one doesn’t?'), style: 'margin-bottom:16px' }),
      h('div', { className: 'opts' }, ...bs),
    );
    u.slide();
    u.timer(14, () => pick(null));
  };
  next();
}
