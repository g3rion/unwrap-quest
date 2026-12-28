// A small web server with the site, and people who each have a browser of their own. The online store runs right here.
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { browser } from './open.mjs';
import { skip } from './skip.js';
import store from '../store/worker.js';
export const tmp = process.env.OUT || '/tmp/unwrap-quest-test',
  errors = [],
  step = (t) => console.log('ok:', t);
mkdirSync(tmp, { recursive: true });
export const server = createServer((q, r) => {
  const f = 'docs/' + (new URL(q.url, 'http://x').pathname.slice(1) || 'index.html');
  r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html');
  try {
    r.end(readFileSync(f));
  } catch (e) {
    r.writeHead(404).end();
  }
}).listen(0);
export const url = `http://localhost:${server.address().port}/`,
  STORE = /STORE = '([^']+)'/.exec(readFileSync('src/shared/online.js', 'utf8'))[1],
  shelf = new Map(),
  env = {
    SITES: new URL(url).origin,
    GIFTS: {
      get: async (k) => shelf.get(k) ?? null,
      getWithMetadata: async (k) => ({ value: shelf.get(k) ?? null }),
      put: async (k, v) => void shelf.set(k, typeof v === 'string' ? v : new TextDecoder().decode(v)),
      delete: async (k) => void shelf.delete(k),
      list: async () => ({ keys: [], list_complete: true }),
    },
  };
export async function person(size = {}) {
  const c = await browser.newContext({ viewport: { width: 900, height: 900 }, ...size, acceptDownloads: true });
  await skip(c);
  await c.route(STORE + '/**', async (route) => {
    const q = route.request(),
      body = q.postDataBuffer(),
      r = await store.fetch(
        new Request(q.url(), {
          method: q.method(),
          body,
          headers: { ...(await q.allHeaders()), ...(body && { 'content-length': String(body.length) }) },
        }),
        env,
      );
    await route.fulfill({ status: r.status, headers: Object.fromEntries(r.headers), body: await r.text() });
  });
  const p = await c.newPage();
  p.setDefaultTimeout(12000);
  p.on('pageerror', (e) => errors.push(e.message));
  // A second of a tone in place of a microphone, because the test computers have none
  await p.addInitScript(() => {
    if (navigator.mediaDevices)
      navigator.mediaDevices.getUserMedia = async () => {
        const c = new AudioContext(),
          o = c.createOscillator(),
          out = c.createMediaStreamDestination();
        o.connect(out);
        o.start();
        return out.stream;
      };
  });
  return p;
}
