import type { Draft, DraftReward } from './draft.ts';
// The same gift for many people. Everybody gets a link of their own, with their name and, if there is one, their own key.
import { newId, newKey } from '../shared/gift.ts';
export const MOST = 100;
export type Person = { id: string; key: string; pen: string; who: string; what: string };
export const newPerson = (who = '', what = ''): Person => ({ id: newId(), key: newKey(), pen: newKey(), who, what });
// A pasted list: one person in a line, the name first. Copied cells of a spreadsheet come with tabs.
export const fromList = (text: string) =>
  text
    .split(/\r?\n/)
    .map((l) => {
      const m = /^([^\t;,:]*)[\t;,:](.*)$/.exec(l) || [0, l, ''];
      return newPerson(m[1].trim(), m[2].trim());
    })
    .filter((p) => p.who || p.what);
// Only a code or a link can be different for everybody.
const CAN: Partial<Record<DraftReward['type'], 'text' | 'url'>> = { text: 'text', link: 'url' };
export const givable = (st: Draft) => st.rewards.filter((r) => CAN[r.type]);
export const theirs = (st: Draft) => givable(st).find((r) => r.id === st.peopleFor) || givable(st)[0];
export const giftOf = (st: Draft, p: Person): Draft => {
  const one = theirs(st);
  return {
    ...st,
    id: p.id,
    key: p.key,
    pen: p.pen,
    who: p.who,
    rewards: st.rewards.map((r) => (r === one && p.what.trim() ? { ...r, [CAN[r.type]!]: p.what.trim() } : r)),
  };
};
// Two people with the same key: only one of them could use it.
export const twice = (people: Person[]) => {
  const all = people.map((p) => p.what.trim());
  return new Set(all.filter((w, i) => w && all.indexOf(w) !== i));
};
