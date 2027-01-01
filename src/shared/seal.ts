import { b64, un, enc, dec, fromUrl } from './bytes.ts';
// AES-GCM with the key from the link
const aes = (k: string, use: KeyUsage) => crypto.subtle.importKey('raw', fromUrl(k), 'AES-GCM', false, [use]);
export const rand = (n: number) => crypto.getRandomValues(new Uint8Array(n));
export const seal = async (key: string, iv: BufferSource, data: BufferSource) =>
  new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(key, 'encrypt'), data));
export const unseal = async (key: string, iv: BufferSource, data: BufferSource) =>
  new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await aes(key, 'decrypt'), data));
// Twelve signs that are easy to read out, without the ones that look alike. Trying them all would take ages.
export function strongWord() {
  const signs = 'abcdefghjkmnpqrstuvwxyz23456789',
    out: string[] = [];
  while (out.length < 12) for (const x of rand(16)) if (x < 248 && out.length < 12) out.push(signs[x % 31]);
  return out.join('').replace(/(.{4})(?=.)/g, '$1-');
}
export async function sealText(key: string, text: string) {
  const iv = rand(12);
  return JSON.stringify([b64(iv), b64(await seal(key, iv, enc.encode(text)))]);
}
export async function openText(key: string, box: string) {
  const [iv, data] = (JSON.parse(box) as string[]).map(un);
  return dec.decode(await unseal(key, iv, data));
}
