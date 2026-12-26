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
export const squeeze = (u) => through(u, new CompressionStream('deflate-raw'));
export const unsqueeze = (u) => through(u, new DecompressionStream('deflate-raw'));
