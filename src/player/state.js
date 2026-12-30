import places from '../../data/places.json';
import { questionsOf } from '../shared/content.js';
import { restOf } from '../shared/games.js';
import { norm } from '../shared/text.js';
import { shuffle, rnd } from '../shared/dom.js';
import { shapes, spots, KNOWN } from './map.js';

// D is the open gift, P its questions, S the player's progress.
export let D, P, S;
let slot = null,
  // What load() brings
  words = '',
  polish = '',
  flags = [],
  dict = null;
// The dictionary and the flags are big, so the page with the games comes first and they follow. A game waits for them.
export const loaded = () => !!words && (!inPolish() || !!polish);
export async function load() {
  const jobs = [];
  if (!words) jobs.push(import('./big.js').then((m) => ({ words, flags } = m)));
  if (inPolish() && !polish) jobs.push(import('./big-pl.js').then((m) => (polish = m.words)));
  await Promise.all(jobs);
  if (P) P.flags = flags;
  dict = null;
}
const fresh = () => ({ run: Date.now() + Math.random(), found: {}, best: {}, plays: {}, used: {}, wait: {} });

export function open(gift, { preview = false } = {}) {
  D = gift;
  const q = questionsOf(gift),
    // Whoever knows the world well gets all of it, others the countries that most people have seen.
    far =
      (gift.levels?.place || gift.level) !== 'easy' && gift.topics.includes('world') && !gift.easy?.includes('world');
  P = {
    ...q,
    flags,
    places,
    spots: spots(far),
    shapes: (far ? shapes() : shapes().filter((n) => KNOWN.includes(n))).map((n) => ({ n })),
  };
  // Progress belongs to the gift's id, so a corrected file with the same id keeps the points.
  slot = preview ? null : 'keyhunt-' + gift.id;
  S = null;
  try {
    S = slot && JSON.parse(localStorage.getItem(slot));
  } catch (e) {
    /* storage is off */
  }
  const first = !S;
  S = { ...fresh(), ...S };
  if (first) save();
  dict = null;
  load().catch(() => {});
}
// Every word the games know: the dictionary, and whatever the questions of this gift are about
function dictionary() {
  const all = new Set(words.split('\n'));
  if (inPolish()) for (const w of polish.split('\n')) all.add(w);
  JSON.stringify([
    P.deep,
    P.wordle,
    P.dive,
    P.groups,
    P.ranks,
    P.quick,
    P.emoji.map((e) => e.n),
    P.clues.map((e) => e.n),
    P.pixel.map((e) => e.n),
    P.know,
    P.tunes.map((e) => e.n),
    Object.keys(places),
  ])
    .split(/[^\p{L}\p{N}]+/u)
    .forEach((w) => all.add(norm(w)));
  return all;
}
// The gift can be open in two tabs. Before writing, take in what the other tab has earned: the better score wins.
// `run` changes when someone starts over, and then the newer run counts.
const both = (a, b, f) => {
  const o = { ...a };
  for (const k in b) o[k] = k in o ? f(o[k], b[k]) : b[k];
  return o;
};
const merge = () => {
  const o = slot && JSON.parse(localStorage.getItem(slot));
  if (!o) return;
  if (o.run !== S.run) {
    S = { ...fresh(), ...o };
    return;
  }
  for (const k of ['best', 'plays', 'wait']) S[k] = both(S[k], o[k], Math.max);
  for (const k of ['found', 'seen', 'torn', 'notes', 'spent']) S[k] = { ...o[k], ...S[k] };
  // Whoever chose first has chosen.
  if (o.picked) S.picked = { ...S.picked, ...o.picked };
  S.used = both(S.used, o.used, (a, b) => (a.length < b.length ? b : a));
  // What the wheel gave: turns taken, points, free hints and the ones used up, and when the games were woken. And the hits
  // in the landscape
  for (const k of ['mark', 'spun', 'extra', 'hints', 'hinted', 'awake', 'toys']) S[k] = Math.max(S[k] || 0, o[k] || 0);
};
export function sync() {
  try {
    merge();
  } catch (e) {
    /* storage is off */
  }
}
// Whether this browser keeps the points. A private window or a full disk may not.
export let kept = true;
export const save = (over) => {
  if (!over) sync();
  try {
    if (slot) localStorage.setItem(slot, JSON.stringify(S));
    kept = true;
  } catch (e) {
    kept = false; // storage is full or off
  }
};
export const reset = () => {
  // A box that was chosen and a coupon that was used can't be taken back, not even by starting over.
  const { mute, read, guide, picked, torn, spent } = S;
  S = { ...fresh(), mute, read, guide, picked, torn, spent };
  save(true);
};
// The rewards that open for points, in their order. The others open for a task and stand beside.
export const line = () => D.rewards.filter((r) => !r.task);
// The small games in the landscape, see toys/index.js: how many hits count in all, and what one is worth
export const HITS = 5;
export const hit = () => Math.max(1, Math.round(Math.max(0, ...line().map((r) => r.need)) / 100));
export const total = () => D.games.reduce((a, g) => a + (S.best[g] || 0), (S.extra || 0) + (S.toys || 0) * hit());
export const next = () => line().find((r) => !S.found[r.id]);
// Whether anything is still closed, also a reward for a task after the last one for points
export const left = () => D.rewards.some((r) => !S.found[r.id]);
// What counts for a task, the games played last at the end
const WORTH = { games: 1, stars: 80, full: 100 };
export const doneFor = (r) => {
  const all = D.games.filter((id) => (S.best[id] || 0) >= WORTH[r.task.what]),
    when = (id) => S.wait[id] || 0;
  return all.sort((a, b) => when(a) - when(b));
};
// The quiet helping hand: after 20 tries without opening anything, the target sinks a little with every try, down to 70%.
const tries = () => Object.values(S.plays).reduce((a, b) => a + b, 0);
export const rest = () => restOf(D.games.length, D.rest);
// Seconds until a game opens again. A few games are always open: when too many rest, the ones that are ready soonest open
// early, except the one played last. Once every reward is open, nothing rests.
export function resting(id) {
  const woken = (g) => (S.wait[g] || 0) - rest() * 1000 <= (S.awake || 0),
    left = (g) => (woken(g) ? 0 : Math.max(0, Math.ceil(((S.wait[g] || 0) - Date.now()) / 1000))),
    open = Math.max(1, Math.min(3, D.games.length - 1)),
    first = [...D.games].sort((a, b) => left(a) - left(b)).slice(0, open);
  return next() && !first.includes(id) ? left(id) : 0;
}
const part = () => Math.max(0.7, 1 - 0.02 * Math.max(0, tries() - (S.mark || 0) - 20));
export const needs = (r) => {
  if (!D.mercy) return r.need;
  const step = r.need % 10 ? 1 : 10;
  return Math.ceil((r.need * part()) / step) * step;
};
export const goal = (r) => Math.min(D.games.length, D.mercy ? Math.ceil(r.task.n * part()) : r.task.n);
export const ready = (r) => !S.found[r.id] && (r.task ? doneFor(r).length >= goal(r) : total() >= needs(r));
export const opened = (rewards) => {
  rewards.forEach((r) => (S.found[r.id] = true));
  S.mark = tries();
  save();
};
// Are the questions in Polish?
export const inPolish = () => D?.ask === 'pl';
export const W = { has: (w) => (dict ||= dictionary()).has(w) };
export const known = (w) => W.has(norm(w));
// Phrases pass if one real word is in there. Words longer than the list covers get the benefit of the doubt.
export const sensible = (g) =>
  g.split(/[^\p{L}\p{N}]+/u).some((w) => norm(w).length > (inPolish() ? 10 : 12) || known(w));

