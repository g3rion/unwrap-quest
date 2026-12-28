// Ctrl+Z for the whole gift. Every change leaves a copy of how things were before it. Texts, pictures and sounds are long
// strings, which the copies share, so a copy costs next to nothing.
// What belongs to the sending stays as it is: a link that went out must keep working.
const KEEP = ['id', 'key', 'pen', 'online', 'sentAt', 'sent', 'at', 'had', 'tried'];
const LONG = 100;
const plain = (v) => v && typeof v === 'object';
// `carry` takes over what the page knows about a thing besides what is in it, such as the full sound of a song.
const copy = (v, carry) => {
  if (!plain(v)) return v;
  const c = Array.isArray(v)
    ? v.map((x) => copy(x, carry))
    : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, copy(x, carry)]));
  carry(v, c);
  return c;
};
const same = (a, b) => {
  if (!plain(a) || !plain(b)) return a === b;
  const k = Object.keys(a);
  return k.length === Object.keys(b).length && k.every((x) => Object.hasOwn(b, x) && same(a[x], b[x]));
};
export function history(carry = () => {}) {
  let past = [],
    future = [],
    now,
    typing = null,
    last = 0;
  const shot = (st) => {
    const c = copy(
      Object.fromEntries(Object.entries(st).filter(([k, v]) => !KEEP.includes(k) && v !== undefined)),
      carry,
    );
    // Recommended points come and go with the games, so they are no change of their own.
    for (const r of c.rewards) if (!r.own) delete r.need;
    return c;
  };
  const put = (st, state) => {
    for (const k of Object.keys(st)) if (!KEEP.includes(k)) delete st[k];
    Object.assign(st, copy(state, carry));
  };
  const turn = (from, to) => (st) => {
    const one = from.pop();
    if (!one) return;
    to.push({ state: now, step: one.step });
    now = one.state;
    typing = null;
    put(st, now);
    return one;
  };
  return {
    // Another gift
    start(st) {
      past = [];
      future = [];
      typing = null;
      now = shot(st);
    },
    // After every change. A word typed into a `field` in one go is one change.
    note(st, step, field = null) {
      const next = shot(st),
        t = Date.now();
      if (same(next, now)) return;
      if (!field || field !== typing || t - last > 1200) past.push({ state: now, step });
      if (past.length > LONG) past.shift();
      future = [];
      now = next;
      typing = field;
      last = t;
    },
    undo: (st) => turn(past, future)(st),
    redo: (st) => turn(future, past)(st),
    can: () => [past.length > 0, future.length > 0],
  };
}
