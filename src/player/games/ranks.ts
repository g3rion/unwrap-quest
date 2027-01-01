import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, rnd } from '../../shared/dom.ts';
import { P, draw } from '../state.ts';
import { later } from '../loop.ts';
import { move } from '../fx.ts';

export default function ranks(u: Ui) {
  const s = draw('ranks', 1, P.ranks)[0],
    // How much so many right calls are worth
    RK = u.by(
      [0, 20, 40, 60, 75, 90, 100],
      [0, 5, 15, 25, 40, 55, 70, 85, 100],
      [0, 0, 5, 10, 20, 30, 42, 56, 70, 85, 100],
    ),
    // Things far apart are easy to tell from each other, and neighbours are not.
    far = (a: { n: string; v: number }, b: { n: string; v: number }) =>
      Math.abs(order.indexOf(a.v) - order.indexOf(b.v)),
    order = [...new Set(s.e.map((e) => e.v))].sort((a, b) => a - b),
    pick = (not?: { n: string; v: number }) => {
      const c = s.e.filter((e) => !not || (e.v !== not.v && e !== prev)),
        n = Math.max(2, Math.ceil(c.length / 2));
      if (not && u.by(1, 0, 1)) c.sort((a, b) => u.by(-1, 0, 1) * (far(a, not) - far(b, not))).splice(n);
      return c[rnd(c.length)];
    };
  let prev: { n: string; v: number } | null = null,
    a = pick(),
    n = 0,
    sc = 0;
  const N = RK.length - 1;
  u.rounds(N);
  const step = () => {
    const b = pick(a);
    prev = a;
    let shown = false;
    // The hidden number turns over first, and then the next one comes.
    const show = () => {
      shown = true;
      u.stop!();
      const e = u.body.querySelector('.vs > :last-child em');
      e!.textContent = b.v as unknown as string;
      move(e!, [{ transform: 'rotateX(90deg)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
      u.body.querySelectorAll<HTMLButtonElement>('.opts button').forEach((x) => (x.disabled = true));
      later(step, 850);
    };
    const ans = (up: boolean) => {
      if (u.over() || shown) return;
      const ok = b.v > a.v === up;
      if (ok) sc++;
      n++;
      u.pip(ok ? 'full' : 'none');
      u.set(RK[sc], 'Score ');
      const done = n >= N;
      u.say(`${ok ? tr('Yes') : tr('No')}. ${b.n}: ${b.v}.`, ok ? 'ok' : 'bad');
      a = b;
      if (done) u.end(RK[sc], tr`${sc} of ${N} right.`, 300);
      else show();
    };
    u.turn();
    u.body.replaceChildren(
      h('p', { className: 'mut small', textContent: tr`Call ${n + 1} of ${N}, ${sc} right` }),
      h('h3', { textContent: s.q, style: 'margin-bottom:14px' }),
      h(
        'div',
        { className: 'vs' },
        h('div', {}, h('b', { textContent: a.n }), h('em', { textContent: a.v })),
        h('div', {}, h('b', { textContent: b.n }), h('em', { textContent: '?' })),
      ),
      h('p', { textContent: tr`Compared with ${a.n}, ${b.n} is…` }),
      h(
        'div',
        { className: 'opts' },
        btn(s.hi, () => ans(true)),
        btn(s.lo, () => ans(false)),
      ),
    );
    u.slide();
    u.timer(12, () => {
      n++;
      u.pip('none');
      u.say(tr`Too slow. ${b.n}: ${b.v}.`, 'bad');
      a = b;
      n >= N ? u.end(RK[sc], tr`${sc} of ${N} right.`) : show();
    });
  };
  step();
}
