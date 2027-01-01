import type { Word } from '../../shared/types.ts';
import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, rnd } from '../../shared/dom.ts';
import { P, known, draw, fitting, inPolish } from '../state.ts';
import { was, start } from '../match.ts';
import { about } from '../category.ts';
import { plain, POLISH } from '../../shared/text.ts';
import { move, calm, fx } from '../fx.ts';
import { later, setKeys } from '../loop.ts';

export default function wordle(u: Ui) {
  const WG = u.by([100, 100, 100, 95, 85, 70, 50], [100, 100, 95, 85, 70, 50], [100, 95, 85, 70, 50, 30]),
    five = (x: Word) => x.w.length === 5,
    long = (x: Word) => [6, 7].includes(x.w.length),
    it = draw('wordle', 1, fitting('wordle', 'wordle', 1, u.by(five, five, long)))[0],
    { w, hint } = it,
    n = w.length,
    rows: HTMLDivElement[] = [],
    green = new Set();
  // The row with Polish letters doesn't depend on the word itself, or it would give it away.
  const tails = inPolish() || P.wordle.some((x) => plain(x.w) !== x.w);
  let cur = '',
    st: Record<string, string> = {},
    r = 0,
    cost = 0;
  const grid = h('div', { className: 'wgrid' }),
    kb = h('div', { className: 'kb' }),
    K: Record<string, HTMLElement> = {};
  for (let i = 0; i < WG.length; i++) {
    const row = h('div', { className: 'wrow' }, ...Array.from({ length: n }, () => h('span')));
    rows.push(row);
    grid.append(row);
  }
  const paint = () => {
    [...rows[r].children].forEach((c, i) => (c.textContent = cur[i] || ''));
    rows[r].classList.toggle('long', cur.length > n);
    if (cur.length > n) u.say(tr`“${cur}” is ${cur.length - n} too long. The word has ${n} letters.`, 'bad');
  };
  const key = (c: string) => {
    if (u.over() || r >= WG.length) return;
    u.say('');
    if (c === 'del') cur = cur.slice(0, -1);
    else if (c === 'enter') {
      if (cur.length < n) return u.say(tr`The word has ${n} letters.`, 'bad');
      if (cur.length > n) return paint();
      if (!known(cur)) return u.say(tr`“${cur}” isn’t in my dictionary. That didn’t cost you a try.`, 'bad');
      const left: Record<string, number> = {},
        res = Array(n).fill('x');
      [...w].forEach((c, i) => {
        if (cur[i] === c) {
          res[i] = 'g';
          green.add(i);
        } else left[c] = (left[c] || 0) + 1;
      });
      [...cur].forEach((c, i) => {
        if (res[i] !== 'g' && left[c] > 0) {
          res[i] = 'y';
          left[c]--;
        }
      });
      const gone = cur;
      res.forEach((x, i) => {
        const o: Record<string, number> = { x: 0, y: 1, g: 2 },
          c = rows[r].children[i];
        if (!(st[cur[i]] && o[st[cur[i]]] >= o[x])) st[cur[i]] = x;
        move(c, [{ transform: 'none' }, { transform: 'rotateX(90deg)', offset: 0.5 }, { transform: 'none' }], {
          duration: 320,
          delay: i * 130,
        });
        const k = () => {
          c.className = x;
          fx('tick');
        };
        calm ? k() : later(k, i * 130 + 160);
      });
      later(
        () =>
          [...gone].forEach((c) => {
            if (K[c]) K[c].className = st[c];
          }),
        calm ? 0 : n * 130 + 200,
      );
      if (cur === w) {
        kb.inert = true;
        return u.end(WG[r] - cost, tr`The word was ${w.toUpperCase()}.`, n * 130 + 350);
      }
      cur = '';
      if (++r >= WG.length) return u.end(0, tr`The word was ${w.toUpperCase()}.`, n * 130 + 350);
      u.set(WG[r] - cost);
      later(u.slip, calm ? 0 : n * 130 + 200);
    } else if (cur.length < n + 8) {
      cur += c;
      const t = rows[r].children[cur.length - 1];
      t && move(t, [{ transform: 'scale(1.18)' }, { transform: 'none' }], 110);
    }
    if (r < WG.length) paint();
  };
  for (const line of ['qwertyuiop', 'asdfghjkl', '>zxcvbnm<', ...(tails ? [POLISH] : [])])
    kb.append(
      h(
        'div',
        {},
        ...[...line].map((c) =>
          c === '>'
            ? btn(tr('Enter'), () => key('enter'), { className: 'w' })
            : c === '<'
              ? btn(tr('Delete'), () => key('del'), { className: 'w' })
              : (K[c] = btn(c, () => key(c))),
        ),
      ),
    );
  setKeys((e) => {
    if (e.key === 'Enter') {
      if (
        (e.target as Element).closest &&
        (e.target as Element).closest('.card button') &&
        !(e.target as Element).closest('.kb')
      )
        return;
      e.preventDefault();
      key('enter');
    } else if (e.key === 'Backspace') key('del');
    else if (/^[a-ząćęłńóśźż]$/i.test(e.key)) key(e.key.toLowerCase());
  });
  document.activeElement && (document.activeElement as HTMLElement).blur();
  u.body.append(
    grid,
    kb,
    h(
      'p',
      { style: 'margin:14px 0 0' },
      u.hint(
        10,
        () => {
          const o = [...w].map((_, i) => i).filter((i) => !green.has(i)),
            q = o.filter((i) => !st[w[i]]),
            i = (q.length ? q : o)[rnd((q.length ? q : o).length)];
          return r
            ? tr`${hint || tr('A letter you’re missing')}. Letter ${i + 1} is ${w[i].toUpperCase()}.`
            : hint || start(w);
        },
        () => {
          cost = 10;
          u.set(WG[r] - 10);
        },
      ),
    ),
  );
  u.about(about(it, w), 3);
  u.set(100);
  u.timer(300, () => u.end(0, tr`Out of time. The word was ${w.toUpperCase()}.`));
}
