// A tiny key-value store in IndexedDB: the creator's draft, and gifts that were opened, so a reload loses nothing.
// Everything stays in this browser. If storage is off, reads give undefined and writes return false.
const db = new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open('keyhunt', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
db.catch(() => {});
const run = async <T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>) => {
  const t = (await db).transaction('kv', mode),
    r = f(t.objectStore('kv'));
  return new Promise<T>((ok, no) => {
    t.oncomplete = () => ok(r.result);
    t.onerror = t.onabort = () => no(t.error);
  });
};
export const get = (k: string): Promise<any> => run('readonly', (s) => s.get(k)).catch(() => undefined);
export const put = (k: string, v: unknown) =>
  run('readwrite', (s) => s.put(v, k)).then(
    () => true,
    () => false,
  );
export const del = (k: string) => run('readwrite', (s) => s.delete(k)).catch(() => {});
export const keys = (): Promise<string[]> =>
  run('readonly', (s) => s.getAllKeys() as IDBRequest<string[]>).catch(() => []);
