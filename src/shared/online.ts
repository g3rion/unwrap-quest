import type { Guard, Lang } from './types.ts';
import { tr, getLang } from './i18n.ts';
import { enc, toUrl } from './bytes.ts';
import { sealText, openText } from './seal.ts';
import { markOf } from './guard.ts';
// The store for gifts that are too big for a link (see store/worker.ts). Without an address, big gifts go as files only.
export const STORE = 'https://unwrap-quest-gifts.g3rion.workers.dev';
// Where the app lives. Chats need the whole address for the picture they show next to a link.
export const SITE = 'https://g3rion.github.io/unwrap-quest/';
export const FULL = 25 * 1024 * 1024;
// The store keeps nothing longer than 500 days (LIMIT in store/worker.ts), and a gift needs the last 90 of them to be
// opened in. One that opens later than that would be deleted too early, some even before their day.
export const AHEAD = 410 * 86400000;
// The address of a gift is the hash of the giver's secret, so having the link isn't enough to change the gift.
const idOf = async (pen: string) =>
  toUrl(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(pen)))).slice(0, 22);

// Sends a sealed gift. `on` gets how much has gone, from 0 to 1. Gives its id and the day it will be deleted.
// `guard` is the question that the store asks before it gives the gift to anybody: { q, pin, word, key }.
export async function sendUp(
  text: string,
  pen: string,
  opens: number,
  on: (part: number) => void,
  guard?: Guard | null,
) {
  const id = await idOf(pen);
  if (new Blob([text]).size > FULL) throw Error(tr('This gift is over 25 MB, so it doesn’t fit in the online store.'));
  if (opens > Date.now() + AHEAD)
    throw Error(
      tr`The online store can’t keep a gift that long. Choose an opening date before ${new Date(Date.now() + AHEAD).toLocaleDateString(getLang(), { dateStyle: 'long' })}.`,
    );
  const ask: Record<string, string> | null | undefined = guard && {
    'x-mark': await markOf(guard.key, guard.word),
    'x-ask': await sealText(guard.key, JSON.stringify({ q: guard.q, pin: guard.pin, lang: guard.lang })),
  };
  // Not fetch, because only this one tells how far it is.
  const x = new XMLHttpRequest();
  await new Promise<unknown>((ok, no) => {
    x.open('PUT', `${STORE}/${id}`);
    x.setRequestHeader('x-pen', pen);
    if (opens) x.setRequestHeader('x-opens', Math.floor(opens / 1000) as unknown as string);
    for (const k in ask) x.setRequestHeader(k, ask![k]);
    x.upload.onprogress = (e) => e.lengthComputable && on(e.loaded / e.total);
    x.onload = ok;
    x.onerror = () => no(Error(tr('The online store doesn’t answer. Check your connection.')));
    x.send(text);
  });
  if (x.status !== 200)
    throw Object.assign(
      Error(
        x.status === 507 || x.status === 503
          ? tr('The online store is full for now. Try again tomorrow.')
          : x.status === 429
            ? tr('That was a lot of gifts at once. Wait a minute and try again.')
            : tr`The online store didn’t take the gift (${x.status}).`,
      ),
      { status: x.status },
    );
  const sent = JSON.parse(x.responseText);
  if (guard && !sent.guard) throw Error(tr('The online store can’t ask questions yet. Try again in a few minutes.'));
  return { id, until: sent.until * 1000 };
}
export async function takeBack(pen: string) {
  let r: Response | undefined;
  try {
    r = await fetch(`${STORE}/${await idOf(pen)}`, { method: 'DELETE', headers: { 'x-pen': pen } });
  } catch (e) {
    /* no connection */
  }
  if (!r?.ok) throw Error(tr('The online store doesn’t answer. Check your connection.'));
}
// The way back to the giver, for gifts that ask for it (see player/answer.ts)
export const tellOpened = (id: string) =>
  fetch(`${STORE}/${id}/open`, { method: 'POST' }).then(
    (r) => r.ok,
    () => false,
  );
export async function sendThanks(id: string, key: string, text: string) {
  let r: Response | undefined;
  try {
    r = await fetch(`${STORE}/${id}/thanks`, { method: 'PUT', body: await sealText(key, text) });
  } catch (e) {
    /* no connection */
  }
  if (r?.status === 404) throw Error(tr('This gift isn’t online any more, so nothing can be sent back.'));
  if (!r?.ok) throw Error(tr('The online store doesn’t answer. Check your connection.'));
}
export async function news(pen: string, key: string) {
  let r: Response | undefined;
  try {
    r = await fetch(`${STORE}/${await idOf(pen)}/news`, { headers: { 'x-pen': pen }, cache: 'no-store' });
  } catch (e) {
    /* no connection */
  }
  if (!r?.ok) throw Error(tr('The online store doesn’t answer. Check your connection.'));
  const { open, thanks, wrong = 0 } = await r.json();
  return { open: open * 1000, thanks: thanks && (await openText(key, thanks).catch(() => '')), wrong };
}
// Ten more tries for a gift that locked itself
export async function again(pen: string) {
  let r: Response | undefined;
  try {
    r = await fetch(`${STORE}/${await idOf(pen)}/again`, { method: 'POST', headers: { 'x-pen': pen } });
  } catch (e) {
    /* no connection */
  }
  if (!r?.ok) throw Error(tr('The online store doesn’t answer. Check your connection.'));
}
