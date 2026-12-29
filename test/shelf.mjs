// Cloudflare's part of the online store (store/worker.js), so that the tests can run it right here.
import { Gift, Shelf } from '../store/worker.js';
const copy = (x) => (x === undefined ? x : structuredClone(x));
class Storage {
  data = new Map();
  async get(k) {
    if (!Array.isArray(k)) return copy(this.data.get(k));
    return new Map(k.filter((x) => this.data.has(x)).map((x) => [x, copy(this.data.get(x))]));
  }
  async put(k, v) {
    for (const [a, b] of typeof k === 'string' ? [[k, v]] : Object.entries(k)) this.data.set(a, copy(b));
  }
  async delete(k) {
    for (const x of [k].flat()) this.data.delete(x);
  }
  async list() {
    return new Map(this.data);
  }
  async deleteAll() {
    this.data.clear();
  }
  async setAlarm(at) {
    this.at = at;
  }
  async deleteAlarm() {
    delete this.at;
  }
}
// Storage of its own for each name, as Cloudflare does it. `open` gives the object, for looking inside.
const space = (Kind, env) => {
  const all = new Map(),
    open = (name) => {
      if (!all.has(name)) {
        const storage = new Storage();
        all.set(name, Object.assign(new Kind({ storage, blockConcurrencyWhile: (f) => f() }, env), { storage }));
      }
      return all.get(name);
    };
  return {
    all,
    open,
    idFromName: (name) => name,
    get: (name) => ({ fetch: (q, o) => open(name).fetch(q instanceof Request ? q : new Request(q, o)) }),
  };
};
export function shelfFor(site) {
  const env = { SITES: site };
  env.GIFT = space(Gift, env);
  env.SHELF = space(Shelf, env);
  const kept = () => [...env.GIFT.all].filter(([, g]) => g.storage.data.has('about'));
  return {
    env,
    ids: () => kept().map(([id]) => id),
    // Everything that the store knows about its gifts, as text
    texts: () =>
      kept().flatMap(([, g]) =>
        [...g.storage.data.values()].map((v) =>
          v instanceof Uint8Array ? new TextDecoder().decode(v) : JSON.stringify(v),
        ),
      ),
    // The day the first gift is deleted, in seconds
    until: () => kept()[0][1].storage.data.get('about').until,
    opened: () => kept().some(([, g]) => g.storage.data.has('open')),
    // How the store looks when somebody has already put so many bytes there
    fill: (size, more = {}) =>
      env.SHELF.open('all').storage.data.set('other', { size, at: Date.now() / 1000, until: 9e9, who: '', ...more }),
    empty: () => env.SHELF.open('all').storage.data.delete('other'),
  };
}
