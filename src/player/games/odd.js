import { tr } from '../../shared/i18n.js';
import { h, btn, rnd, shuffle } from '../../shared/dom.js';
import { P, draw } from '../state.js';
import { later } from '../loop.js';

export default function odd(u) {
  const N = 8;
  let n = 0,
    sc = 0;
  u.rounds(N);
  const gs = draw('odd', N, P.groups);
  const next = () => {
    if (n >= N) return u.end((sc * 100) / N, tr`${sc} of ${N} right.`);
    const g = gs[n++];
    const others = P.groups.filter((x) => x !== g && !x.t.some((t) => g.t.includes(t))),
      o = others[rnd(others.length)] || P.groups.find((x) => x !== g);
    let done = false;
    u.say('');
    const it = shuffle([
        ...shuffle(g.t)
          .slice(0, 3)
          .map((t) => ({ t })),
        { t: o.t[rnd(4)], odd: true },
      ]),
      bs = it.map((x) => btn(x.t, () => pick(x)));
    const pick = (x) => {
      if (done || u.over()) return;
      done = true;
      u.stop();
      const ok = !!(x && x.odd);
      if (ok) sc++;
      u.add(ok ? 100 / N : 0, 100 / N);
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
