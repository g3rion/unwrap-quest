import { enc, toUrl } from './bytes.ts';
// A question or a PIN in front of a gift. The online store keeps the gift to itself until somebody proves that they know the
// answer, and it counts the wrong ones. So even whoever has the whole link gets ten guesses, and not millions.
export const TRIES = 10,
  PIN = [4, 8]; // the shortest and the longest one
// How an answer is compared: without capital letters, accents and spaces. Gifts already sent depend on it, so it never changes.
export const same = (s: string) =>
  s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/[^\p{L}\p{N}]/gu, '');
const hash = async (s: string) => toUrl(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s))));
// The key from the link is in it, so the store can't try answers by itself.
export const proofOf = (key: string, word: string) => hash(`${key} ${word}`);
// What the store gets: enough to check a proof, not enough to make one
export const markOf = async (key: string, word: string) => (await hash(await proofOf(key, word))).slice(0, 22);
