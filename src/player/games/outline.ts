import type { Ui } from '../play.ts';
import { tr, getLang } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import { P, draw, fitting } from '../state.ts';
import { was, start } from '../match.ts';
import { country, local, localPart } from '../countries.ts';
import { land, outline as shape, middle, partOf, km, heading, KNOWN } from '../map.ts';
import { later } from '../loop.ts';
import { move } from '../fx.ts';

export default function outline(u: Ui) {
  const seen = (s: { n: string }) => KNOWN.includes(s.n),
    suits = u.by(seen, null, (s) => !seen(s)),
    all = draw('outline', 5, suits ? fitting('outline', 'shapes', 5, suits) : P.shapes, 0),
    V = u.by([20, 19, 17, 15, 12, 8], [20, 18, 16, 13, 10, 6], [20, 15, 11, 7, 4, 2]),
    names = (n: string) => P.flags.find((f) => f.n[0] === n)?.n || [n],
    WAYS = [
      tr('to the north'),
      tr('to the north-east'),
      tr('to the east'),
      tr('to the south-east'),
      tr('to the south'),
      tr('to the south-west'),
      tr('to the west'),
      tr('to the north-west'),
    ];
  let i = 0,
    sum = 0;
  const log: string[] = [];
  u.rounds(all.length);
  const next = () => {
    if (i >= all.length) return u.end((sum * 5) / all.length, log.join('\n'));
    const { n } = all[i++];
    let miss = 0,
      cost = 0;
    const pic = h('div', { className: 'shape', role: 'img', ariaLabel: tr('The shape of a country') });
    pic.innerHTML = `<svg viewBox="-6 -6 312 312" aria-hidden="true"><path fill-rule="evenodd" d="${shape(n)}"/></svg>`;
    const go = (v: number) => {
      v = Math.max(0, v - cost);
      sum += v;
      u.add((v * 5) / all.length, 20);
      log.push(tr`${local(n)}: ${v} points`);
      pic.classList.add(v ? 'known' : 'lost');
      move(pic, [{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], 380);
      u.body.inert = true;
      later(() => {
        u.body.inert = false;
        next();
      }, 1100);
    };
    const wrong = (t: string) => {
      if (++miss < V.length) {
        u.slip();
        return u.say(t, 'bad');
      }
      go(0);
      u.say(tr`That was ${local(n)}.`, 'bad');
    };
    u.turn();
    u.about(tr`Continent: ${localPart(partOf(n))}.`);
    u.body.replaceChildren(
      h('p', { className: 'mut small', textContent: tr`Country ${i} of ${all.length}` }),
      pic,
      u.ask(tr('Country'), (g) => {
        const x = country(g, names(n));
        if (x.ok) {
          go(V[miss]);
          return u.say(was(g, x) + tr('Correct.'), 'ok');
        }
        if (!x.name) return u.say(tr`“${g}” isn’t a country I know. That was free.`, 'bad');
        // How far off the guess is, and which way to look
        const there = land(x.of!) && middle(x.of!),
          here = middle(n);
        wrong(
          was(g, x) +
            (there
              ? tr`Not ${x.name}. It lies about ${(Math.round(km(there, here) / 100) * 100 || 100).toLocaleString(getLang())} km ${WAYS[heading(there, here)]}.`
              : tr`Not ${x.name}.`),
        );
      }),
      h(
        'div',
        { className: 'row', style: 'margin-top:12px' },
        btn(tr('Skip'), () => {
          miss = V.length;
          wrong('');
        }),
        u.hint(
          3,
          () => tr`${start(local(n), u.tried())} ${tr`Think ${localPart(partOf(n))}.`}`,
          () => (cost = 3),
        ),
      ),
    );
    u.slide();
  };
  next();
  u.timer(200, () => u.end((sum * 5) / all.length, tr('Out of time.\n') + log.join('\n')));
}
