import { list } from '../shared/text.ts';
// The giver's own questions, typed into fields instead of lines with signs in between. They are kept in st.more as the
// games read them, and st.only names the blocks that use nothing else.
const bar = (s: string) => list(s, '|'),
  HINT = ['hint', 'Hint', 'optional'],
  ANSWER = ['answer', 'Answer', 'other spellings after a |'];
// `fields` are [name, label, small print]. `read` makes an entry of what was typed, or says no, and `show` turns it back
// into two texts for the list.
type Values = Record<string, string>;
export type Form = {
  fields: string[][];
  read: (v: Values) => object | false | '' | 0;
  show: (e: any) => string[];
  wrong?: string;
  ideas?: string[];
};
export const FORMS: Record<string, Form> = {
  wordle: {
    fields: [['word', 'Word', '4 to 10 letters'], HINT],
    read: (v) => /^[a-ząćęłńóśźż]{4,10}$/i.test(v.word) && { w: v.word.toLowerCase() },
    show: (e) => [e.w, ''],
    wrong: 'One word with 4 to 10 letters.',
  },
  quick: {
    fields: [
      ['q', 'Question', ''],
      ['right', 'Right answer', ''],
      ['a', 'Wrong answer', ''],
      ['b', 'Wrong answer', 'optional'],
      ['c', 'Wrong answer', 'optional'],
    ],
    read: (v) => v.q && v.right && v.a && { q: v.q, a: [v.right, v.a, v.b, v.c].filter(Boolean) },
    show: (e) => [e.q, e.a[0]],
  },
  emoji: {
    fields: [['q', 'Emojis', ''], ANSWER, HINT],
    read: (v) => v.q && bar(v.answer).length && { q: v.q, n: bar(v.answer) },
    show: (e) => [e.q, e.n[0]],
  },
  clues: {
    fields: [
      ['answer', 'Who or what is it?', 'other spellings after a |'],
      ['a', 'Hardest clue', ''],
      ['b', 'Easier clue', ''],
      ['c', 'Easier clue', 'optional'],
      ['d', 'Giveaway', 'optional'],
    ],
    read: (v) => bar(v.answer).length && v.a && v.b && { n: bar(v.answer), c: [v.a, v.b, v.c, v.d].filter(Boolean) },
    show: (e) => [e.n[0], e.c[0]],
  },
  groups: {
    fields: [
      ['n', 'What they have in common', ''],
      ['a', 'First', ''],
      ['b', 'Second', ''],
      ['c', 'Third', ''],
      ['d', 'Fourth', ''],
    ],
    read: (v) => v.n && v.a && v.b && v.c && v.d && { n: v.n, t: [v.a, v.b, v.c, v.d] },
    show: (e) => [e.n, e.t.join(', ')],
  },
  pixel: {
    fields: [['e', 'Emoji', ''], ANSWER, HINT],
    read: (v) => v.e && bar(v.answer).length && { e: v.e, n: bar(v.answer) },
    show: (e) => [e.e, e.n[0]],
  },
  year: {
    fields: [
      ['q', 'What happened', 'for example: we met'],
      ['y', 'Year', ''],
    ],
    read: (v) => v.q && /^\d{1,4}$/.test(v.y) && { q: v.q, y: +v.y },
    show: (e) => [e.q, String(e.y)],
    wrong: 'Write what happened, and the year as a number.',
  },
  know: {
    fields: [
      ['q', 'Question', ''],
      ['right', 'Right answer', ''],
      ['a', 'Wrong answer', ''],
      ['b', 'Wrong answer', 'optional'],
      ['c', 'Wrong answer', 'optional'],
      ['say', 'What you want to add', 'optional, they read it after the answer'],
    ],
    read: (v) =>
      v.q && v.right && v.a && { q: v.q, a: [v.right, v.a, v.b, v.c].filter(Boolean), ...(v.say && { say: v.say }) },
    show: (e) => [e.q, e.a[0]],
    // Beginnings to pick from, when nothing comes to mind.
    ideas: [
      'Where did we meet?',
      'What was the first film we saw together?',
      'What do I order most often?',
      'What am I afraid of?',
      'What would I take to a desert island?',
      'What did I want to be as a child?',
      'Which song do I sing when nobody listens?',
      'What annoys me the most?',
      'Where would I like to go with you?',
      'What was the funniest thing that happened to us?',
      'What do I do first in the morning?',
      'Which of my habits do you know best?',
      'What was my first job?',
      'What could I eat every day?',
    ],
  },
  shell: {
    fields: [['q', 'Task', ''], ['answer', 'Command', 'other commands after a |'], HINT],
    read: (v) => v.q && bar(v.answer).length && { q: v.q, a: bar(v.answer) },
    show: (e) => [e.q, e.a[0]],
  },
};
// Every text of the forms, for the test of the translations
export const formTexts = Object.values(FORMS).flatMap((f) => [
  ...f.fields.flatMap((x) => x.slice(1)),
  f.wrong || 'Fill in the fields that aren’t optional.',
  ...(f.ideas || []),
]);
