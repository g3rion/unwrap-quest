import type { Piece } from '../blocks-rules.ts';
import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, shuffle } from '../../shared/dom.ts';
import { every, now, setKeys } from '../loop.ts';
import { fx, move } from '../fx.ts';
import { quickBtn } from '../pad.ts';
import { swipes } from '../swipe.ts';
import { W, H, SHAPES, pit, squares, fits, spin, down, lay } from '../blocks-rules.ts';
export default function blocks(u: Ui) {
  const [GOAL, pace] = ({ easy: [6, 900], hard: [12, 430] } as Record<string, number[]>)[u.level] || [9, 640];
  let g = pit(),
    bag: number[] = [],
    piece: Piece | null = null,
    lines = 0,
    laid = 0,
    due = 0,
    wait = 0,
    over = false;
  const draw = () => {
    if (!bag.length) bag = shuffle([0, 1, 2, 3, 4, 5, 6]);
    return bag.pop()!;
  };
  let next = draw();
  const cells = Array.from({ length: W * H }, () => h('i')),
    pen = h('div', { className: 'blocks', role: 'img', ariaLabel: tr('Falling blocks') }, ...cells),
    small = h('div', { className: 'coming', role: 'img', ariaLabel: tr('The next shape') }),
    info = h('p', { className: 'mut' });
  (pen as Probe).look = () => ({ g, piece });
  const paint = () => {
    const now_ = piece && squares(piece).map(([x, y]) => y * W + x),
      low = piece && squares(down(g, piece)).map(([x, y]) => y * W + x);
    cells.forEach((e, i) => {
      const v = g[(i / W) | 0][i % W],
        k = v !== null ? v : now_?.includes(i) ? piece!.kind : null;
      e.className = k !== null ? 'b' + k : low?.includes(i) ? 'low' : '';
    });
    info.textContent = tr`Rows: ${lines} of ${GOAL}`;
  };
  const come = () => {
    const kind = next;
    next = draw();
    const s = SHAPES[next][0];
    small.style.setProperty('--n', s.w);
    small.replaceChildren(
      ...Array.from({ length: s.w * s.h }, (_, i) =>
        h('i', { className: s.at.some(([x, y]) => y * s.w + x === i) ? 'b' + next : '' }),
      ),
    );
    piece = { kind, turn: 0, x: ((W - SHAPES[kind][0].w) / 2) | 0, y: 0 };
    due = now() + speed();
    if (fits(g, piece)) return paint();
    over = true;
    paint();
    u.end((lines * 100) / GOAL, tr`Full to the top, with ${lines} of ${GOAL} rows.`, 800);
  };
  const speed = () => pace * Math.max(0.55, 1 - lines * 0.04);
  const land = () => {
    const r = lay(g, piece!);
    laid++;
    piece = null;
    if (!r.full.length) {
      g = r.g;
      fx('tick');
      return come();
    }
    // The full rows light up before they go.
    lines = Math.min(GOAL, lines + r.full.length);
    fx('ok');
    for (const y of r.full)
      for (let x = 0; x < W; x++)
        move(
          cells[y * W + x],
          [
            { opacity: 1, scale: 1 },
            { opacity: 0.2, scale: 1.25 },
          ],
          { duration: 170, delay: x * 12 },
        );
    u.set((lines * 100) / GOAL, 'Score ');
    u.say(r.full.length > 1 ? tr`${r.full.length} rows at once!` : '', 'ok');
    g = r.g;
    wait = now() + 260;
  };
  const go = (x: number, y: number) => {
    if (!piece || over || u.over()) return false;
    const p = { ...piece, x: piece.x + x, y: piece.y + y };
    if (!fits(g, p)) return false;
    piece = p;
    if (y) due = now() + speed();
    paint();
    return true;
  };
  const turn = () => {
    if (!piece || over || u.over()) return;
    piece = spin(g, piece);
    fx('tick');
    paint();
  };
  const fall = () => {
    if (!piece || over || u.over()) return;
    piece = down(g, piece);
    paint();
    move(pen, [{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 0' }], 120);
    land();
  };
  (pen as Probe).turn = turn;
  (pen as Probe).fall = fall;
  (pen as Probe).go = go;
  setKeys((e) => {
    const f = {
      ArrowLeft: () => go(-1, 0),
      ArrowRight: () => go(1, 0),
      ArrowDown: () => go(0, 1),
      ArrowUp: () => e.repeat || turn(),
      ' ': () => e.repeat || fall(),
    }[e.key];
    if (!f) return;
    e.preventDefault();
    f();
  });
  const hold = swipes(
    u.body,
    (x, y) => {
      if (y > 0) for (let k = 0; k < 3; k++) go(0, 1);
      else if (y < 0) return;
      else go(x, 0);
    },
    { turns: true },
  );
  pen.onclick = turn;
  (document.activeElement as HTMLElement | null)?.blur();
  u.body.append(
    h('div', { className: 'over-pit' }, info, small),
    pen,
    h(
      'div',
      { className: 'keys5' },
      quickBtn('◀', tr('Left'), () => go(-1, 0)),
      quickBtn('⟳', tr('Turn'), turn),
      quickBtn('⤓', tr('Drop'), fall),
      quickBtn('▶', tr('Right'), () => go(1, 0)),
    ),
  );
  u.set(0, 'Score ');
  come();
  hold();
  every(() => {
    if (over || u.over()) return;
    const t = now();
    if (!piece) {
      if (t < wait) return;
      if (lines >= GOAL) {
        over = true;
        paint();
        return u.end(100, tr`${GOAL} rows with ${laid} shapes.`, 600);
      }
      return come();
    }
    if (t < due) return;
    if (!go(0, 1)) land();
  }, 30);
  u.timer(330, () => {
    over = true;
    u.end((lines * 100) / GOAL, tr`Out of time, with ${lines} of ${GOAL} rows.`);
  });
}
