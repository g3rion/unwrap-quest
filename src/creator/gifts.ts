import type { Draft } from './draft.ts';
import { get, put, del, keys } from '../shared/store.ts';
import { newId, newKey } from '../shared/gift.ts';
// Every gift the giver works on is kept on its own as draft:<id>. `current` is the one on screen.
const K = 'draft:';
export async function load(id?: string): Promise<Draft | undefined> {
  // The first version kept a single draft.
  const one = await get('draft');
  if (one && (await put(K + one.id, one))) {
    await put('current', one.id);
    await del('draft');
  }
  const all = (await keys()).filter((k) => String(k).startsWith(K)),
    want = K + (id ?? (await get('current')));
  const d = await get(all.includes(want) ? want : all[0]);
  if (d) await put('current', d.id);
  return d;
}
export async function store(st: Draft) {
  st.at = Date.now();
  return (await put(K + st.id, st)) && (await put('current', st.id));
}
export const drop = (id: string) => del(K + id);
export type Kept = Pick<Draft, 'id' | 'title' | 'who' | 'at'>;
export async function all() {
  const out: Kept[] = [];
  for (const k of await keys())
    if (String(k).startsWith(K)) {
      const { id, title, who, at } = await get(k);
      out.push({ id, title, who, at });
    }
  return out.sort((a, b) => (b.at || 0) - (a.at || 0));
}
// The same gift for somebody else: a new address and key, so the two never mix.
export function copyOf(st: Draft): Draft {
  const names = new Map(st.rewards.map((r) => [r.id, newId()]));
  return {
    ...structuredClone(st),
    id: newId(),
    key: newKey(),
    pen: newKey(),
    online: 0,
    who: '',
    sentAt: '',
    people: (st.people || []).map((p) => ({ ...p, id: newId(), key: newKey(), pen: newKey() })),
    sent: {},
    rewards: st.rewards.map((r) => ({ ...r, id: names.get(r.id)! })),
    peopleFor: names.get(st.peopleFor) || '',
  };
}
