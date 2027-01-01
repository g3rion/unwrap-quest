import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { D } from '../state.ts';
import { move } from '../fx.ts';

export default function sums(u: Ui) {
  // Children only add and take away, up to twenty.
  const GOAL = D.kids ? 8 : u.by(12, 16, 16);
  let done = 0,
    a: number,
    text: string;
  const next = () => {
    const k = D.kids ? 0 : u.by(Math.min(1, done >> 3), Math.min(3, done >> 2), Math.min(4, 1 + (done >> 2))),
      n = (lo: number, hi: number) => lo + rnd(hi - lo + 1),
      kind = rnd(k < 1 ? 2 : 4);
    if (kind === 0) {
      const x = D.kids ? n(1, 10) : n(3, 15 + k * 20),
        y = D.kids ? n(1, 10) : n(3, 15 + k * 20);
      a = x + y;
      text = `${x} + ${y}`;
    } else if (kind === 1) {
      const y = D.kids ? n(1, 9) : n(2, 12 + k * 15);
      a = D.kids ? n(1, 20 - y) : n(2, 12 + k * 15);
      text = `${a + y} − ${y}`;
    } else if (kind === 2) {
      const x = n(3, 6 + k * 2),
        y = n(3, 9);
      a = x * y;
      text = `${x} × ${y}`;
    } else {
      const y = n(3, 6 + k);
      a = n(3, 9);
      text = `${a * y} ÷ ${y}`;
    }
    q.textContent = text;
    move(
      q,
      [
        { opacity: 0, translate: '30px 0' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 170, easing: 'ease-out' },
    );
  };
  const q = h('div', { className: 'big' });
  const row = u.ask(tr('Answer'), (g) => {
    if (Number(g.replace(',', '.')) !== a) return u.say(tr`${text} isn’t ${g}.`, 'bad');
    done++;
    u.set((done / GOAL) * 100, 'Score ');
    if (done === GOAL) return u.end(100, tr`All ${GOAL}, with time to spare.`);
    u.say(tr('Right.'), 'ok');
    next();
  });
  row.querySelector('input')!.inputMode = 'numeric';
  u.body.append(q, row);
  next();
  u.timer(60, () => u.end((done / GOAL) * 100, tr`${done} right in a minute.`));
}
