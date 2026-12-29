import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn } from '../../shared/dom.ts';
import PIECES from '../../../data/chess-pieces.json';
import puzzles from '../../../data/chess.txt';
import { draw } from '../state.ts';
import { board, square, white, after, moves, mate } from '../chess-rules.ts';
import { later } from '../loop.ts';
import { move as animate, fx } from '../fx.ts';
// "position key-move" is mate in one; "position key-move reply mates" is mate in two.
const ALL = puzzles.trim().split('\n'),
  ONE = ALL.filter((l) => l.split(' ').length === 2),
  TWO = ALL.filter((l) => l.split(' ').length > 2),
  PAY = [1, 0.7, 0.4];

const man = (p: string) => {
  const i = h('img', {
    alt: '',
    draggable: false,
    src:
      'data:image/svg+xml,' +
      encodeURIComponent((PIECES as Record<string, string>)[(white(p) ? 'w' : 'b') + p.toUpperCase()]),
  });
  i.dataset.man = p;
  return i;
};

export default function chess(u: Ui) {
  const twos = ({ easy: 0, hard: 2 } as Record<string, number>)[u.level] ?? 1,
    list = [
      ...draw('chess1', 3 - twos, ONE as unknown as object[], 0),
      ...(twos ? draw('chess2', twos, TWO as unknown as object[], 0) : []),
    ] as unknown as string[],
    NAMES: Record<string, string> = {
      k: tr('king'),
      q: tr('queen'),
      r: tr('rook'),
      b: tr('bishop'),
      n: tr('knight'),
      p: tr('pawn'),
    },
    V = 100 / list.length;
  let n = 0,
    sum = 0;
  u.rounds(list.length);
  const next = () => {
    if (n >= list.length) return u.end(sum, tr`Solved puzzles: ${solved} of ${list.length}.`);
    const [fen, key, reply, mates] = list[n++].split(' ');
    let b = board(fen),
      from = -1,
      tries = 0,
      cost = 0,
      second = false,
      busy = false;
    const last: number[] = [];
    const cells = b.map((_, i) =>
        h('button', { type: 'button', className: ((i >> 3) + i) % 2 ? 'dark' : '', onclick: () => tap(i) }),
      ),
      name = (i: number) => 'abcdefgh'[i % 8] + (8 - (i >> 3));
    const paint = () => {
      const to = from < 0 ? [] : moves(b, from);
      cells.forEach((c, i) => {
        const p = b[i];
        // A piece that stays where it is isn't drawn again.
        if (((c.firstChild as HTMLElement)?.dataset.man || '.') !== p)
          c.replaceChildren(...(p === '.' ? [] : [man(p)]));
        c.className =
          (((i >> 3) + i) % 2 ? 'dark' : '') +
          (p !== '.' ? (white(p) ? ' white' : ' black') : '') +
          (i === from ? ' from' : '') +
          (to.includes(i) ? ' to' : '') +
          (last.includes(i) ? ' last' : '');
        c.setAttribute(
          'aria-label',
          name(i) + (p === '.' ? '' : `, ${NAMES[p.toLowerCase()]}, ${white(p) ? tr('white') : tr('black')}`),
        );
      });
    };
    const move = (a: number, c: number) => {
      b = after(b, a, c);
      last.splice(0, 2, a, c);
      from = -1;
      paint();
      const [x, y] = [(a % 8) - (c % 8), (a >> 3) - (c >> 3)].map((v) => v * cells[c].offsetWidth);
      const e = cells[c].firstChild;
      (e as HTMLElement).style.zIndex = 2 as unknown as string;
      const run = animate(
        e as Element,
        [
          { transform: `translate(${x}px, ${y}px) scale(1.12)` },
          { transform: 'scale(1.12)', offset: 0.8 },
          { transform: 'none' },
        ],
        { duration: 300, easing: 'cubic-bezier(.3,.7,.3,1)' },
      );
      if (run) run.onfinish = () => ((e as HTMLElement).style.zIndex = '');
    };
    const right = () => {
      const v = V * Math.max(0, PAY[tries] - cost);
      sum += v;
      solved++;
      u.add(v, V);
      u.say(tr('Checkmate!'), 'ok');
      busy = true;
      later(next, 1300);
    };
    const wrong = (back: string[]) => {
      busy = true;
      tries++;
      const out = tries >= 3;
      u.say(out ? tr('That was the last try. This is the solution.') : tr('That isn’t mate. Try again.'), 'bad');
      later(() => {
        b = back;
        last.length = 0;
        from = -1;
        paint();
        if (!out) return (busy = false);
        u.add(0, V);
        const [x, y] = second ? mates.split(',')[0].match(/../g)!.map(square) : key.match(/../g)!.map(square);
        move(x, y);
        later(next, 2200);
      }, 900);
    };
    const tap = (i: number) => {
      if (busy || u.over()) return;
      if (from >= 0 && moves(b, from).includes(i)) {
        const was = b,
          a = from,
          uci = name(a) + name(i);
        move(a, i);
        fx('tick');
        if (mate(b, false)) return right();
        if (!mates || second || uci !== key) return wrong(was);
        busy = true;
        u.say(tr('Good. Black answers, and now it’s mate in one.'), 'ok');
        later(() => {
          move(...(reply.match(/../g)!.map(square) as [number, number]));
          second = true;
          busy = false;
        }, 900);
        return;
      }
      from = white(b[i]) && i !== from ? i : -1;
      paint();
    };
    u.body.replaceChildren(
      h('p', {
        className: 'mut',
        textContent:
          tr`Puzzle ${n} of ${list.length}. ` +
          (mates ? tr('White moves and gives mate in two moves.') : tr('White moves and gives mate at once.')),
      }),
      h('div', { className: 'chess' }, ...cells),
      h(
        'div',
        { className: 'row' },
        u.hint(
          Math.round(V * 0.3),
          () => {
            const s = square((second ? mates.split(',')[0] : key).slice(0, 2));
            return tr`Move the piece on ${name(s)}: ${NAMES[b[s].toLowerCase()]}.`;
          },
          () => (cost = 0.3),
        ),
        btn(tr('Skip'), () => {
          if (busy) return;
          tries = 2;
          wrong(b);
        }),
      ),
    );
    paint();
    if (n > 1) u.say('');
    u.slide();
  };
  let solved = 0;
  next();
  u.timer(420, () => u.end(sum, tr('Out of time.')));
}
