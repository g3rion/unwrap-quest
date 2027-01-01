import type { Tune } from '../../shared/types.ts';
import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, shuffle } from '../../shared/dom.ts';
import { P, draw } from '../state.ts';
import { read, was, start } from '../match.ts';
import { cleanup } from '../loop.ts';
import { un } from '../../shared/bytes.ts';

// A song that has been unpacked
type Heard = Tune & { buf?: AudioBuffer };
export default function tunes(u: Ui) {
  const t = draw('tunes', 1, P.tunes)[0],
    LEN = u.by([2, 3, 5, 8, 12, 16], [1, 2, 4, 7, 11, 16], [0.5, 1, 2, 3, 5, 8]),
    STEP = u.by([100, 95, 85, 75, 60, 40], [100, 90, 80, 65, 50, 30], [100, 80, 60, 45, 30, 15]);
  let r = 0,
    cost = 0,
    ctx: AudioContext,
    nodes: (AudioBufferSourceNode | OscillatorNode)[] = [];
  const stop = () => {
    nodes.forEach((x) => {
      try {
        x.stop();
      } catch (e) {}
    });
    nodes = [];
  };
  cleanup.push(() => {
    stop();
    ctx && ctx.close();
  });
  const playIt = async () => {
    eq.style.setProperty('--n', Math.max(2, Math.round(LEN[r] / 0.45)));
    eq.classList.remove('go');
    void eq.offsetWidth;
    eq.classList.add('go');
    ctx = ctx || new (window.AudioContext || webkitAudioContext)();
    try {
      await ctx.resume();
    } catch (e) {
      return; // the game was left in the meantime
    }
    stop();
    const t0 = ctx.currentTime + 0.08,
      end = t0 + LEN[r];
    if (t.wav) {
      if (!(t as Heard).buf) {
        (t as Heard).buf = await ctx.decodeAudioData(un(t.wav).buffer);
      }
      const s = ctx.createBufferSource();
      s.buffer = (t as Heard).buf!;
      s.connect(ctx.destination);
      s.start(ctx.currentTime + 0.05, 0, LEN[r]);
      nodes.push(s);
      return;
    }
    let at = t0;
    for (const [f, b] of t.notes!) {
      const d = (b * 60) / t.bpm!;
      if (at >= end) break;
      const e = Math.min(at + d * 0.95, end);
      for (const [m, v, ty] of [
        [1, 0.07, 'square'],
        [0.5, 0.09, 'triangle'],
      ] as [number, number, OscillatorType][]) {
        const o = ctx.createOscillator(),
          g = ctx.createGain();
        o.type = ty;
        o.frequency.value = f * m;
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(v, at + 0.015);
        g.gain.exponentialRampToValueAtTime(v * 0.25, Math.max(at + 0.03, e - 0.02));
        g.gain.linearRampToValueAtTime(0, e);
        o.connect(g).connect(ctx.destination);
        o.start(at);
        o.stop(e + 0.02);
        nodes.push(o);
      }
      at += d;
    }
  };
  const b = btn('', playIt, { className: 'main' }),
    upd = () => {
      b.textContent = tr`▶ Play ${LEN[r]} ${LEN[r] === 1 ? 'second' : 'seconds'}`;
    };
  upd();
  const eq = h('div', { className: 'eq' }, ...LEN.map(() => h('i')));
  const meter = () => [...eq.children].forEach((e, i) => (e.className = i <= r ? 'on' : ''));
  meter();
  u.set(100);
  const miss = (m: string) => {
    if (++r > 5) return u.end(0, tr`It was ${t.n[0]}.`);
    upd();
    meter();
    u.set(STEP[r] - cost);
    u.say(m, 'bad');
  };
  u.body.append(
    h('p', {
      className: 'mut',
      textContent: tr('Turn your sound on. Every wrong guess or skip makes the clip longer and worth less.'),
    }),
    eq,
    h(
      'div',
      { className: 'row', style: 'margin-bottom:14px' },
      b,
      btn(tr('Skip'), () => miss(tr('Here’s a bit more.'))),
      u.hint(
        10,
        () => t.hint || start(t.n[0], u.tried()),
        () => {
          cost = 10;
          u.set(STEP[r] - 10);
        },
      ),
    ),
    u.ask(
      tr('Song title'),
      (g) => {
        const x = read(
          g,
          t.n,
          P.tunes.map((x) => x.n),
        );
        x.ok
          ? u.end(STEP[r] - cost, tr`It was ${t.n[0]}.`)
          : x.name
            ? miss(tr`${was(g, x)}Not that one.`)
            : u.say(tr`“${g}” isn’t one of the songs. Pick one from the list. That was free.`, 'bad');
      },
      shuffle(P.tunes.map((x) => x.n[0])),
    ),
  );
}
