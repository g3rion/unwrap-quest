import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, rnd } from '../../shared/dom.ts';
import { P, draw } from '../state.ts';
import { move, fx } from '../fx.ts';
import { later } from '../loop.ts';

export default function year(u: Ui) {
  const all = draw('year', 5, P.year),
    now = new Date().getFullYear(),
    // The part of the line one may be off before the points run out
    ROOM = u.by(3.5, 5, 9);
  let i = 0,
    sum = 0;
  const log: string[] = [];
  u.rounds(all.length);
  const next = () => {
    if (i >= all.length) return u.end(sum, log.join('\n'));
    const { q, y } = all[i++],
      // The line reaches back as far as the event needs, so that every year on it can be hit.
      from = [1900, 1400, 0].find((x) => y >= x) ?? Math.floor(y / 1000) * 1000,
      to = Math.max(now, y),
      wide = to - from;
    let lo = from,
      hi = to,
      cost = 0,
      done = false,
      touched = false;
    const big = h('div', { className: 'year' }),
      range = h('input', { type: 'range', min: from, max: to, step: 1, ariaLabel: tr('Year') }),
      dot = h('i', { hidden: true }),
      band = h('b', { hidden: true }),
      put = (v: number) => {
        range.value = Math.max(lo, Math.min(hi, v)) as unknown as string;
        big.textContent = range.value;
        touched = true;
        ok.disabled = false;
      },
      step = (d: number) =>
        btn((d > 0 ? '+' : '−') + Math.abs(d), () => (put(+range.value + d), fx('tick')), {
          ariaLabel: tr`${d} years`,
        });
    range.oninput = () => put(+range.value);
    const go = () => {
      if (done || u.over()) return;
      done = true;
      u.stop!();
      const full = 100 / all.length,
        off = Math.abs((range.value as unknown as number) - y),
        // Twenty-five years off is nothing in the 20th century, and further back it takes more to be that wrong.
        v = touched ? Math.max(0, full * (1 - off / (wide / ROOM)) - cost) : 0;
      sum += v;
      u.add(v, full);
      dot.style.left = ((y - from) / wide) * 100 + '%';
      dot.textContent = y as unknown as string;
      dot.hidden = false;
      move(
        dot,
        [
          { translate: '0 -26px', opacity: 0 },
          { translate: '0 0', opacity: 1 },
        ],
        320,
      );
      range.disabled = ok.disabled = true;
      u.say(
        !touched
          ? tr`Out of time. It was ${y}.`
          : !off
            ? tr`Exactly ${y}!`
            : tr`It was ${y}. You were ${off} ${off === 1 ? 'year' : 'years'} off.`,
        v >= full / 2 ? 'ok' : 'bad',
      );
      log.push(`${y}: ${q}`);
      later(next, 2100);
    };
    const ok = btn(tr('That’s the year'), go, { className: 'main', disabled: true });
    range.onkeydown = (e) => e.key === 'Enter' && touched && go();
    range.value = Math.round(from + wide / 2) as unknown as string;
    big.textContent = '?';
    u.say('');
    u.turn();
    u.body.replaceChildren(
      h('p', { className: 'mut small', textContent: tr`Event ${i} of ${all.length}` }),
      h('h3', { textContent: q }),
      big,
      h('div', { className: 'years' }, band, range, dot),
      h('div', { className: 'ends mut small' }, h('span', { textContent: from }), h('span', { textContent: to })),
      h('div', { className: 'row' }, step(-10), step(-1), step(1), step(10)),
      h(
        'div',
        { className: 'row', style: 'margin-top:14px' },
        ok,
        u.hint(
          4,
          () => {
            const w = Math.max(6, Math.round(wide / 5));
            lo = Math.max(from, Math.min(to - w, y - 2 - rnd(w - 3)));
            hi = Math.min(to, lo + w);
            band.style.left = ((lo - from) / wide) * 100 + '%';
            band.style.width = ((hi - lo) / wide) * 100 + '%';
            band.hidden = false;
            if (touched) put(+range.value);
            return tr`Between ${lo} and ${hi}.`;
          },
          () => (cost = 4),
        ),
      ),
    );
    u.slide();
    u.timer(30, go);
  };
  next();
}
