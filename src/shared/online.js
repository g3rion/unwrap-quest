import { tr } from './i18n.js';
import { enc, toUrl } from './bytes.js';
// The store for gifts that are too big for a link (see store/worker.js). Without an address, big gifts go as files only.
export const STORE = 'https://unwrap-quest-gifts.g3rion.workers.dev';
export const FULL = 25 * 1024 * 1024;
// The address of a gift is the hash of the giver's secret, so having the link isn't enough to change the gift.
const idOf = async (pen) => toUrl(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(pen)))).slice(0, 22);

// Sends a sealed gift. `on` gets how much has gone, from 0 to 1. Gives its id and the day it will be deleted.
export async function sendUp(text, pen, opens, on) {
  const body = new Blob([text]),
    id = await idOf(pen);
  if (body.size > FULL) throw Error(tr('This gift is over 25 MB, so it doesn’t fit in the online store.'));
  // Not fetch, because only this one tells how far it is.
  const x = new XMLHttpRequest();
  await new Promise((ok, no) => {
    x.open('PUT', `${STORE}/${id}`);
    x.setRequestHeader('x-pen', pen);
    if (opens) x.setRequestHeader('x-opens', Math.floor(opens / 1000));
    x.upload.onprogress = (e) => e.lengthComputable && on(e.loaded / e.total);
    x.onload = ok;
    x.onerror = () => no(Error(tr('The online store doesn’t answer. Check your connection.')));
    x.send(body);
  });
  if (x.status !== 200)
    throw Error(
      x.status === 507 || x.status === 503
        ? tr('The online store is full for now. Try again tomorrow.')
        : x.status === 429
          ? tr('That was a lot of gifts at once. Wait a minute and try again.')
          : tr`The online store didn’t take the gift (${x.status}).`,
    );
  return { id, until: JSON.parse(x.responseText).until * 1000 };
}
export async function takeBack(pen) {
  let r;
  try {
    r = await fetch(`${STORE}/${await idOf(pen)}`, { method: 'DELETE', headers: { 'x-pen': pen } });
  } catch (e) {
    /* no connection */
  }
  if (!r?.ok) throw Error(tr('The online store doesn’t answer. Check your connection.'));
}
