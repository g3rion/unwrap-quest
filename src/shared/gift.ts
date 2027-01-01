import type { Ask, Bytes, Gift, Load } from './types.ts';
import { tr } from './i18n.ts';
import { b64, un, enc, dec, toUrl, fromUrl, squeeze, unsqueeze } from './bytes.ts';
import { rand, seal, unseal, openText } from './seal.ts';
import { STORE } from './online.ts';
import { same, proofOf } from './guard.ts';
import { GAMES } from './games.ts';
// A gift travels in one of two ways, and the player only ever clicks a link:
//   #g=<data>        a small gift is the link itself, compressed.
//   #p=<data>        the same, locked with a password.
//   #f=<name>.<key>  a big one (songs, pictures, files) is gifts/<name>.keyhunt on the site, sealed with AES-GCM.
//                    The key is only in the link, so the file is safe to keep in a public repository.
//   #c=<id>.<key>    the same, but in the online store (see online.ts), which can ask a question first (see guard.ts).
// The part after # never reaches a server. Whoever has the link has the rewards, though: someone technical can skip the games.
export const newId = () => toUrl(rand(9));
export const newKey = () => toUrl(rand(32));
// A password is real protection: without it nobody can read the gift, not even from the link. Longer is safer.
const derive = async (password: string, salt: Bytes) =>
  toUrl(
    await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 },
      await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFKC').trim()), 'PBKDF2', false, [
        'deriveBits',
      ]),
      256,
    ),
  );
async function lock(bytes: Bytes, password: string) {
  const salt = rand(16),
    iv = rand(12),
    data = await seal(await derive(password, salt), iv, bytes),
    out = new Uint8Array(28 + data.length);
  out.set(salt);
  out.set(iv, 16);
  out.set(data, 28);
  return out;
}
// Asks until the password fits. `ask` gets true after a wrong one.
async function unlock(bytes: Bytes, ask: Ask) {
  for (let wrong = false; ; wrong = true) {
    const key = await derive(await ask(wrong), bytes.subarray(0, 16));
    try {
      return await unseal(key, bytes.subarray(16, 28), bytes.subarray(28));
    } catch (e) {
      /* wrong password */
    }
  }
}
const write = (gift: Gift) => squeeze(enc.encode(JSON.stringify(gift)));
async function read(bytes: Bytes): Promise<Gift> {
  const g = JSON.parse(dec.decode(await unsqueeze(bytes)));
  g.games = (g.games || []).filter((x: string) => Object.hasOwn(GAMES, x));
  if (!g.id || !g.games.length || !Array.isArray(g.topics) || !Array.isArray(g.rewards) || !g.rewards.length)
    throw Error('incomplete');
  return g;
}

export const toHash = async (gift: Gift, password?: string) => {
  const data = await write(gift);
  return password ? '#p=' + toUrl(await lock(data, password)) : '#g=' + toUrl(data);
};
// `whole` puts the key into the file, so it opens without a link. Such a file is for the player only, never for the site.
export async function toFile(gift: Gift, key: string, password?: string, whole?: boolean) {
  const iv = rand(12),
    data = await write(gift);
  return JSON.stringify({
    app: 'keyhunt',
    v: 3,
    lock: !!password,
    ...(whole && { key }),
    box: [b64(iv), b64(await seal(key, iv, password ? await lock(data, password) : data))],
  });
}
// The giver's own copy can be locked too. Without a password it is plain text.
export const lockCopy = async (st: object, password?: string) =>
  JSON.stringify(
    password
      ? { app: 'keyhunt-draft', v: 3, locked: b64(await lock(await squeeze(enc.encode(JSON.stringify(st))), password)) }
      : st,
  );
export const openCopy = async (d: { locked: string }, ask: Ask) =>
  JSON.parse(dec.decode(await unsqueeze(await unlock(un(d.locked), ask))));
