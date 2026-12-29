import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { D, draw, fitting } from '../state.ts';
import { fx } from '../fx.ts';
import { later } from '../loop.ts';

export default function quick(u: Ui) {
  const n = u.by(8, 10, 12),
    qs = draw('quick', n, fitting('quick', 'quick', n)),
    // On the hard level a wrong answer takes something away. No answer never does.
    LOSS = u.by(0, 0, 0.5);
  let i = 0,
    sc = 0,
    bad = 0,
    used = false;
  const cost = D.hints === 'free' ? 0 : 5,
    worth = () => ((sc - bad * LOSS) * 100) / qs.length - (used ? cost : 0);
  u.rounds(qs.length);
  const next = () => {
    if (i >= qs.length) return u.end(worth(), tr`${sc} of ${qs.length} right.`);
    const q = qs[i++];
    let done = false;
    u.say('');
    const o = shuffle(q.a.slice(0, u.by(3, 9, 9)).map((t, j) => ({ t, ok: !j }))),
      bs = o.map((x) => btn(x.t, () => pick(x)));
    const pick = (x: { t: string; ok: boolean } | null) => {
      if (done || u.over()) return;
      done = true;
      u.stop!();
      const good = !!(x && x.ok);
      if (good) sc++;
      else if (x) bad++;
      u.pip(good ? 'full' : 'none');
      u.set(worth(), 'Score ');
      fx(good ? 'ok' : 'bad');
      bs.forEach((b, j) => {
        b.disabled = true;
        if (o[j].ok) b.className = 'r';
        else if (o[j] === x) b.className = 'w';
      });
      if (!x) u.say(tr('Too slow.'), 'bad');
      later(next, 1100);
    };
    const half = btn(
      cost ? tr('Remove two wrong answers (once, costs 5)') : tr('Remove two wrong answers (once)'),
      () => {
        if (done || u.over()) return;
        used = true;
        u.set(worth(), 'Score ');
        half.disabled = true;
        shuffle(o.map((x, j) => j).filter((j) => !o[j].ok))
          .slice(0, Math.max(1, o.length - 2))
          .forEach((j) => (bs[j].disabled = true));
      },
    );
    u.turn();
    u.body.replaceChildren(
      h('p', { className: 'mut small', textContent: tr`Question ${i} of ${qs.length}, ${sc} right` }),
      h('h3', { textContent: q.q, style: 'margin-bottom:16px' }),
      h('div', { className: 'opts' }, ...bs),
      used ? '' : h('p', { style: 'margin:14px 0 0' }, half),
    );
    u.slide();
    u.timer(10, () => pick(null));
  };
  next();
}
