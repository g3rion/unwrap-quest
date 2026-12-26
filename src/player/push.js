export const N = 4;
// Pushes one line of four towards its start. Equal neighbours become one, each at most once.
export const push = (line) => {
  const a = line.filter(Boolean),
    out = [];
  for (let i = 0; i < a.length; i++) out.push(a[i] === a[i + 1] ? 2 * a[i++] : a[i]);
  return [...out, ...Array(N - out.length).fill(0)];
};
export const LINE = {
  left: (k, i) => k * N + i,
  right: (k, i) => k * N + N - 1 - i,
  up: (k, i) => i * N + k,
  down: (k, i) => (N - 1 - i) * N + k,
};
export const shift = (g, way) => {
  const n = [...g];
  for (let k = 0; k < N; k++)
    push([0, 1, 2, 3].map((i) => g[LINE[way](k, i)])).forEach((v, i) => (n[LINE[way](k, i)] = v));
  return n;
};