// How hard one game is: as the giver chose for it, or like the whole gift.
export const levelOf = (id) => D.levels?.[id] || D.level || 'normal';
// One of three things, for the level of a game. In gifts from before 0.12 the level meant less, and somebody may be in the
// middle of one, so there most games stay as they were.
export const by = (id, easy, normal, hard) =>
  !D.levels ? normal : { easy, hard }[levelOf(id)] === undefined ? normal : { easy, hard }[levelOf(id)];
// The questions that suit the level. The easy ones leave out what only connoisseurs know, the hard ones are only that.
// When there are too few for `n` in two tries, the others follow, and draw() takes them last.
export function fitting(id, block, n, suits) {
  const all = P[block],
    level = D.levels ? levelOf(id) : 'normal';
  if (level === 'normal' && !suits) return all;
  const hard = [...all, ...(level === 'hard' ? P.deep?.[block] || [] : [])],
    good = hard.filter((e) => e.mine || (suits ? suits(e) : level === 'easy' ? !e.hard : e.hard));
  // Of the words that suit, the ones for connoisseurs come first as well.
  if (level === 'hard' && suits) good.sort((a, b) => !!b.hard - !!a.hard);
  if (good.length >= 2 * n) return good;
  return Object.assign([...good, ...hard.filter((e) => !good.includes(e))], { first: good.length });
}
// What draw() gave each game last, for the robots in test/arcade.js
export const drawn = {};

// Mostly new puzzles. `again` seen ones are mixed in so a second try is easier; pass 0 for none while new ones are left.
export function draw(id, n, pool, again) {
  const u = (S.used[id] || []).filter((i) => i < pool.length),
    last = new Set(u.slice(-n)),
    seen = [...new Set(u)];
  const old = shuffle(seen.filter((i) => !last.has(i))),
    free = shuffle(pool.map((_, i) => i).filter((i) => !seen.includes(i)));
  // What the giver wrote comes first.
  const rank = (i) => (pool[i].mine ? 2 : i < pool.first ? 1 : 0);
  free.sort((a, b) => rank(b) - rank(a));
  const mix = again ?? (n >= 8 ? 2 : n >= 4 ? 1 : old.length >= 3 && rnd(4) === 0 ? 1 : 0);
  // Some words belong to more than one topic. One of them is enough, or there would be nothing left to find for the other.
  const out = [],
    words = new Set();
  for (const [from, most] of [
    [old, Math.min(mix, n)],
    [free, n],
    [old, n],
    [shuffle([...last]), n],
  ])
    for (const i of from) {
      if (out.length >= most) break;
      const { w } = pool[i];
      if (out.includes(i) || (w && words.has(w))) continue;
      if (w) words.add(w);
      out.push(i);
    }
  S.used[id] = [...u, ...out].slice(-600);
  save();
  return (drawn[id] = shuffle(out).map((i) => pool[i]));
}
