// The store for gifts that are too big for a link. It runs on Cloudflare Workers, all on the free plan.
// It only ever gets sealed gifts. The key is in the link after the #, which browsers never send, so nobody here can look inside.
//   PUT /<id>     keeps a gift. x-pen is the giver's secret and the id is its hash, so only the giver can change a gift.
//   GET /<id>     gives it back to anybody with the link.
//   DELETE /<id>  takes it back, with the same secret.
// If the giver wants to know, the player's page sends two things back, and the player is told so:
//   POST /<id>/open    the gift was opened. Only the first time counts.
//   PUT /<id>/thanks   a short answer, sealed like the gift.
//   GET /<id>/news     both, for the giver with the secret.
// A gift can have a question in front of it (see src/shared/guard.ts). It comes sealed too, with a mark of the right answer:
//   GET /<id>          gives only the question, until x-proof fits the mark. After ten wrong ones the gift stays shut.
//   POST /<id>/again   the giver allows ten more.
// Every gift is a Durable Object of its own, which deletes itself on its last day. One more, the Shelf, knows how much room
// is left. The free plan holds 5 GB of them: over 400 gifts of 3 MB every month, when each stays for 3 or 4 months.
// What it uses of Cloudflare: only the few calls that are needed here.
type Kept = {
  get<T = any>(key: string): Promise<T | undefined>;
  get<T = any>(keys: string[]): Promise<Map<string, T>>;
  put(key: string, value: unknown): Promise<void>;
  put(all: Record<string, unknown>): Promise<void>;
  delete(key: string | string[]): Promise<unknown>;
  deleteAll(): Promise<void>;
  list<T = any>(): Promise<Map<string, T>>;
  setAlarm(at: number): Promise<void>;
  deleteAlarm(): Promise<void>;
};
type State = { storage: Kept; blockConcurrencyWhile<T>(f: () => Promise<T>): Promise<T> };
type Space = {
  idFromName(name: string): object;
  get(id: object): { fetch(request: Request | string, init?: RequestInit): Promise<Response> };
};
type Old = {
  get(key: string): Promise<string | null>;
  getWithMetadata(
    key: string,
    type: 'arrayBuffer',
  ): Promise<{ value: ArrayBuffer | null; metadata: { until?: number } | null }>;
  delete(key: string): Promise<void>;
};
type Env = {
  GIFT: Space;
  SHELF: Space;
  SITES: string;
  GIFTS?: Old;
  PACE?: { limit(who: { key: string }): Promise<{ success: boolean }> };
};
type About = { id: string; size: number; until: number; parts: number };
type Guard = { mark: string; ask: string; wrong: number };
const DAY = 86400,
  MB = 1024 * 1024,
  // `day` is for everybody together and `one` for one connection, so that nobody can fill the store alone.
  LIMIT = {
    gift: 25 * MB,
    one: 300 * MB,
    day: 1000 * MB,
    all: 4500 * MB,
    keep: 90,
    longest: 500,
    answer: 12000,
    question: 3000,
    tries: 10,
  };
const now = () => Math.floor(Date.now() / 1000),
  say = (status: number, text: string) => new Response(text, { status });
const url64 = (b: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(b)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
const hash = async (text: string) =>
  url64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))).slice(0, 22);
export const idOf = hash;

// A short text sealed in the browser
const SEALED = /^\["[\w+/=]+","[\w+/=]+"\]$/;
const only = (space: Space) => space.get(space.idFromName('all'));
// Keeps a list of gifts: how big, since when, until when and from which connection.
export class Shelf {
  declare kept: Kept;
  constructor(state: State) {
    this.kept = state.storage;
  }
  // A connection is only a scrambled word that changes every day. Its address is not written down.
  async from(address: string) {
    const today = Math.floor(now() / DAY);
    let salt = await this.kept.get('salt');
    if (salt?.today !== today) {
      salt = { today, word: crypto.randomUUID() };
      await this.kept.put('salt', salt);
    }
    return hash(salt.word + address);
  }
  async fetch(request: Request) {
    const { id, size, until, address } = await request.json();
    if (!size) {
      await this.kept.delete(id);
      return say(200, 'gone');
    }
    const at = now(),
      who = await this.from(address);
    let all = size,
      day = size,
      one = size;
    for (const [k, x] of await this.kept.list()) {
      if (k === 'salt' || k === id) continue;
      if (x.until < at) {
        this.kept.delete(k);
        continue;
      }
      all += x.size;
      if (x.at > at - DAY) {
        day += x.size;
        if (x.who === who) one += x.size;
      }
    }
    if (all > LIMIT.all || day > LIMIT.day || one > LIMIT.one) return say(507, 'full');
    await this.kept.put(id, { size, at, until, who });
    return say(200, 'ok');
  }
}

