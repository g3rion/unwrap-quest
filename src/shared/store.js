// A tiny key-value store in IndexedDB: the creator's draft, and gifts that were opened, so a reload loses nothing.
// Everything stays in this browser. If storage is off, reads give undefined and writes return false.
const db = new Promise((ok, no) => {
  const r = indexedDB.open('keyhunt', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
db.catch(() => {});
const run = async (mode, f) => {
  const t = (await db).transaction('kv', mode),
    r = f(t.objectStore('kv'));
  return new Promise((ok, no) => {
    t.oncomplete = () => ok(r.result);
    t.onerror = t.onabort = () => no(t.error);
  });
};
export const get = (k) => run('readonly', (s) => s.get(k)).catch(() => undefined);
export const put = (k, v) =>
  run('readwrite', (s) => s.put(v, k)).then(
    () => true,
    () => false,
  );
export const del = (k) => run('readwrite', (s) => s.delete(k)).catch(() => {});
export const keys = () => run('readonly', (s) => s.getAllKeys()).catch(() => []);
