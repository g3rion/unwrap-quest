import { S } from './state.ts';
// Short sounds made on the spot, for the games that live from them. Everything is a few waves or a bit of noise.
let ctx: AudioContext, hiss: AudioBuffer;
const wake = () => {
  ctx = ctx || new AudioContext();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
};
type Tone = { to?: number; type?: OscillatorType; loud?: number; soft?: number };
const tone = (
  at: number,
  len: number,
  from: number,
  { to = from, type = 'sine', loud = 0.12, soft = 0.005 }: Tone = {},
) => {
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, at);
  o.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(loud, at + soft);
  g.gain.exponentialRampToValueAtTime(0.0008, at + len);
  o.connect(g).connect(ctx.destination);
  o.start(at);
  o.stop(at + len + 0.02);
};
const noise = (at: number, len: number, pitch: number, loud = 0.1, type: BiquadFilterType = 'bandpass') => {
  if (!hiss) {
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter(),
    g = ctx.createGain();
  s.buffer = hiss;
  f.type = type;
  f.frequency.value = pitch;
  g.gain.setValueAtTime(loud, at);
  g.gain.exponentialRampToValueAtTime(0.0008, at + len);
  s.connect(f).connect(g).connect(ctx.destination);
  s.start(at, 0, len);
};
const bell = (t: number, f: number, loud = 0.09, len = 1.1) =>
  [1, 2.76, 5.4].forEach((k, i) => tone(t, len / (i + 1), f * k, { loud: loud / (i + 1) ** 1.6 }));
const SOUNDS: Record<string, (t: number) => unknown> = {
  // For the rhythm
  kick: (t) => tone(t, 0.2, 130, { to: 45, loud: 0.3 }),
  hat: (t) => noise(t, 0.05, 8000, 0.05, 'highpass'),
  snare: (t) => (noise(t, 0.14, 1900, 0.14), tone(t, 0.1, 190, { to: 130, loud: 0.09 })),
  // For the pairs by ear. Each one is unlike the others also for untrained ears.
  bell: (t) => bell(t, 880),
  drum: (t) => [0, 0.16, 0.32].forEach((d) => tone(t + d, 0.2, 170, { to: 70, loud: 0.32 })),
  up: (t) => tone(t, 0.6, 350, { to: 1500, loud: 0.1 }),
  down: (t) => tone(t, 0.7, 1300, { to: 260, loud: 0.1 }),
  cuckoo: (t) => (tone(t, 0.26, 784, { loud: 0.13, soft: 0.03 }), tone(t + 0.3, 0.4, 622, { loud: 0.13, soft: 0.03 })),
  cricket: (t) => [0, 0.09, 0.18, 0.42, 0.51, 0.6].forEach((d) => tone(t + d, 0.06, 4200, { loud: 0.05 })),
  wave: (t) => (noise(t, 1, 500, 0.25, 'lowpass'), noise(t + 0.25, 0.8, 900, 0.12)),
  horn: (t) =>
    [0, 0.24].forEach(
      (d) => (
        tone(t + d, 0.2, 220, { type: 'sawtooth', loud: 0.05, soft: 0.02 }),
        tone(t + d, 0.2, 277, { type: 'sawtooth', loud: 0.05, soft: 0.02 })
      ),
    ),
  drops: (t) =>
    [900, 1250, 1050, 1500].forEach((f, i) => tone(t + i * 0.15, 0.09, f * 0.7, { to: f * 1.5, loud: 0.14 })),
  clock: (t) => [0, 0.3, 0.6].forEach((d, i) => noise(t + d, 0.04, i % 2 ? 1700 : 2600, 0.5)),
  harp: (t) => [392, 494, 587, 784, 988].forEach((f, i) => tone(t + i * 0.09, 0.6, f, { type: 'triangle', loud: 0.1 })),
};
export const play = (name: string) => {
  if (S.mute) return;
  try {
    wake();
    SOUNDS[name](ctx.currentTime + 0.01);
  } catch (e) {
    /* no sound here */
  }
};
// One of the notes that go well together
export const note = (i: number) => {
  if (S.mute) return;
  try {
    wake();
    bell(ctx.currentTime + 0.01, [392, 440, 523, 587, 659, 784][i], 0.07, 0.5);
  } catch (e) {
    /* no sound here */
  }
};
