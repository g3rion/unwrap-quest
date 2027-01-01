import type { Group } from '../../shared/types.ts';
import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, rnd, shuffle } from '../../shared/dom.ts';
import { S, draw, fitting } from '../state.ts';
import { move, glide } from '../fx.ts';
import { norm } from '../../shared/text.ts';

export default function groups(u: Ui) {
  // Mistakes to spare, and what each one costs
  const LIVES = u.by(6, 4, 3),
    COST = u.by(7, 12, 18),
    pool = fitting('groups', 'groups', 4);
  let gs: Group[];
  for (let k = 0; k < 50; k++) {
    const b = S.used.groups;
    gs = draw('groups', 4, pool);
    if (k < 49 && new Set(gs.flatMap((g) => g.t.map(norm))).size < 16) {
      S.used.groups = b || [];
      continue;
    }
    if (new Set(gs.flatMap((g) => g.t.map(norm))).size === 16) break;
  }
  let tiles = shuffle(gs!.flatMap((g, i) => g.t.map((t) => ({ t, i })))),
    sel: { t: string; i: number }[] = [],
    lives = LIVES,
    solved: number[] = [],
    cost = 0;
  const hb = u.hint(
    10,
    () => {
      const o = [0, 1, 2, 3].filter((i) => !solved.includes(i));
      if (o.length === 1) return { free: tr('Only one group is left, so the last four go together.') };
      const c = (i: number) => sel.filter((x) => x.i === i).length,
        m = Math.min(...o.map(c)),
        l = o.filter((i) => c(i) === m),
        i = l[rnd(l.length)],
        t = tiles.filter((x) => x.i === i && !sel.includes(x));
      return tr`One of the groups is “${gs[i].n}”, and ${t[rnd(t.length)].t} is in it.`;
    },
    () => {
      cost = 10;
      u.set(90 - COST * (LIVES - lives));
    },
  );
  const COL = ['#ffd27f', '#8ee0ae', '#8fd6de', '#f0a0ac'];
  const all = () => gs.map((g) => `${g.n}: ${g.t.join(', ')}`).join('\n');
  const lose = (t: string) => {
    const m = [0, 1, 2, 3].filter((i) => !solved.includes(i)),
      v = solved.length * 20;
    m.forEach(() => u.pip('none'));
    miss = new Set(m);
    solved.push(...m);
    tiles = [];
    sel = [];
    draw_();
    [...u.body.querySelectorAll('.missed')].forEach((e, i) =>
      move(e, [{ opacity: 0, translate: '0 14px' }, {}], { duration: 260, delay: i * 90, fill: 'backwards' }),
    );
    u.set(v, 'Score ');
    u.say(t, 'bad');
    u.end(v, all(), 300);
  };
  let miss = new Set();
  const draw_ = () => glide(u.body, '.tiles button', (e) => e.textContent, paint);
  const paint = () => {
    const ok = btn(
      tr('Submit'),
      () => {
        const a = sel.map((x) => x.i),
          c = Math.max(...a.map((x) => a.filter((y) => y === x).length));
        if (c === 4) {
          solved.push(a[0]);
          tiles = tiles.filter((x) => !sel.includes(x));
          sel = [];
          u.say(tr('Correct.'), 'ok');
          u.about('');
          u.pip('full');
          draw_();
          move(
            u.body.children[solved.length - 1],
            [
              { transform: 'scale(.85)', opacity: 0 },
              { transform: 'scale(1.04)', offset: 0.7 },
              { transform: 'none', opacity: 1 },
            ],
            380,
          );
          if (solved.length === 4) u.end(100 - COST * (LIVES - lives) - cost, all(), 450);
        } else {
          lives--;
          u.set(100 - COST * (LIVES - lives) - cost);
          u.say(
            (c === 3 ? tr('One away. ') : tr('No. ')) + tr`${lives} ${lives === 1 ? 'mistake' : 'mistakes'} left.`,
            'bad',
          );
          // The name of a group they haven’t found
          if (lives === 2) {
            const left = [0, 1, 2, 3].filter((i) => !solved.includes(i));
            u.about(tr`One of the groups: ${gs[left[rnd(left.length)]].n}.`, 1);
            u.slip();
          }
          if (!lives) return lose(tr('Out of mistakes. These were the groups you missed.'));
          draw_();
        }
      },
      { className: 'main', disabled: sel.length !== 4 || u.over() },
    );
    u.body.replaceChildren(
      ...solved.map((i) => {
        const d = h('div', { className: 'done' }, h('b', { textContent: gs[i].n }), h('br'), gs[i].t.join(', '));
        d.style.background = COL[i];
        if (miss.has(i)) d.classList.add('missed');
        return d;
      }),
      h(
        'div',
        {
          className: 'tiles',
          // The longest word decides how big the letters can be, so that no word is cut.
          style: `--l:${Math.max(...gs.flatMap((g) => g.t.flatMap((t) => t.split(/[\s-]/).map((w) => w.length))))}`,
        },
        ...tiles.map((x) => {
          const b = btn(
            x.t,
            () => {
              sel = sel.includes(x) ? sel.filter((y) => y !== x) : sel.length < 4 ? [...sel, x] : sel;
              draw_();
              move([...u.body.querySelectorAll('.tiles button')][tiles.indexOf(x)], [{ scale: 0.92 }, { scale: 1 }], {
                duration: 160,
                easing: 'ease-out',
              });
            },
            { className: sel.includes(x) ? 'sel' : '' },
          );
          b.setAttribute('aria-pressed', sel.includes(x));
          return b;
        }),
      ),
      u.over() || !tiles.length
        ? ''
        : h(
            'div',
            { className: 'row' },
            ok,
            btn(tr('Shuffle'), () => {
              tiles = shuffle(tiles);
              draw_();
            }),
            hb,
          ),
    );
  };
  u.rounds(4);
  u.set(100);
  draw_();
  u.slide();
  u.timer(420, () => lose(tr('Out of time. These were the groups you missed.')));
}
