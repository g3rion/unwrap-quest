import type { Ui, Probe } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, rnd } from '../../shared/dom.ts';
import { cleanup, now, setKeys } from '../loop.ts';
import { move } from '../fx.ts';
import { play, note } from '../sound.ts';
// Notes fall down four lanes in time with a drum. Press the lane when a note is on the line.
const LANES = 4,
  FALL = 1700,
  KEYS: Record<string, number> = {
    d: 0,
    f: 1,
    j: 2,
    k: 3,
    ArrowLeft: 0,
    ArrowDown: 1,
    ArrowUp: 2,
    ArrowRight: 3,
    1: 0,
    2: 1,
    3: 2,
    4: 3,
  },
  // Bars of eight half beats. x is a note.
  EASY = ['x...x...', 'x...x.x.', 'x.x.x...', 'x...x...'],
  FULL = ['x.x.x...', 'x.xxx.x.', 'x..x..x.', 'xxx.x.x.', 'x.x.xx.x', 'x.xx..xx'];
// `e` is what shows it, and `done` says whether it was hit
type Note = { at: number; lane: number; pitch: number; done: number; e?: HTMLElement };
export default function beat(u: Ui) {
  const { bpm, bars, set, good } = (
      {
        easy: { bpm: 84, bars: 8, set: EASY, good: 220 },
        hard: { bpm: 122, bars: 14, set: FULL, good: 130 },
      } as Record<string, { bpm: number; bars: number; set: string[]; good: number }>
    )[u.level] || { bpm: 104, bars: 12, set: FULL.slice(0, 4), good: 170 },
    half = 30000 / bpm,
    lead = 8,
    notes: Note[] = [];
  let lane = rnd(LANES);
  // A tune goes up and down by a step or two, and every second bar repeats the rhythm of the one before.
  let form = '';
  for (let b = 0; b < bars; b++) {
    if (b % 2 === 0) form = set[rnd(set.length)];
    [...form].forEach((c, i) => {
      if (c !== 'x') return;
      lane = (lane + [1, 3, 1, 3, 2, 0][rnd(6)]) % LANES;
      notes.push({ at: (lead + b * 8 + i) * half, lane, pitch: lane + rnd(3), done: 0 });
    });
  }
  const last = notes.at(-1)!.at,
    t0 = now();
  let sum = 0,
    row = 0,
    most = 0,
    wrong = 0,
    ticked = -1,
    live = true;
  const time = () => now() - t0,
    // Nobody hits every note exactly, so a little less than all of it is already full points.
    worth = () => Math.max(0, Math.min(100, (sum / notes.length) * 108 - wrong));
  const pads = Array.from({ length: LANES }, (_, i) =>
      h('button', {
        type: 'button',
        ariaLabel: tr`Lane ${i + 1}`,
        textContent: 'DFJK'[i],
        onpointerdown: (e) => {
          if (e.button) return;
          e.preventDefault();
          hit(i);
        },
        onclick: (e) => e.detail === 0 && hit(i),
      }),
    ),
    lanes = Array.from({ length: LANES }, () => h('div')),
    said = h('b', { className: 'said' }),
    pen = h(
      'div',
      { className: 'beat' },
      h('div', { className: 'lanes' }, ...lanes, said),
      h('div', { className: 'pads4' }, ...pads),
    ),
    info = h('p', {
      className: 'mut two-lines',
      textContent: tr('Get ready. Press a lane when its note reaches the line.'),
    });
  for (const n of notes) {
    n.e = h('i');
    n.e!.dataset.p = n.lane as unknown as string;
  }
  (pen as Probe).due = () => notes.filter((n) => !n.done && Math.abs(n.at - time()) < 14).map((n) => n.lane);
  const tell = (text: string, cls: string) => {
    said.textContent = text;
    said.className = 'said ' + cls;
    move(
      said,
      [
        { opacity: 1, scale: 0.8 },
        { opacity: 1, scale: 1.1, offset: 0.2 },
        { opacity: 0, scale: 1 },
      ],
      {
        duration: 600,
        fill: 'forwards',
      },
    );
  };
  const hit = (i: number) => {
    if (u.over()) return;
    move(pads[i], [{ scale: 0.92 }, { scale: 1 }], 130);
    const t = time(),
      n = notes.find((x) => !x.done && x.lane === i && Math.abs(x.at - t) <= good);
    if (!n) {
      // A press at nothing costs a little, or hammering on all lanes would win.
      if (t > notes[0].at - 400) wrong += 1.5;
      row = 0;
      return;
    }
    const off = Math.abs(n.at - t);
    n.done = 1;
    sum += off < good * 0.5 ? 1 : 0.6;
    most = Math.max(most, ++row);
    note(n.pitch);
    n.e!.classList.add('hit');
    lanes[i].classList.add('lit');
    setTimeout(() => lanes[i].classList.remove('lit'), 120);
    setTimeout(() => n.e!.remove(), 160);
    tell(off < good * 0.5 ? tr('Perfect') : tr('Good'), off < good * 0.5 ? 'top' : '');
    info.textContent = row > 4 ? tr`${row} in a row` : '';
    u.set(worth(), 'Score ', true);
  };
  setKeys((e) => {
    const i = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (i === undefined) return;
    e.preventDefault();
    if (!e.repeat) hit(i);
  });
  u.body.append(info, pen);
  (document.activeElement as HTMLElement | null)?.blur();
  u.set(0, 'Score ');
  cleanup.push(() => (live = false));
  (function f() {
    if (!live || u.over()) return;
    const t = time(),
      k = Math.floor(t / half);
    // The drums: a kick on one and three, a snare on two and four, a hat in between.
    if (k !== ticked && t < last + 400) {
      ticked = k;
      play(k % 2 ? 'hat' : k % 4 ? 'snare' : 'kick');
      if (k < lead && k % 2 === 0) tell(String(4 - k / 2), 'top');
    }
    for (const n of notes) {
      if (n.done || n.at - t > FALL) continue;
      if (!n.e!.isConnected) lanes[n.lane].append(n.e!);
      n.e!.style.top = (1 - (n.at - t) / FALL) * 86 + '%';
      if (t - n.at <= good) continue;
      n.done = 2;
      row = 0;
      n.e!.classList.add('gone');
      setTimeout(() => n.e!.remove(), 300);
      info.textContent = '';
    }
    if (t > last + 900) {
      const got = notes.filter((n) => n.done === 1).length;
      return u.end(worth(), tr`${got} of ${notes.length} notes, and ${most} in a row.`);
    }
    requestAnimationFrame(f);
  })();
}
