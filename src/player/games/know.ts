import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { P, draw } from '../state.ts';
import { fx, rise } from '../fx.ts';
import { later } from '../loop.ts';
// Questions the giver wrote about the two of them. There is a second chance, and what the giver wants to add.
export default function know(u: Ui) {
  const all = draw('know', Math.min(10, P.know.length), P.know, 0),
    full = 100 / all.length,
    // What the first answer is worth, the second and so on
    PAY = u.by([1, 0.7, 0.4], [1, 0.4], [1]);
  let i = 0,
    sum = 0,
    first = 0;
  u.rounds(all.length);
  const next = () => {
    if (i >= all.length) return u.end(sum, tr`${first} of ${all.length} right at once.`);
    const e = all[i++];
    let miss = 0,
      done = false;
    u.say('');
    const o = shuffle(e.a.map((t, j) => ({ t, ok: !j }))),
      bs = o.map((x, j) =>
        btn(x.t, () => {
          if (done || u.over()) return;
          if (!x.ok) {
            bs[j].disabled = true;
            bs[j].className = 'w';
            // With one answer left there is nothing to choose.
            if (++miss < Math.min(PAY.length, o.length - 1)) return u.say(tr('Not quite. Try once more.'), 'bad');
          }
          finish(x.ok ? PAY[miss] : 0);
        }),
      ),
      after = h('div', { className: 'after' });
    const finish = (k: number) => {
      done = true;
      u.stop!();
      if (k === 1) first++;
      sum += full * k;
      u.add(full * k, full);
      bs.forEach((b, j) => {
        b.disabled = true;
        if (o[j].ok) b.className = 'r';
      });
      u.say(k ? tr('Yes, that’s it!') : tr`It was: ${e.a[0]}.`, k ? 'ok' : 'bad');
      if (!k) fx('bad');
      const on = btn(tr('Next'), next, { className: 'main' });
      after.append(e.say ? h('p', { className: 'note', textContent: e.say }) : '', on);
      rise(after);
      on.focus({ preventScroll: true });
    };
    u.turn();
    u.body.replaceChildren(
      h('p', { className: 'mut small', textContent: tr`Question ${i} of ${all.length}, ${first} right` }),
      h('h3', { textContent: e.q, style: 'margin-bottom:16px' }),
      h('div', { className: 'opts' }, ...bs),
      after,
    );
    u.slide();
    // Nobody there: it goes on without them.
    u.timer(60, () => {
      if (done) return;
      finish(0);
      const at = i;
      later(() => at === i && next(), 2500);
    });
  };
  next();
}
