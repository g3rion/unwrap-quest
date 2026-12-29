// A code that shows itself sign by sign. `share` says how much of the points is there, from 0 to 1. The dashes are always
// there, the order is the same every time for the same reward, and the last sign waits for the end.
export const slow = (text: string) => !/\n/.test(text.trim()) && [...text.trim()].length <= 60;
export function peek(text: string, id: string, share: number) {
  const all = [...text.trim()],
    signs = all.map((_, i) => i).filter((i) => /[\p{L}\p{N}]/u.test(all[i])),
    last = signs.pop();
  let seed = 7;
  for (const c of id) seed = (seed * 31 + c.codePointAt(0)!) % 2147483647;
  const order = signs
      .map((i) => [(seed = (seed * 48271) % 2147483647), i] as const)
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1]),
    open = new Set(order.slice(0, Math.floor(Math.max(0, Math.min(1, share)) * (order.length + 0.999))));
  return all.map((c, i) => ((signs.includes(i) || i === last) && !open.has(i) ? null : c));
}
