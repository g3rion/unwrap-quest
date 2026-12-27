// The store for gifts that are too big for a link. It runs on Cloudflare Workers and keeps them in Workers KV.
// It only ever gets sealed gifts. The key is in the link after the #, which browsers never send, so nobody here can look inside.
//   PUT /<id>     keeps a gift. x-pen is the giver's secret and the id is its hash, so only the giver can change a gift.
//   GET /<id>     gives it back to anybody with the link.
//   DELETE /<id>  takes it back, with the same secret.
// If the giver wants to know, the player's page sends two things back, and the player is told so:
//   POST /<id>/open    the gift was opened. Only the first time counts.
//   PUT /<id>/thanks   a short answer, sealed like the gift.
//   GET /<id>/news     both, for the giver with the secret.
const DAY = 86400,
  MB = 1024 * 1024,
  // KV takes values up to 25 MiB. The free plan holds 1 GB, and a day may only use a part of it.
  LIMIT = { gift: 25 * MB, day: 250 * MB, all: 900 * MB, keep: 90, longest: 500, answer: 12000 };
const url64 = (b) =>
  btoa(String.fromCharCode(...new Uint8Array(b)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
export const idOf = async (pen) =>
  url64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pen))).slice(0, 22);

// What is in the store, from the notes that lie next to each gift.
async function stock(env, but) {
  const today = Math.floor(Date.now() / 1000) - DAY;
  let all = 0,
    day = 0,
    cursor;
  do {
    const page = await env.GIFTS.list({ cursor });
    for (const k of page.keys)
      if (k.name !== but) {
        all += k.metadata?.size || 0;
        if (k.metadata?.at > today) day += k.metadata.size;
      }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return { all, day };
}

const slow = async (request, env) =>
  env.PACE && !(await env.PACE.limit({ key: request.headers.get('cf-connecting-ip') || 'none' })).success;
// The way back to the giver
async function answer(request, env, site, id, part, say) {
  const way = { open: 'POST', thanks: 'PUT', news: 'GET' }[part];
  if (request.method !== way) return say(405, 'method');
  if (!site) return say(403, 'site');
  if (part === 'news') {
    if ((await idOf(request.headers.get('x-pen') || '')) !== id) return say(403, 'pen');
    const [open, thanks] = await Promise.all([env.GIFTS.get(id + '/open'), env.GIFTS.get(id + '/thanks')]);
    return Response.json({ open: +open || 0, thanks: thanks || '' });
  }
  if (await slow(request, env)) return say(429, 'slow');
  const { value, metadata } = await env.GIFTS.getWithMetadata(id, 'stream');
  if (!value) return say(404, 'missing');
  await value.cancel?.();
  const now = Math.floor(Date.now() / 1000),
    // It goes away together with the gift.
    rest = (size) => ({
      expiration: Math.max(now + 120, metadata?.until || now + LIMIT.keep * DAY),
      metadata: { size, at: now },
    });
  if (part === 'open') {
    if (!(await env.GIFTS.get(id + '/open'))) await env.GIFTS.put(id + '/open', String(now), rest(10));
    return say(200, 'ok');
  }
  const text = await request.text();
  if (text.length > LIMIT.answer) return say(413, 'big');
  if (!/^\["[\w+/=]+","[\w+/=]+"\]$/.test(text)) return say(415, 'kind');
  await env.GIFTS.put(id + '/thanks', text, rest(text.length));
  return say(200, 'ok');
}

async function handle(request, env, site) {
  const [, id, part] = /^\/([\w-]{22})(?:\/(open|thanks|news))?$/.exec(new URL(request.url).pathname) || [],
    say = (status, text) => new Response(text, { status });
  if (!id) return say(404, 'missing');
  if (part) return answer(request, env, site, id, part, say);
  if (request.method === 'GET') {
    const gift = await env.GIFTS.get(id, 'stream');
    return gift
      ? new Response(gift, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
      : say(404, 'missing');
  }
  if (request.method !== 'PUT' && request.method !== 'DELETE') return say(405, 'method');
  if (!site) return say(403, 'site');
  const pen = request.headers.get('x-pen') || '';
  if (pen.length < 40 || (await idOf(pen)) !== id) return say(403, 'pen');
  if (await slow(request, env)) return say(429, 'slow');
  if (request.method === 'DELETE') {
    for (const k of [id, id + '/open', id + '/thanks']) await env.GIFTS.delete(k);
    return say(200, 'gone');
  }
  const size = +request.headers.get('content-length');
  if (!size) return say(411, 'length');
  if (size > LIMIT.gift) return say(413, 'big');
  const { all, day } = await stock(env, id);
  if (all + size > LIMIT.all || day + size > LIMIT.day) return say(507, 'full');
  const gift = await request.arrayBuffer();
  if (gift.byteLength > LIMIT.gift) return say(413, 'big');
  // Only sealed gifts, not just any file. A gift with its key inside must never get here.
  const start = new TextDecoder().decode(gift.slice(0, 60));
  if (!/^\{"app":"keyhunt","v":\d+,"lock":(true|false),"box":\["/.test(start)) return say(415, 'kind');
  const now = Math.floor(Date.now() / 1000),
    until = Math.min(now + LIMIT.longest * DAY, Math.max(now, +request.headers.get('x-opens') || 0) + LIMIT.keep * DAY);
  await env.GIFTS.put(id, gift, { expiration: until, metadata: { size: gift.byteLength, at: now, until } });
  return Response.json({ until });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('origin') || '',
      site = env.SITES.split(' ').includes(origin);
    let r;
    if (request.method === 'OPTIONS') r = new Response(null, { status: 204 });
    else
      try {
        r = await handle(request, env, site);
      } catch (e) {
        // Most likely the free plan's limit for today.
        console.error(e.message);
        r = new Response('busy', { status: 503 });
      }
    r = new Response(r.body, r);
    if (site) r.headers.set('access-control-allow-origin', origin);
    r.headers.set('vary', 'origin');
    r.headers.set('access-control-allow-methods', 'GET, PUT, POST, DELETE');
    r.headers.set('access-control-allow-headers', 'x-pen, x-opens');
    r.headers.set('access-control-max-age', '86400');
    r.headers.set('cache-control', 'no-store');
    r.headers.set('x-content-type-options', 'nosniff');
    return r;
  },
};
