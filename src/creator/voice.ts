import type { DraftReward } from './draft.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { voice, quiet, mins } from '../shared/voice.ts';
import { mono, mp3, RATE } from './audio.ts';
// Records the giver's own voice from the microphone. Two minutes are about 1 MB.
const LONGEST = 120;
let running: (() => void) | null | undefined;
// Leaving the step lets go of the microphone.
export const letGo = () => {
  running?.();
  quiet();
};
export function speak(r: DraftReward, done: () => void) {
  const msg = h('p', { className: 'msg', role: 'status' }),
    level = h('span', { className: 'meter', ariaHidden: 'true' }, h('i')),
    box = h('div', { className: 'speak' });
  const say = (t: string, bad?: boolean) => {
    msg.textContent = t;
    msg.className = 'msg' + (bad ? ' bad' : '');
  };
  const start = async () => {
    letGo();
    say('');
    const cannot = () => say(tr('This browser can’t record your voice. Try another one.'), true);
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return cannot();
    let str: MediaStream;
    try {
      str = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      return say(
        e.name === 'NotAllowedError'
          ? tr('The browser didn’t get to use the microphone. Allow it in the address bar and try again.')
          : tr('No microphone was found.'),
        true,
      );
    }
    const c = new (window.AudioContext || webkitAudioContext)(),
      an = c.createAnalyser(),
      buf = new Uint8Array(1024),
      parts: Blob[] = [],
      t0 = performance.now(),
      time = h('b', { textContent: '0:00' });
    let kept = false,
      rec: MediaRecorder;
    try {
      rec = new MediaRecorder(str);
      rec.start();
    } catch (e) {
      str.getTracks().forEach((t) => t.stop());
      c.close();
      return cannot();
    }
    c.createMediaStreamSource(str).connect(an);
    const tick = setInterval(() => {
      const t = (performance.now() - t0) / 1000;
      an.getByteTimeDomainData(buf);
      (level.firstChild as HTMLElement).style.scale =
        Math.min(1, buf.reduce((a, v) => Math.max(a, Math.abs(v - 128)), 0) / 90) + ' 1';
      time.textContent = mins(t);
      if (t >= LONGEST || !box.isConnected) finish(box.isConnected);
    }, 80);
    const finish = (keep: boolean) => {
      if (rec.state === 'inactive') return;
      kept = keep;
      running = null;
      clearInterval(tick);
      rec.stop();
    };
    rec.ondataavailable = (e) => parts.push(e.data);
    rec.onstop = async () => {
      str.getTracks().forEach((t) => t.stop());
      c.close();
      if (!kept) return;
      box.replaceChildren(h('p', { className: 'mut', textContent: tr('One moment…') }));
      try {
        const d = await mono(await new Blob(parts, { type: rec.mimeType }).arrayBuffer());
        if (d.length < RATE) throw Error(tr('That was shorter than a second. Try once more.'));
        Object.assign(r, { voice: mp3(d), secs: Math.round(d.length / RATE) });
        done();
      } catch (e) {
        idle();
        say(e.message, true);
      }
    };
    running = () => finish(false);
    box.replaceChildren(
      h(
        'div',
        { className: 'row' },
        btn(tr('Done'), () => finish(true), { className: 'main' }),
        level,
        time,
      ),
    );
  };
  const idle = () =>
    box.replaceChildren(
      r.voice
        ? voice(r.voice, r.secs)
        : h('p', { className: 'mut', textContent: tr('Say it yourself, up to two minutes.') }),
      h('div', { className: 'row' }, btn(r.voice ? tr('Record again') : tr('Start recording'), start)),
    );
  idle();
  return h('div', {}, box, msg);
}
