import type { Block, Entries, Entry, Ranking } from './types.ts';
import { tr } from './i18n.ts';
import { list } from './text.ts';
// How each block of questions is written, how many entries it needs, and how a line is read.
const bar = (s: string) => list(s, '|');
const N: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const note = (s: string): [number, number] => {
  const m = /^([A-G])([#b]?)(\d)(?::(\d*\.?\d+))?$/.exec(s);
  if (!m) throw 0;
  return [
    440 * 2 ** ((N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1) - 69) / 12),
    +(m[4] || 1),
  ];
};
const eq = (l: string) => {
  const i = l.indexOf('=');
  if (i < 1 || !l.slice(i + 1).trim()) throw 0;
  return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
};
export const tipOff = (l: string) => {
  const i = l.lastIndexOf('??');
  return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 2).trim()];
};
export const HINTED = ['wordle', 'emoji', 'pixel', 'tunes', 'shell'];
const need: (c: unknown) => asserts c = (c) => {
  if (!c) throw 0;
};
// Name, how it is written, the least number of entries, and what reads a line
type Format = [string, string, number, ((l: string) => object) | null];
export const FMT = {
  wordle: [
    'Words for Word guess, Unscramble and Decrypt',
    'One word per line, 4 to 10 letters. Word guess only uses the 5-letter ones.',
    10,
    (l: string) => {
      const w = l.toLowerCase();
      need(/^[a-ząćęłńóśźż]{4,10}$/.test(w));
      return { w };
    },
  ],
  dive: [
    'Deep dive prompts',
    'Prompt: 10-point answers / 30 / 60 / 85 / the one 100-point answer. Commas between answers, | between spellings.',
    5,
    (l: string) => {
      const i = l.search(/:\s/);
      need(i > 0);
      const t = l
        .slice(i + 1)
        .split(' / ')
        .map((x) => list(x, ',').map(bar));
      need(t.length === 5 && t[4].length === 1 && t.every((x) => x.length));
      return { q: l.slice(0, i).trim(), t };
    },
  ],
  groups: [
    'Four groups',
    'Group name: four, things, that, fit. The game mixes four random groups.',
    8,
    (l: string) => {
      const i = l.indexOf(':');
      need(i > 0);
      const t = list(l.slice(i + 1), ',');
      need(t.length === 4);
      return { n: l.slice(0, i).trim(), t };
    },
  ],
  ranks: [
    'Higher or lower, and In order',
    'Start a set with # question ; word for higher ; word for lower ; sorting instruction. Then one Name = number per line, at least six different numbers.',
    1,
    null,
  ],
  emoji: [
    'Emoji talk',
    'Emojis = answer | other accepted answer',
    5,
    (l: string) => {
      const [q, a] = eq(l);
      return { q, n: bar(a) };
    },
  ],
  clues: [
    'Who or what am I',
    'Answer | other spelling = hardest clue | easier | easier | giveaway',
    2,
    (l: string) => {
      const [n, c] = eq(l);
      const x = bar(c);
      need(x.length > 1);
      return { n: bar(n), c: x };
    },
  ],
  quick: [
    'Quickfire',
    'Question = right answer | wrong | wrong | wrong',
    10,
    (l: string) => {
      const [q, a] = eq(l);
      const x = bar(a);
      need(x.length > 1);
      return { q, a: x };
    },
  ],
  shell: [
    'Shell shock',
    'Task = command | other accepted command',
    5,
    (l: string) => {
      const [q, a] = eq(l);
      return { q, a: bar(a) };
    },
  ],
  pixel: [
    'Pixelated',
    'Emoji = answer | other accepted answer. You can add your own pictures below.',
    1,
    (l: string) => {
      const [e, a] = eq(l);
      return { e, n: bar(a) };
    },
  ],
  year: [
    'Which year',
    'Event = year. The years can go back as far as you like.',
    5,
    (l: string) => {
      const i = l.lastIndexOf('='),
        y = l.slice(i + 1).trim();
      need(i > 0 && /^\d{1,4}$/.test(y));
      return { q: l.slice(0, i).trim(), y: +y };
    },
  ],
  tunes: [
    'Name that tune',
    'Title | other title = speed | notes',
    1,
    (l: string) => {
      const [n, a] = eq(l);
      const x = bar(a);
      need(x.length === 2 && +x[0] > 0);
      return { n: bar(n), bpm: +x[0], notes: list(x[1], ' ').map(note) };
    },
  ],
} satisfies Record<string, Format>;
// Reads one block. Returns the entries and a list of problems in plain words.
export function parse<B extends Block>(id: B, text: string): { entries: Entries[B][]; errors: string[] } {
  const [name, , min, read] = FMT[id] as Format,
    label = tr(name),
    out: Entries[B][] = [],
    errors: string[] = [];
  let set: Ranking | undefined,
    topic = 'general',
    hard: Entry = {};
  text
    .split('\n')
    .map((x) => x.trim())
    .forEach((l, i) => {
      if (!l) return;
      const head = /^\[(\w+)(?:\/(\w+))?(\+?)\]$/.exec(l);
      if (head) {
        topic = head[1];
        hard = { ...(head[2] && { sub: head[2] }), ...(head[3] && { hard: true }) };
        return;
      }
      try {
        if (id === 'ranks') {
          if (l[0] === '#') {
            const p = list(l.slice(1), ';');
            need(p.length === 4);
            out.push((set = { topic, ...hard, q: p[0], hi: p[1], lo: p[2], o: p[3], e: [] } as Ranking) as Entries[B]);
          } else {
            const k = l.lastIndexOf('='),
              v = l.slice(k + 1).trim();
            need(set && k > 0 && v !== '' && isFinite(v as unknown as number));
            set.e.push({ n: l.slice(0, k).trim(), v: +v });
          }
          return;
        }
        const [body, hint] = HINTED.includes(id) ? tipOff(l) : [l, ''],
          e = read!(body) as Entry;
        if (hint) e.hint = hint;
        out.push({ ...e, topic, ...hard } as Entries[B]);
      } catch (e) {
        errors.push(tr`${label}, line ${i + 1}: can’t read “${l.slice(0, 50)}”.`);
      }
    });
  if (id === 'ranks')
    (out as Ranking[])
      .filter((c) => new Set(c.e.map((e) => e.v)).size < 6)
      .forEach((c) => errors.push(tr`${label}: “${c.q}” needs six different numbers.`));
  if (out.length < min) errors.push(tr`${label}: needs at least ${min} entries.`);
  return { entries: out, errors };
}