// Opens a gift file from the player's own computer.
export async function openFile(text: string, ask: Ask) {
  let bytes: Bytes, f;
  try {
    f = JSON.parse(text);
  } catch (e) {
    throw Error(tr('That isn’t a gift file.'));
  }
  if (f?.app === 'keyhunt-draft')
    throw Error(tr('That’s the copy for the person who made it. Open it in the creator.'));
  if (f?.app !== 'keyhunt' || !Array.isArray(f.box)) throw Error(tr('That isn’t a gift file.'));
  if (!f.key) throw Error(tr('This file only opens with the link that belongs to it.'));
  try {
    bytes = await unseal(f.key, un(f.box[0]), un(f.box[1]));
    if (!f.lock) return await read(bytes);
  } catch (e) {
    throw Error(tr('This file is damaged. Ask for it again.'));
  }
  return read(await unlock(bytes, ask));
}
// Fetches a gift. If the store asks a question first, `ask` gets it with the number of tries left, and the answer is given back
// too, because it also opens the gift itself.
async function fetched(url: string, key: string, load: Load, ask: Ask) {
  for (let proof: string | undefined, word: string | undefined; ;) {
    try {
      return { text: await load(url, (proof && { 'x-proof': proof }) as Record<string, string> | undefined), word };
    } catch (e) {
      if (e.message === '423')
        throw Object.assign(
          Error(
            tr('This gift has locked itself after ten wrong answers. The person who sent it can let you try again.'),
          ),
          { said: true },
        );
      if (e.message !== '401') throw e;
      const { ask: box, left } = JSON.parse(e.body),
        about = await openText(key, box).then(JSON.parse, () => {
          throw Object.assign(Error(tr('This link and its gift don’t fit together. Ask for the link again.')), {
            said: true,
          });
        });
      word = same(await ask(!!proof, { ...about, left }));
      proof = await proofOf(key, word);
    }
  }
}
// A link that was copied out of a sentence brings along its full stop or bracket, and some programs write = as %3D.
export const tidy = (hash: string) => {
  const m = /#([gpfc])(?:=|%3[Dd])([\w.-]+)/.exec(hash);
  return m ? `#${m[1]}=${m[2].replace(/\.+$/, '')}` : '';
};
// Opens a link. `load` fetches a file from the site and gives its text, `ask` gets a password from the player.
export async function openHash(hash: string, load: Load, ask: Ask) {
  const small = /^#([gp])=([\w-]+)$/.exec(hash),
    big = /^#[fc]=([\w-]+)\.([\w-]+)$/.exec(hash),
    stored = hash.startsWith('#c'),
    broken = tr('This link isn’t complete. Copy the whole link and open it again.');
  if (!small && !big) throw Error(broken);
  if (small) {
    let bytes: Bytes;
    try {
      bytes = fromUrl(small[2]);
      if (small[1] === 'g') return await read(bytes);
    } catch (e) {
      throw Error(broken);
    }
    if (bytes.length < 60) throw Error(broken);
    return read(await unlock(bytes, ask));
  }
  let text: string, word: string | undefined, bytes: Bytes, f;
  try {
    ({ text, word } = await fetched(stored ? `${STORE}/${big![1]}` : `gifts/${big![1]}.keyhunt`, big![2], load, ask));
  } catch (e) {
    if (e.said) throw e;
    // 404 means that the file isn't there. Anything else is the connection.
    if (e.message !== '404') throw Error(tr('The site doesn’t answer. Check your connection and open the link again.'));
    throw Object.assign(Error(tr('This gift isn’t online yet')), { missing: big![1], stored });
  }
  try {
    f = JSON.parse(text);
    bytes = await unseal(big![2], un(f.box[0]), un(f.box[1]));
    if (!f.lock) return await read(bytes);
  } catch (e) {
    throw Error(tr('This link and its gift don’t fit together. Ask for the link again.'));
  }
  return read(
    await unlock(
      bytes,
      word === undefined
        ? ask
        : async (wrong: boolean) => {
            if (wrong) throw Error(tr('This link and its gift don’t fit together. Ask for the link again.'));
            return word;
          },
    ),
  );
}
// Links come from somebody else, so only web addresses are ever made clickable.
export const safeUrl = (s: string) => {
  try {
    const u = new URL(s);
    return /^https?:$/.test(u.protocol) ? u.href : null;
  } catch (e) {
    return null;
  }
};
