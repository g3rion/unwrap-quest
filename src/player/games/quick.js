import { tr } from '../../shared/i18n.js';
import { h, btn, shuffle } from '../../shared/dom.js';
import { P, draw } from '../state.js';
import { fx } from '../fx.js';
import { later } from '../loop.js';

export default function quick(u) {
  const qs = draw('quick', 10, P.quick);
  let i = 0,
    sc = 0,
    cost = 0;
  u.rounds(qs.length);
  const next = () => {
    if (i >= qs.length) return u.end((sc * 100) / qs.length - cost, tr`${sc} of ${qs.length} right.`);
    const q = qs[i++];
    let done = false;
    u.say('');
    const o = shuffle(q.a.map((t, j) => ({ t, ok: !j }))),
      bs = o.map((x) => btn(x.t, () => pick(x)));
    const pick = (x) => {
      if (done || u.over()) return;
      done = true;
      u.stop();
      const good = !!(x && x.ok);
      if (good) sc++;
      u.pip(good ? 'full' : 'none');
      u.set((sc * 100) / qs.length - cost, 'Score ');
      fx(good ? 'ok' : 'bad');
      bs.forEach((b, j) => {
        b.disabled = true;
        if (o[j].ok) b.className = 'r';
        else if (o[j] === x) b.className = 'w';
      });
      if (!x) u.say(tr('Too slow.'), 'bad');
      later(next, 1100);
    };
    const half = btn(tr('Remove two wrong answers (once, costs 5)'), () => {
      if (done || u.over()) return;
      cost = 5;
      u.set((sc * 100) / qs.length - 5, 'Score ');
      half.disabled = true;
      shuffle(o.map((x, j) => j).filter((j) => !o[j].ok))
        .slice(0, Math.max(1, o.length - 2))
        .forEach((j) => (bs[j].disabled = true));
    });
    u.turn();
    u.body.replaceChildren(
      h('p', { className: 'mut small', textContent: tr`Question ${i} of ${qs.length}, ${sc} right` }),
      h('h3', { textContent: q.q, style: 'margin-bottom:16px' }),
      h('div', { className: 'opts' }, ...bs),
      cost ? '' : h('p', { style: 'margin:14px 0 0' }, half),
    );
    u.slide();
    u.timer(10, () => pick(null));
  };
  next();
}