export class Gift {
  declare kept: Kept;
  declare env: Env;
  declare moving: State['blockConcurrencyWhile'];
  constructor(state: State, env: Env) {
    this.kept = state.storage;
    this.env = env;
    // Up to 0.11 gifts were in Workers KV. One from there moves here the first time somebody asks for it.
    this.moving = state.blockConcurrencyWhile.bind(state);
  }
  about(id: string): Promise<About | undefined> {
    return this.moving(async () => {
      const here = await this.kept.get('about');
      if (here || !this.env.GIFTS) return here;
      const { value, metadata } = await this.env.GIFTS.getWithMetadata(id, 'arrayBuffer');
      if (!value) return;
      const [open, thanks] = await Promise.all([this.env.GIFTS.get(id + '/open'), this.env.GIFTS.get(id + '/thanks')]),
        about = await this.keep(id, value, metadata?.until || now() + LIMIT.keep * DAY);
      if (open) await this.kept.put('open', +open);
      if (thanks) await this.kept.put('thanks', thanks);
      return about;
    });
  }
  // In parts, because one value can't be bigger than a few MB
  async keep(id: string, bytes: ArrayBuffer, until: number, guard?: Guard | '' | null) {
    const old = await this.kept.get('about'),
      about = { id, size: bytes.byteLength, until, parts: Math.ceil(bytes.byteLength / MB) },
      all: Record<string, unknown> = { about };
    for (let k = 0; k < about.parts; k++) all['part' + k] = new Uint8Array(bytes.slice(k * MB, (k + 1) * MB));
    if (guard) all.guard = guard;
    const over = guard ? [] : ['guard'];
    for (let k = about.parts; k < (old?.parts || 0); k++) over.push('part' + k);
    // Without waiting in between these are saved together or not at all.
    const saved: Promise<unknown>[] = [this.kept.put(all), this.kept.setAlarm(until * 1000)];
    saved.push(this.kept.delete(over));
    await Promise.all(saved);
    return about;
  }
  async gone(id: string) {
    await this.kept.deleteAlarm();
    await this.kept.deleteAll();
    await only(this.env.SHELF).fetch('https://shelf/', { method: 'POST', body: JSON.stringify({ id }) });
  }
  async alarm() {
    const about = await this.kept.get('about');
    if (about) await this.gone(about.id);
  }
  async fetch(request: Request) {
    const [, id, part] = new URL(request.url).pathname.split('/'),
      what = request.method + ' ' + (part || ''),
      about = await this.about(id);
    if (what === 'GET news')
      return Response.json({
        open: (await this.kept.get('open')) || 0,
        thanks: (await this.kept.get('thanks')) || '',
        wrong: (await this.kept.get('guard'))?.wrong || 0,
      });
    if (what === 'DELETE ') {
      await this.gone(id);
      if (this.env.GIFTS) for (const k of [id, id + '/open', id + '/thanks']) await this.env.GIFTS.delete(k);
      return say(200, 'gone');
    }
    if (what === 'PUT ') return this.take(id, request);
    if (!about) return say(404, 'missing');
    if (what === 'POST again') {
      const guard = await this.kept.get('guard');
      if (guard) await this.kept.put('guard', { ...guard, wrong: 0 });
      return say(200, 'ok');
    }
    if (what === 'GET ') {
      const no = await this.stop(request.headers.get('x-proof'));
      if (no) return no;
      const keys = Array.from({ length: about.parts }, (_, k) => 'part' + k),
        parts = await this.kept.get<BlobPart>(keys);
      return new Response(new Blob(keys.map((k) => parts.get(k)!)), {
        headers: { 'content-type': 'text/plain; charset=utf-8' },
      });
    }
    if (what === 'POST open') {
      if (!(await this.kept.get('open'))) await this.kept.put('open', now());
      return say(200, 'ok');
    }
    const text = await request.text();
    if (text.length > LIMIT.answer) return say(413, 'big');
    if (!SEALED.test(text)) return say(415, 'kind');
    await this.kept.put('thanks', text);
    return say(200, 'ok');
  }
  // Counts a wrong answer before anything else can happen, so that many guesses sent at once count too.
  async stop(proof: string | null) {
    const mark = proof && (await hash(proof)),
      guard = await this.kept.get('guard');
    if (!guard) return;
    let { wrong } = guard;
    if (wrong < LIMIT.tries && mark === guard.mark) return;
    if (wrong < LIMIT.tries && mark) await this.kept.put('guard', { ...guard, wrong: ++wrong });
    return Response.json({ ask: guard.ask, left: LIMIT.tries - wrong }, { status: wrong < LIMIT.tries ? 401 : 423 });
  }
  async take(id: string, request: Request) {
    const gift = await request.arrayBuffer(),
      size = gift.byteLength;
    if (size > LIMIT.gift) return say(413, 'big');
    // Only sealed gifts, not just any file. A gift with its key inside must never get here.
    const start = new TextDecoder().decode(gift.slice(0, 60));
    if (!/^\{"app":"keyhunt","v":\d+,"lock":(true|false),"box":\["/.test(start)) return say(415, 'kind');
    const mark = request.headers.get('x-mark'),
      ask = request.headers.get('x-ask') || '',
      guard = mark && { mark, ask, wrong: 0 };
    if (guard && (!/^[\w-]{22}$/.test(mark!) || !SEALED.test(ask) || ask.length > LIMIT.question))
      return say(415, 'kind');
    const opens = Math.max(now(), +request.headers.get('x-opens')! || 0),
      until = Math.min(now() + LIMIT.longest * DAY, opens + LIMIT.keep * DAY),
      room = await only(this.env.SHELF).fetch('https://shelf/', {
        method: 'POST',
        body: JSON.stringify({ id, size, until, address: request.headers.get('cf-connecting-ip') || 'none' }),
      });
    if (!room.ok) return say(507, 'full');
    await this.keep(id, gift, until, guard);
    return Response.json({ until, guard: !!guard });
  }
}

const slow = async (request: Request, env: Env) =>
  env.PACE && !(await env.PACE.limit({ key: request.headers.get('cf-connecting-ip') || 'none' })).success;
const WAYS: Record<string, string[]> = {
  '': ['GET', 'PUT', 'DELETE'],
  open: ['POST'],
  thanks: ['PUT'],
  news: ['GET'],
  again: ['POST'],
};
// Stands at the door: who may do what, and how often. The gift itself does the rest.
async function handle(request: Request, env: Env, site: boolean) {
  const [, id, part = ''] = /^\/([\w-]{22})(?:\/(open|thanks|news|again))?$/.exec(new URL(request.url).pathname) || [],
    { method } = request;
  if (!id) return say(404, 'missing');
  if (!WAYS[part].includes(method)) return say(405, 'method');
  const reading = !part && method === 'GET';
  if (!reading && !site) return say(403, 'site');
  // Everything the giver does needs the secret.
  if (part === 'news' || part === 'again' || (!part && !reading)) {
    const pen = request.headers.get('x-pen') || '';
    if (pen.length < 40 || (await idOf(pen)) !== id) return say(403, 'pen');
  }
  if (!reading && part !== 'news' && (await slow(request, env))) return say(429, 'slow');
  if (method === 'PUT') {
    const size = +request.headers.get('content-length')!;
    if (!size) return say(411, 'length');
    if (size > LIMIT.gift || (part && size > LIMIT.answer)) return say(413, 'big');
  }
  return env.GIFT.get(env.GIFT.idFromName(id)).fetch(request);
}

export default {
  async fetch(request: Request, env: Env) {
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
    r.headers.set('access-control-allow-headers', 'x-pen, x-opens, x-mark, x-ask, x-proof');
    r.headers.set('access-control-max-age', '86400');
    r.headers.set('cache-control', 'no-store');
    r.headers.set('x-content-type-options', 'nosniff');
    return r;
  },
};
