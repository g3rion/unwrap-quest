import { tr } from '../shared/i18n.ts';
import { Mp3Encoder } from '@breezystack/lamejs';
import { b64, un } from '../shared/bytes.ts';
import { CLIP } from './analyze.ts';
export const RATE = 32000;

export async function mono(data: ArrayBuffer) {
  const c = new AudioContext(),
    a = await c.decodeAudioData(data);
  c.close();
  const o = new OfflineAudioContext(1, Math.ceil(a.duration * RATE), RATE),
    s = o.createBufferSource();
  s.buffer = a;
  s.connect(o.destination);
  s.start();
  return (await o.startRendering()).getChannelData(0);
}

// One clip of a song, about 130 KB
export const clip = (d: Float32Array, from: number) =>
  mp3(d.subarray(Math.floor(from * RATE), Math.floor((from + CLIP) * RATE)));
// As MP3, 64 kbit/s mono. Every browser can play it.
export function mp3(x: Float32Array) {
  let pk = 0.01;
  for (const v of x) pk = Math.max(pk, Math.abs(v));
  const s = Int16Array.from(x, (v) => (v / pk) * 0.9 * 32767),
    enc = new Mp3Encoder(1, RATE, 64),
    parts = [];
  for (let i = 0; i < s.length; i += 1152) parts.push(enc.encodeBuffer(s.subarray(i, i + 1152)));
  parts.push(enc.flush());
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return b64(out);
}
export const fromOldWav = async (wav: string) => clip(await mono(un(wav).buffer), 0);

// Title and artist from an MP3's ID3v2 tag, or from a file name like "03 - Artist - Title (Official Video).mp3".
export function nameOf(name: string, buf: ArrayBuffer) {
  const b = new Uint8Array(buf),
    tag: { TIT2?: string; TPE1?: string } = {};
  if (b[0] === 73 && b[1] === 68 && b[2] === 51 && b[3] >= 3) {
    const big = (i: number) => (b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3],
      sync = (i: number) => (b[i] << 21) | (b[i + 1] << 14) | (b[i + 2] << 7) | b[i + 3];
    const end = Math.min(b.length, 10 + sync(6));
    for (let i = 10; i + 10 < end && b[i];) {
      const id = String.fromCharCode(...b.subarray(i, i + 4)),
        size = b[3] === 4 ? sync(i + 4) : big(i + 4);
      if (size <= 0 || i + 10 + size > end) break;
      if (id === 'TIT2' || id === 'TPE1')
        tag[id] = new TextDecoder(['latin1', 'utf-16', 'utf-16be', 'utf-8'][b[i + 10]] || 'latin1')
          .decode(b.subarray(i + 11, i + 10 + size))
          .replace(/\0.*$/s, '')
          .trim();
      i += 10 + size;
    }
  }
  const clean = (s: string) =>
    s
      .replace(/[([][^)\]]*(official|video|audio|lyric|remaster|visuali[sz]er|hd|hq|4k)[^)\]]*[)\]]/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  const bits = clean(
    name
      .replace(/\.[^.]+$/, '')
      .replace(/_/g, ' ')
      .replace(/^\d{1,3}[\s.-]+(?=\D)/, ''),
  ).split(/\s+[-–—]\s+/);
  return {
    title: clean(tag.TIT2 || '') || bits.slice(1).join(' - ') || bits[0],
    artist: tag.TPE1 || (bits.length > 1 ? bits[0] : ''),
  };
}

// Only Chrome and its relatives share the sound of a tab. Safari and Firefox share just the picture.
export const canRecord = () =>
  !!navigator.mediaDevices?.getDisplayMedia &&
  /Chrome\//.test(navigator.userAgent) &&
  !/Android/.test(navigator.userAgent);
// Records what a browser tab is playing. Waits for sound, then keeps 20 seconds. The picture is thrown away.
// `status` gets the seconds left, or null while it's still quiet, and how loud it is now, from 0 to 1.
export async function record(status: (left: number | null, loud: number) => void, stopped: () => boolean) {
  if (!navigator.mediaDevices?.getDisplayMedia)
    throw Error(tr('This browser can’t record. Use Chrome or Edge on a computer, or add a file.'));
  let str: MediaStream;
  try {
    str = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      systemAudio: 'include',
    } as DisplayMediaStreamOptions);
  } catch (e) {
    throw Error(
      e.name === 'NotAllowedError'
        ? tr('Nothing was shared, so nothing was recorded.')
        : tr('Recording didn’t start: ') + e.message,
    );
  }
  const stop = () => str.getTracks().forEach((t) => t.stop()),
    au = str.getAudioTracks();
  if (!au.length) {
    stop();
    throw Error(tr('That share had no sound. Pick the tab with the song and turn on “Also share tab audio”.'));
  }
  const c = new AudioContext(),
    an = c.createAnalyser(),
    buf = new Float32Array(2048);
  await c.resume();
  c.createMediaStreamSource(new MediaStream(au)).connect(an);
  const rec = new MediaRecorder(new MediaStream(au)),
    parts: Blob[] = [],
    ended = new Promise((r) => (rec.onstop = r)),
    t0 = performance.now();
  let heard = 0,
    over = false;
  rec.ondataavailable = (e) => parts.push(e.data);
  au[0].onended = () => (over = true);
  rec.start();
  try {
    while (!over && !stopped()) {
      await new Promise((r) => setTimeout(r, 60));
      an.getFloatTimeDomainData(buf);
      const now = performance.now();
      const loud = buf.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
      if (!heard && loud > 0.012) heard = now;
      const left = heard ? Math.ceil(20 - (now - heard) / 1000) : 0;
      if ((heard && left <= 0) || (!heard && now - t0 > 90000)) break;
      status(heard ? left : null, loud);
    }
  } finally {
    if (rec.state !== 'inactive') rec.stop();
    await ended;
    stop();
    c.close();
  }
  if (!heard) throw Error(tr('I didn’t hear anything.'));
  return new Blob(parts, { type: rec.mimeType });
}
