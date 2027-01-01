import { tr } from '../shared/i18n.ts';
import { h, rnd, btn } from '../shared/dom.ts';
import { icon } from '../shared/icons.ts';
import { S, save } from './state.ts';
// Small sounds, confetti and number tweens. Motion is skipped when the system asks for less.
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const move = (e: Element, f: Keyframe[], o: number | KeyframeAnimationOptions) =>
  calm ? null : e.animate(f, o);
// The pieces of a board, whatever the game.
const PIECES =
  '.wrow, .cable button, .chess img, .sudoku button, .car, .glass, .mines button, .pairs button, .picross button, .search button, .pad, .scene button, .merge div, .pest button, .jig button, .nine button, .disc button, .tiles button, .sort > div, .opts button, .mem button, .vs > div, .eq i, .kb > div, .digits button, button.ball';
// They come in one after another, and all are there in under half a second.
export const deal = (root: Element) => {
  if (calm) return;
  const all = [...root.querySelectorAll(PIECES)];
  all.forEach((e, i) =>
    e.animate(
      [
        { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 220, delay: (i * 240) / all.length, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' },
    ),
  );
};
// After a win a wave runs across the board.
export const cheer = (root: Element) => {
  if (calm) return;
  const all = [...root.querySelectorAll(PIECES)].filter((e) => !e.matches('.kb > div, .digits button, button.ball'));
  all.forEach((e, i) =>
    e.animate([{ translate: '0 0' }, { translate: '0 -7px' }, { translate: '0 0' }], {
      duration: 320,
      delay: (i * 380) / all.length,
      easing: 'ease-in-out',
    }),
  );
};
// Pieces that change places when the board is drawn anew glide there. `name` tells which piece is which.
export const glide = <E extends HTMLElement = HTMLElement>(
  root: Element,
  pieces: string,
  name: (e: E) => unknown,
  change: () => void,
) => {
  const at = () =>
      new Map([...root.querySelectorAll<E>(pieces)].map((e) => [name(e), [e, e.getBoundingClientRect()] as const])),
    old = calm ? null : at();
  change();
  if (!old) return;
  for (const [k, [e, now]] of at()) {
    const was = old.get(k)?.[1];
    if (was && Math.hypot(was.left - now.left, was.top - now.top) > 2)
      e.animate([{ translate: `${was.left - now.left}px ${was.top - now.top}px` }, { translate: '0 0' }], {
        duration: 300,
        easing: 'cubic-bezier(.2,.8,.3,1)',
      });
  }
};
const RISE = [
  { opacity: 0, translate: '0 10px' },
  { opacity: 1, translate: '0 0' },
];
export const rise = (e: Element, ms = 220) => move(e, RISE, { duration: ms, easing: 'ease-out' });
let fxc: AudioContext | undefined;
export function fx(kind: string) {
  if (S.mute) return;
  try {
    fxc = fxc || new AudioContext();
    // Firefox reports it as an error when somebody leaves before the sound has woken up.
    if (fxc.state !== 'running') fxc.resume().catch(() => {});
    const T = (
      {
        ok: [
          [660, 0, 0.09],
          [990, 0.08, 0.14],
        ],
        bad: [
          [200, 0, 0.12],
          [150, 0.1, 0.16],
        ],
        pad0: [[262, 0, 0.3]],
        pad1: [[330, 0, 0.3]],
        pad2: [[392, 0, 0.3]],
        pad3: [[523, 0, 0.3]],
        tick: [[520, 0, 0.035]],
        hint: [
          [740, 0, 0.08],
          [880, 0.07, 0.08],
        ],
        win: [
          [523, 0, 0.1],
          [659, 0.1, 0.1],
          [784, 0.2, 0.1],
          [1047, 0.3, 0.28],
        ],
        key: [
          [392, 0, 0.12],
          [523, 0.12, 0.12],
          [659, 0.24, 0.12],
          [784, 0.36, 0.12],
          [1047, 0.48, 0.45],
        ],
      } as Record<string, [number, number, number][]>
    )[kind];
    for (const [f, at, len] of T) {
      const o = fxc.createOscillator(),
        g = fxc.createGain(),
        t = fxc.currentTime + at + 0.01;
      o.type = kind === 'bad' ? 'sawtooth' : 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(kind === 'bad' ? 0.035 : 0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g).connect(fxc.destination);
      o.start(t);
      o.stop(t + len + 0.02);
    }
  } catch (e) {}
}
export const soundBtn = () => {
  const b = btn(
      '',
      () => {
        S.mute = !S.mute;
        save();
        set();
        move(b, [{ scale: 0.7 }, { scale: 1.2 }, { scale: 1 }], 220);
        fx('tick');
      },
      { className: 'snd' },
    ),
    set = () => {
      b.replaceChildren(icon(S.mute ? 'silent' : 'loud'));
      b.setAttribute('aria-label', S.mute ? tr('Turn sounds on') : tr('Turn sounds off'));
    };
  set();
  return b;
};
// Flies out of `from` in every direction, or out of the upper middle of the window.
export function confetti(n = 90, from: Element | null = null) {
  if (calm) return;
  const c = h('canvas', { className: 'conf', width: innerWidth, height: innerHeight }),
    x = c.getContext('2d')!,
    C = ['#ffb950', '#e5566a', '#6fcf97', '#8fd6de', '#eaf0e8'],
    at = from?.getBoundingClientRect(),
    ps = Array.from({ length: n }, () => ({
      x: at ? at.left + at.width * Math.random() : innerWidth / 2 + (Math.random() - 0.5) * 240,
      y: at ? at.top + at.height * (0.3 + 0.4 * Math.random()) : innerHeight * 0.35,
      a: (Math.random() - 0.5) * (at ? 17 : 13),
      b: (at ? -2 : -4) - Math.random() * 10,
      r: Math.random() * 6,
      s: 4 + Math.random() * 6,
      c: C[rnd(5)],
    }));
  document.body.append(c);
  let k = 0;
  (function f() {
    x.clearRect(0, 0, c.width, c.height);
    for (const p of ps) {
      p.x += p.a;
      p.y += p.b;
      p.b += 0.32;
      p.a *= 0.985;
      p.r += 0.15;
      x.save();
      x.translate(p.x, p.y);
      x.rotate(p.r);
      x.fillStyle = p.c;
      x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      x.restore();
    }
    if (++k < 150) requestAnimationFrame(f);
    else c.remove();
  })();
}
export function count(e: HTMLElement, a: number, b: number, ms = 600) {
  if (calm || a === b) {
    e.textContent = b as unknown as string;
    return;
  }
  const t0 = performance.now(),
    id = (e.dataset.t = String(t0));
  (function f() {
    if (e.dataset.t !== id) return;
    const k = Math.min(1, (performance.now() - t0) / ms);
    e.textContent = Math.round(a + (b - a) * (1 - (1 - k) ** 3)) as unknown as string;
    if (k < 1) requestAnimationFrame(f);
  })();
}
