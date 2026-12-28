import { rnd, shuffle } from '../shared/dom.js';
// Who lives where? Houses stand in a row, and in each of them there is one thing of every kind. The clues are pictures with
// a few words between them. A thing is [kind, number], and a solution is a list of orders, one for each kind: where[kind][number]
// is the house.
const orders = (n) =>
  n
    ? orders(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)]))
    : [[]];
export const HOLDS = {
  same: (a, b) => a === b,
  not: (a, b) => a !== b,
  next: (a, b) => Math.abs(a - b) === 1,
  left: (a, b) => a < b,
  in: (a, b) => a === b, // b is a house here
};
export const holds = (c, where) => HOLDS[c.how](where[c.a[0]][c.a[1]], c.how === 'in' ? c.b : where[c.b[0]][c.b[1]]);
// All solutions that fit the clues, but no more than `max` of them. Every kind is added one at a time, and a clue
// counts as soon as both of its kinds are there.
export function solutions(kinds, houses, clues, max = 2) {
  const all = orders(houses),
    found = [];
  const add = (where) => {
    const k = where.length;
    if (k === kinds) return void found.push(where);
    for (const o of all) {
      const now = [...where, o];
      if (clues.every((c) => Math.max(c.a[0], c.how === 'in' ? 0 : c.b[0]) !== k || holds(c, now))) add(now);
      if (found.length >= max) return;
    }
  };
  add([]);
  return found;
}
export function riddle(kinds, houses) {
  const all = orders(houses),
    where = Array.from({ length: kinds }, () => all[rnd(all.length)]),
    things = Array.from({ length: kinds * houses }, (_, i) => [(i / houses) | 0, i % houses]),
    clues = [];
  for (const a of things) {
    clues.push({ how: 'in', a, b: where[a[0]][a[1]] });
    for (const b of things) {
      if (a === b) continue;
      for (const how of ['same', 'not', 'next', 'left'])
        if (
          (how === 'left' || a[0] < b[0] || (a[0] === b[0] && a[1] < b[1])) &&
          !(a[0] === b[0] && /same|not/.test(how))
        )
          if (holds({ how, a, b }, where)) clues.push({ how, a, b });
    }
  }
  // Those that say it straight are fewer than the ones to think about.
  const weight = { in: 0.4, same: 1.4, next: 1.2, left: 0.8, not: 0.45 },
    order = clues.map((c) => [Math.random() ** (1 / weight[c.how]), c]).sort((x, y) => y[0] - x[0]),
    take = [];
  for (const [, c] of order) {
    if (take.filter((x) => x.how === 'in').length >= 1 && c.how === 'in') continue;
    take.push(c);
    if (take.length > 3 && solutions(kinds, houses, take).length === 1) break;
  }
  // What the others already say goes away.
  for (const c of shuffle(take)) {
    const less = take.filter((x) => x !== c);
    if (solutions(kinds, houses, less).length === 1) take.splice(take.indexOf(c), 1);
  }
  return { where, clues: shuffle(take) };
}
