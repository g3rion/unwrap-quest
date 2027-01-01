import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { P, draw } from '../state.ts';
import { move, fx } from '../fx.ts';

export default function order(u: Ui) {
  // How many things there are, and what a check is worth, the last one first
  const MANY = u.by(5, 6, 8),
    PAY = u.by([40, 60, 85, 100], [40, 70, 100], [60, 100]),
    s = draw('order', 1, P.ranks)[0],
    seen = new Set(),
    it = [];
  for (const e of shuffle(s.e))
    if (!seen.has(e.v) && it.length < MANY) {
      seen.add(e.v);
      it.push(e);
    }
  const right = [...it].sort((a, b) => a.v - b.v);
  let cur = it,
    left = PAY.length,
    ok: boolean[] = [],
    cost = 0;
  const hb = u.hint(
    10,
    () => {
      const i = cur.findIndex((e, i) => e !== right[i]);
      return i < 0
        ? { free: tr('Everything is already in the right place. Press Check.') }
        : tr`${right[i].n} goes in place ${i + 1} of ${cur.length}. ${i ? tr`Everything above that is right.` : ''}`.trim();
    },
    () => {
      cost = 10;
      u.set(PAY[left - 1] - 10);
    },
  );
  if (cur.every((e, i) => e === right[i])) cur.reverse();
  const list = () => right.map((e) => `${e.v}: ${e.n}`).join('\n');
  const show = () => {
    const mv = (i: number, d: number) => {
      const b = btn(
        d < 0 ? '↑' : '↓',
        () => {
          [cur[i], cur[i + d]] = [cur[i + d], cur[i]];
          ok = [];
          show();
          fx('tick');
          const R = u.body.querySelectorAll('.sort div');
          move(R[i + d], [{ transform: `translateY(${-d * 50}px)` }, { transform: 'none' }], {
            duration: 170,
            easing: 'ease-out',
          });
          move(R[i], [{ transform: `translateY(${d * 50}px)` }, { transform: 'none' }], {
            duration: 170,
            easing: 'ease-out',
          });
          const x = u.body.querySelectorAll('.sort div')[i + d].querySelectorAll('button')[d < 0 ? 0 : 1];
          (x.disabled ? (x.parentNode as HTMLElement).querySelector<HTMLElement>('button:not(:disabled)') : x)!.focus();
        },
        { disabled: !cur[i + d] },
      );
      b.setAttribute('aria-label', tr`Move ${cur[i].n} ${d < 0 ? 'up' : 'down'}`);
      return b;
    };
    u.body.replaceChildren(
      h('h3', { textContent: s.o, style: 'margin-bottom:14px' }),
      h(
        'div',
        { className: 'sort' },
        ...cur.map((e, i) =>
          h(
            'div',
            { className: ok[i] ? 'r' : '' },
            h('span', { textContent: e.n + (ok[i] ? ' ✓' : '') }),
            mv(i, -1),
            mv(i, 1),
          ),
        ),
      ),
      btn(
        tr('Check'),
        () => {
          if (u.over()) return;
          ok = cur.map((e, i) => e === right[i]);
          const c = ok.filter(Boolean).length;
          left--;
          show();
          u.body
            .querySelectorAll('.sort .r')
            .forEach((e, i) =>
              move(e, [{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], { duration: 260, delay: i * 70 }),
            );
          if (c === cur.length) return u.end(PAY[left] - cost, list(), 300);
          if (!left) return u.end((c * 48) / cur.length, list(), 300);
          u.set(PAY[left - 1] - cost);
          u.say(tr`${c} of ${cur.length} in the right place. ${left} ${left === 1 ? 'check' : 'checks'} left.`, 'bad');
        },
        { className: 'main' },
      ),
      ' ',
      hb,
    );
  };
  show();
  u.slide();
  u.set(100);
  u.timer(180, () => u.end(0, tr('Out of time.\n') + list()));
}
