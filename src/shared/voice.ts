import { tr } from './i18n.ts';
import { h, btn } from './dom.ts';
import { un } from './bytes.ts';
// A voice message: a button and a line that fills. Only one plays at a time.
let now: (() => void) | null;
export const quiet = () => now?.();
export const mins = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export function voice(data: string, secs: number) {
  let ctx: AudioContext | null, tick: ReturnType<typeof setInterval>;
  const bar = h('div', { className: 'bar' }, h('div')),
    clock = h('small', { textContent: mins(secs) }),
    go = btn('▶', () => (ctx ? stop() : play()), { className: 'main', ariaLabel: tr('Play the message') }),
    fill = (p: number) => ((bar.firstChild as HTMLElement).style.transform = `scaleX(${p})`);
  const stop = () => {
    clearInterval(tick);
    ctx?.close();
    ctx = null;
    if (now === stop) now = null;
    go.textContent = '▶';
    go.ariaLabel = tr('Play the message');
    clock.textContent = mins(secs);
    fill(0);
  };
  const play = async () => {
    quiet();
    now = stop;
    const c = (ctx = new (window.AudioContext || webkitAudioContext)());
    go.textContent = '■';
    go.ariaLabel = tr('Stop');
    try {
      await c.resume();
      const buffer = await c.decodeAudioData(un(data).buffer);
      if (ctx !== c) return;
      const s = Object.assign(c.createBufferSource(), { buffer, onended: () => ctx === c && stop() }),
        t0 = c.currentTime;
      s.connect(c.destination);
      s.start();
      tick = setInterval(() => {
        // Somebody left the page with the message.
        if (!go.isConnected) return stop();
        const t = c.currentTime - t0;
        clock.textContent = mins(Math.max(0, buffer.duration - t));
        fill(Math.min(1, t / buffer.duration));
      }, 100);
    } catch (e) {
      if (ctx === c) stop();
    }
  };
  fill(0);
  return h('div', { className: 'voice' }, go, bar, clock);
}
