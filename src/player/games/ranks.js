import { tr } from '../../shared/i18n.js';
import { h, btn, rnd } from '../../shared/dom.js';
import { P, draw } from '../state.js';
import { later } from '../loop.js';
import { move } from '../fx.js';
const RK = [0, 5, 15, 25, 40, 55, 70, 85, 100];

export default function ranks(u) {
  const s = draw('ranks', 1, P.ranks)[0],
    pick = (not) => {
      const c = s.e.filter((e) => !not || (e.v !== not.v && e !== prev));
      return c[rnd(c.length)];
    };
  let prev = null,
    a = pick(),
    n = 0,
    sc = 0;
  const N = 8;
  u.rounds(N);
  const step = () => {
    const b = pick(a);
    prev = a;
    let shown = false;
    // The hidden number turns over first, and then the next one comes.
    const show = () => {
      shown = true;
      u.stop();
      const e = u.body.querySelector('.vs > :last-child em');
      e.textContent = b.v;
      move(e, [{ transform: 'rotateX(90deg)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
      u.body.querySelectorAll('.opts button').forEach((x) => (x.disabled = true));
      later(step, 850);
    };
    const ans = (up) => {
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
