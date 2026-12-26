// 8-bit sound: 5.3 kHz sample-and-hold with 16 volume levels.
export const crunch = (ctx, b) => {
  const d = b.getChannelData(0),
    o = ctx.createBuffer(1, d.length, b.sampleRate),
    q = o.getChannelData(0),
    n = Math.max(1, Math.round(b.sampleRate / 5333));
  let pk = 0.01;
  for (const x of d) pk = Math.max(pk, Math.abs(x));
  for (let i = 0; i < d.length; i += n) {
    let m = 0,
      c = 0;
    for (let j = i; j < Math.min(i + n, d.length); j++) {
      m += d[j];
      c++;
    }
    q.fill((Math.round((m / c / pk) * 7.5) / 7.5) * 0.6, i, i + n);
  }
  return o;
};
