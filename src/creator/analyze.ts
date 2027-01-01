// Suggests where a song clip could start. Pure functions on mono samples, so they can be tested without a browser.
export const CLIP = 16; // seconds in a clip

function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len,
      wr = Math.cos(a),
      wi = Math.sin(a),
      half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1,
        ci = 0;
      for (let k = i; k < i + half; k++) {
        const m = k + half,
          tr = re[m] * cr - im[m] * ci,
          ti = re[m] * ci + im[m] * cr;
        re[m] = re[k] - tr;
        im[m] = im[k] - ti;
        re[k] += tr;
        im[k] += ti;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}

// Half a second of a song
type Beat = { rms: number; chroma: Float64Array };
// Loudness and the strength of each of the 12 notes, twice a second.
export function features(d: Float32Array, sr: number) {
  const step = Math.max(1, Math.round(sr / 8000)),
    rate = sr / step,
    N = 4096,
    hop = rate / 2,
    out: Beat[] = [];
  const x = new Float32Array(Math.floor(d.length / step));
  for (let i = 0; i < x.length; i++) {
    let s = 0;
    for (let j = 0; j < step; j++) s += d[i * step + j];
    x[i] = s / step;
  }
  const win = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  const note = Array.from({ length: N / 2 }, (_, k) => {
    const f = (k * rate) / N;
    return f < 80 || f > 2000 ? -1 : ((Math.round(12 * Math.log2(f / 440)) % 12) + 12) % 12;
  });
  for (let t = 0; t + hop <= x.length; t += hop) {
    const re = new Float64Array(N),
      im = new Float64Array(N),
      c = new Float64Array(12),
      a = Math.floor(t);
    let e = 0;
    for (let i = 0; i < N && a + i < x.length; i++) {
      re[i] = x[a + i] * win[i];
      e += x[a + i] ** 2;
    }
    fft(re, im);
    for (let k = 1; k < N / 2; k++) if (note[k] >= 0) c[note[k]] += Math.hypot(re[k], im[k]);
    const mean = c.reduce((p, q) => p + q, 0) / 12,
      len = Math.hypot(...c.map((v) => v - mean)) || 1;
    out.push({ rms: Math.sqrt(e / N), chroma: c.map((v) => (v - mean) / len) });
  }
  return out;
}

const round = (s: number) => Math.round(s * 10) / 10;

// The start, skipping silence.
export function findStart(d: Float32Array, sr: number) {
  let pk = 0.01;
  for (const v of d) pk = Math.max(pk, Math.abs(v));
  const i = d.findIndex((v) => Math.abs(v) > pk * 0.03);
  return round(Math.max(0, i / sr - 0.05));
}

// The biggest entrance: where the four seconds after are louder than the four before by the widest margin. Starts two seconds early.
export function findDrop(f: Beat[]) {
  const s = [0];
  f.forEach((v, i) => s.push(s[i] + v.rms));
  let best = 0,
    at: number | null = null;
  for (let i = 8; i + 8 <= f.length; i++) {
    const k = s[i + 8] - 2 * s[i] + s[i - 8];
    if (k > best) {
      best = k;
      at = i;
    }
  }
  return at === null ? null : round(Math.max(0, at / 2 - 2));
}

// The chorus is a guess: ten seconds that come back later with the same notes, and that are loud for this song.
export function findChorus(f: Beat[]) {
  const L = 20,
    n = f.length;
  if (n < L * 3) return null;
  const loud: number[] = [];
  for (let i = 0; i + L <= n; i++) {
    let e = 0;
    for (let j = i; j < i + L; j++) e += f[j].rms;
    loud.push(e / L);
  }
  const top = Math.max(...loud) || 1,
    score = new Float64Array(loud.length),
    dot = (a: Float64Array, b: Float64Array) => {
      let s = 0;
      for (let k = 0; k < 12; k++) s += a[k] * b[k];
      return s;
    };
  for (let lag = L; lag < n - L; lag++) {
    let run = 0;
    const row = new Float64Array(n - lag);
    for (let i = 0; i < n - lag; i++) row[i] = dot(f[i].chroma, f[i + lag].chroma);
    for (let i = 0; i < L; i++) run += row[i];
    for (let i = 0; i + L <= n - lag; i++) {
      if (i) run += row[i + L - 1] - row[i - 1];
      const sim = run / L;
      score[i] = Math.max(score[i], sim);
      score[i + lag] = Math.max(score[i + lag], sim);
    }
  }
  const val = score.map((s, i) => s * (0.25 + 0.75 * (loud[i] / top) ** 2)),
    best = Math.max(...val);
  // Take the earliest place that is nearly as good, then move to the spot where the loudness rises into it.
  let i = val.findIndex((v) => v >= best * 0.96),
    rise = i,
    most = -1;
  for (let j = Math.max(2, i - 8); j <= Math.min(n - 3, i + 4); j++) {
    const k = f[j].rms + f[j + 1].rms - f[j - 1].rms - f[j - 2].rms;
    if (k > most) {
      most = k;
      rise = j;
    }
  }
  return most > 0.15 * top ? rise / 2 : i / 2;
}

export function suggest(d: Float32Array, sr: number) {
  const f = features(d, sr),
    end = Math.max(0, d.length / sr - 4),
    out: [string, number | null][] = [
      ['Start', findStart(d, sr)],
      ['Chorus', findChorus(f)],
      ['Big moment', findDrop(f)],
    ];
  return (out as [string, number][])
    .filter(([, at]) => at !== null && at <= end)
    .filter(([, at], i, a) => !a.slice(0, i).some(([, b]) => Math.abs(at - b) < 1))
    .map(([name, at]) => ({ name, at }));
}
