export const enc = new TextEncoder(),
  dec = new TextDecoder();
export const b64 = (u) => {
  let s = '';
  u = new Uint8Array(u);
  for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
  return btoa(s);
};
export const un = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
// The same, in letters that are safe inside a link.
export const toUrl = (u) => b64(u).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const fromUrl = (s) => un(s.replace(/-/g, '+').replace(/_/g, '/'));
const through = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
// Browsers from before 2023 can't pack and unpack a gift, and without https no page can seal or open one.
export const able = () => {
  try {
    return !!(new CompressionStream('deflate-raw') && new DecompressionStream('deflate-raw'));
  } catch (e) {
    return false;
  }
};
export const squeeze = (u) => through(u, new CompressionStream('deflate-raw'));
// A few bytes can unpack into gigabytes and freeze the browser, so a file like that is refused on the way.
const MOST = 300 * 1024 * 1024;
export async function unsqueeze(u, most = MOST) {
  const from = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),
    parts = [];
  for (let size = 0; ;) {
    const { done, value } = await from.read();
    if (done) break;
    size += value.length;
    if (size > most) {
      from.cancel().catch(() => {});
      throw Error('too big');
    }
    parts.push(value);
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}
