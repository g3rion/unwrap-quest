import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { draw, fitting } from '../state.ts';
import { fix, simpler, was } from '../match.ts';
import { calm, fx, count } from '../fx.ts';
import { later } from '../loop.ts';
import { art } from '../../shared/art.ts';
import { norm } from '../../shared/text.ts';

export default function dive(u: Ui) {
  const ps = draw('dive', 5, fitting('dive', 'dive', 5)),
    PT = [10, 30, 60, 85, 100],
    // What each answer is worth to the score out of 100. Chosen so that no answer pays less than under the old 8/14/20 scale.
    // An easy gift is kinder to obvious answers, and a hard one wants the rare ones.
    WORTH = u.by([55, 75, 95, 110, 120], [40, 55, 75, 100, 120], [15, 35, 60, 90, 110]),
    TN = [tr('Shallow'), tr('Reef'), tr('Deep'), tr('Abyss'), tr('Pearl')];
  let i = 0,
    sum = 0,
    score = 0;
  const log: string[] = [];
  const left = h('div'),
    sub = h('div', { className: 'sub' }, art('Submarine')),
    dep = h('b', { textContent: '0' }),
    sea = h(
      'div',
      { className: 'sea' },
      ...[0, 250, 500, 750, 1000].map((m) => {
        const e = h('i', { textContent: m });
        e.style.top = 6 + m * 0.088 + '%';
        return e;
      }),
      sub,
    ),
    done = h('div', { className: 'dives' });
  sub.setAttribute('aria-hidden', 'true');
  u.body.append(
    h('div', { className: 'dive' }, left, h('div', {}, h('p', { className: 'depth' }, dep, ' m'), sea)),
    done,
  );
  u.rounds(ps.length);
  const next = () => {
    if (i >= ps.length) return u.end(score / ps.length, log.join('\n'));
    const p = ps[i++];
    let cost = 0,
      busy = false;
    u.say('');
    const go = (t: string, k: number, typo?: string) => {
      if (busy || u.over()) return;
      busy = true;
      u.stop!();
      const v = k < 0 ? 0 : PT[k],
        w = k < 0 ? 0 : WORTH[k] - cost,
        d0 = (sum * 10) / ps.length;
      sum += v;
      score += w;
      const d1 = (sum * 10) / ps.length;
      log.push(`${p.q}: ${t}${v ? tr`, ${v} points` : ''}`);
      u.add(w / ps.length, 100 / ps.length);
      count(dep, Math.round(d0), Math.round(d1), 900);
      sub.style.top = 6 + d1 * 0.088 + '%';
      sea.style.setProperty('--d', d1 / 1000);
      done.append(
        h(
          'div',
          { className: 't' + k },
          h('span', { textContent: t }),
          h('small', { textContent: k < 0 ? tr('Nothing') : TN[k] }),
          h('b', { textContent: '+' + v }),
        ),
      );
      left.replaceChildren(
        h('p', { className: 'mut small', textContent: p.q }),
        h(
          'div',
          { className: 'tier t' + k },
          h('b', { textContent: k < 0 ? tr('No answer') : TN[k] }),
          h('span', { textContent: k < 0 ? tr('You stay where you are.') : tr`${t}, +${v} points` }),
        ),
      );
      u.say(typo || '');
      fx(k < 0 ? 'bad' : k >= 3 ? 'win' : 'ok');
      later(next, calm ? 700 : 1500);
    };
    left.replaceChildren(
      h('p', {
        className: 'mut small',
        textContent: tr`Prompt ${i} of ${ps.length}. The rarer the answer, the deeper you go: 10, 30, 60 or 85, and 100 for one special answer.`,
      }),
      h('h3', { textContent: p.q, style: 'margin-bottom:14px' }),
    );
    left.append(
      u.ask(tr('Your answer'), (g) => {
        const same = fix(g, p.t.flat()),
          f = same || simpler(g, p.t.flat(), p.q);
        if (!f) return u.say(tr`“${g}” isn’t on my list. Try a simpler word, or another idea.`, 'bad');
        go(
          f.e[0],
          p.t.findIndex((x) => x.includes(f.e)),
          same ? was(g, { typo: (f.typo && f.e[0]) as string }) : tr`Counted “${g}” as ${f.e[0]}. `,
        );
      }),
      h(
        'p',
        { style: 'margin:12px 0 0' },
        u.hint(
          4,
          () => {
            const l = p.t[3].filter((e) => norm(e[0]).length > 3),
              a = (l.length ? l : p.t[3])[rnd(l.length || p.t[3].length)][0];
            return tr`One obscure answer starts with ${a.slice(0, 2)} and has ${norm(a).length} letters.`;
          },
          () => (cost = 20),
        ),
      ),
    );
    u.slide();
    u.timer(30, () => go(tr('no answer'), -1));
  };
  next();
}
