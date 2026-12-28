import { b64, un, enc, dec, fromUrl } from './bytes.js';
// AES-GCM with the key from the link
const aes = (k, use) => crypto.subtle.importKey('raw', fromUrl(k), 'AES-GCM', false, [use]);
export const rand = (n) => crypto.getRandomValues(new Uint8Array(n));
export const seal = async (key, iv, data) =>
  new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(key, 'encrypt'), data));
export const unseal = async (key, iv, data) =>
  new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await aes(key, 'decrypt'), data));
export async function sealText(key, text) {
  const iv = rand(12);
  return JSON.stringify([b64(iv), b64(await seal(key, iv, enc.encode(text)))]);
}
export async function openText(key, box) {
  const [iv, data] = JSON.parse(box).map(un);
  return dec.decode(await unseal(key, iv, data));
}
