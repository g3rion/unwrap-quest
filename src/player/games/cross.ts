import type { Crossing } from '../crossing.ts';
import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { plain } from '../../shared/text.ts';
import { P, S, save } from '../state.ts';
import { crossing } from '../crossing.ts';
import { move, calm, fx } from '../fx.ts';
import { later, now } from '../loop.ts';
const mixed = (w: string) => {
  let m = w;
  for (let i = 0; i < 9 && m === w; i++) m = shuffle([...w]).join('');
  return m.toUpperCase().split('').join(' ');
};

// A word in the grid, and a square with its letter `c` and what they wrote there
type Placed = Crossing['words'][number] & { w: string; hint: string; done: boolean; bad?: boolean };
type Cell = { x: number; y: number; c: string; v: string; box: HTMLElement; words: Placed[]; ok?: boolean };
export default function cross(u: Ui) {
  const WORDS = u.by(5, 7, 9),
    SIZE = u.by(9, 9, 10),
    SLIP = u.by(0, 0, 3);
  // Words that haven't been in a crossword yet come first. Only some of them fit, so only those count as used.
  const all = P.wordle.map((e, i) => [e, i] as const),
    short = all.filter(([e]) => e.w.length <= SIZE),
    ok = short.length < WORDS ? all : short,
    size = Math.max(SIZE, ...ok.map(([e]) => e.w.length)),
    used = new Set(S.used.cross),
    pick = [
      ...shuffle(ok.filter(([e, i]) => e.mine && !used.has(i))),
      ...shuffle(ok.filter(([, i]) => !used.has(i))),
      ...shuffle(ok),
    ]
      .filter((x, i, all) => all.findIndex((y) => y[1] === x[1]) === i)
      .slice(0, u.by(26, 26, 34)),
    puzzle = crossing(
      pick.map(([e]) => e.w),
      WORDS,
      size,
    ),
    words = puzzle!.words.map((p): Placed => {
      const { w, hint } = pick[p.i][0];
      // The giver's own words come without a hint, so their letters are the clue.
      return { ...p, w, hint: hint || tr`Mixed letters: ${mixed(w)}`, done: false };
    });
  S.used.cross = [...(S.used.cross || []), ...puzzle!.words.map((p) => pick[p.i][1])].slice(-600);
  save();
  const cells = new Map<number, Cell>(),
    key = (x: number, y: number) => y * size + x,
    along = (p: Placed) => [...p.w].map((c, k) => cells.get(key(p.x + (p.down ? 0 : k), p.y + (p.down ? k : 0)))!);
  let on = words[0],
    at = 0,
    lost = 0,
    solved = 0,
    rest = '', // letters somebody may still type after the word is already complete
    typed = 0;
  // Phones only show their keyboard for a field, so a field lies unseen over the square.
  const inp = h('input', {
    className: 'under',
    autocomplete: 'off',
    spellcheck: false,
    ariaLabel: tr('Letters'),
  });
  inp.setAttribute('autocapitalize', 'none');
  const grid = h('div', { className: 'cross' }, inp),
    clue = h('p', { className: 'clue' });
  grid.style.setProperty('--w', puzzle!.w);
  for (const p of words)
    [...p.w].forEach((c, k) => {
      const [x, y] = [p.x + (p.down ? 0 : k), p.y + (p.down ? k : 0)];
      let e = cells.get(key(x, y))!;
      if (!e) {
        e = { c, x, y, v: '', words: [], box: h('span', { onclick: () => tap(e) }) };
        e.box.style.gridArea = `${y + 1} / ${x + 1}`;
        e.box.append(h('i'), h('b'));
        cells.set(key(x, y), e);
        grid.append(e.box);
      }
      e.words.push(p);
      if (!k) e.box.firstChild!.textContent = p.no as unknown as string;
    });
  const lines = new Map(words.map((p) => [p, btn('', () => go(p, 0), { className: 'hinted' })]));
  for (const [p, e] of lines) e.append(h('b', { textContent: p.no }), ` ${p.hint} (${p.w.length})`);
  const paint = () => {
    const line = along(on);
    for (const e of cells.values()) {
      e.box.lastChild!.textContent = e.v;
      e.box.className = [
        e.ok && 'ok',
        e.words.some((p) => p.bad) && !e.ok && 'bad',
        line.includes(e) && 'on',
        line[at] === e && 'here',
      ]
        .filter(Boolean)
        .join(' ');
    }
    for (const [p, e] of lines) e.classList.toggle('done', p.done) || e.classList.toggle('on', p === on);
    clue.replaceChildren(
      h('b', { textContent: `${on.no} ${on.down ? tr('down') : tr('across')}` }),
      ` ${on.hint} (${on.w.length})`,
    );
    inp.style.gridArea = line[at].box.style.gridArea;
  };
  const go = (p: Placed, i: number) => {
    if (u.over()) return;
    on = p;
    at = Math.max(0, i);
    paint();
    inp.focus({ preventScroll: true });
  };
  const tap = (e: Cell) => {
    const p = along(on)[at] === e ? e.words.find((x) => x !== on) || on : e.words.includes(on) ? on : e.words[0];
    go(p, along(p).indexOf(e));
  };
  const score = () => Math.max(0, (solved * 100) / words.length - lost);
  const judge = (p: Placed) => {
    const all = along(p);
    p.bad = false;
    if (p.done || all.some((e) => !e.v)) return;
    if (!all.every((e) => plain(e.v) === plain(e.c))) {
      p.bad = true;
      lost += SLIP;
      return u.say(tr`${p.no} ${p.down ? tr('down') : tr('across')} doesn’t fit yet.`, 'bad');
    }
    p.done = true;
    solved++;
    all.forEach((e, i) => {
      e.v = e.c;
      e.ok = true;
      const hop = () => move(e.box, [{ scale: 1 }, { scale: 1.2 }, { scale: 1 }], 260);
      calm || later(hop, i * 50);
    });
    u.set(score(), 'Score ');
    fx('ok');
    if (solved === words.length) u.end(score(), tr('Every word is in its place.'), 1100);
  };
  // Letters that are already there may be typed again or left out, both work.
  const type = (c: string) => {
    const late = now() - typed > 1500;
    typed = now();
    if (rest && !late && plain(c) === plain(rest[0])) return void (rest = rest.slice(1));
    rest = '';
    const all = along(on),
      p = on;
    if (all[at].ok) {
      const same = plain(all[at].c) === plain(c),
        free = all.findIndex((e, i) => i > at && !e.ok);
      if (same || free < 0) {
        at = Math.min(at + 1, all.length - 1);
        return paint();
      }
      at = free;
    }
    const e = all[at];
    e.v = c;
    if (!calm) move(e.box.lastChild as Element, [{ scale: 0.4 }, { scale: 1 }], 120);
    for (const x of e.words) judge(x);
    // A letter that fits can finish the word that crosses it.
    if (u.over()) return paint();
    if (p.done) {
      rest = p.w.slice(at + 1);
      const next = words.find((x) => !x.done);
      if (next) return go(next, 0);
    }
    at = Math.min(at + 1, all.length - 1);
    paint();
  };
  const back = () => {
    const all = along(on);
    if (!all[at].v || all[at].ok) at = Math.max(0, at - 1);
    if (!all[at].ok) all[at].v = '';
    for (const x of all[at].words) x.bad = false;
    paint();
  };
  // The field always holds one letter, so that a phone has something to delete.
  const clear = () => {
    inp.value = '·';
    inp.setSelectionRange(1, 1);
  };
  inp.onfocus = clear;
  inp.oninput = () => {
    if (u.over()) return;
    if (!inp.value) back();
    // A pasted text counts as far as the longest word goes. Thousands of letters would freeze the page.
    else for (const c of (inp.value.slice(0, 200).toLowerCase().match(/\p{L}/gu) || []).slice(0, SIZE)) type(c);
    clear();
  };
  inp.onkeydown = (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === 'Enter' || e.key === 'Tab') {
      const left = words.filter((p) => !p.done || p === on);
      const p = left[(left.indexOf(on) + (e.shiftKey ? left.length - 1 : 1)) % left.length];
      // With Tab one can still leave the grid once all is done.
      if (left.length > 1) (e.preventDefault(), go(p, 0));
    } else if (step) {
      e.preventDefault();
      const c = along(on)[at],
        to = cells.get(key(c.x + step[0], c.y + step[1]));
      if (!to || c.x + step[0] < 0 || c.x + step[0] >= size) return;
      const p = to.words.find((x: { down: boolean }) => x.down === !!step[1]) || to.words[0];
      go(p, along(p).indexOf(to));
    }
  };
  const help = u.hint(
    5,
    () => {
      const all = along(on),
        i = all.findIndex((e) => !e.v || plain(e.v) !== plain(e.c));
      at = i;
      rest = '';
      const c = all[i].c.toUpperCase();
      type(all[i].c);
      return tr`The letter is ${c}.`;
    },
    () => {
      lost += 5;
    },
  );
  const list = (down: boolean) =>
    h(
      'div',
      {},
      h('h3', { textContent: down ? tr('Words down') : tr('Words across') }),
      ...[...lines].filter(([p]) => p.down === down).map((x) => x[1]),
    );
  u.body.append(
    clue,
    grid,
    h('p', { style: 'margin:12px 0' }, help),
    h('div', { className: 'clues' }, list(false), list(true)),
  );
  u.set(0, 'Score ');
  u.timer(300, () => {
    for (const e of cells.values()) e.v = e.c;
    paint();
    u.end(score(), tr`Out of time. ${solved} of ${words.length} words.`, 1800);
  });
  go(on, 0);
}
