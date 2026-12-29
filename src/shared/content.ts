import dive from '../../data/questions/dive.txt';
import wordle from '../../data/questions/wordle.txt';
import groups from '../../data/questions/groups.txt';
import ranks from '../../data/questions/ranks.txt';
import emoji from '../../data/questions/emoji.txt';
import clues from '../../data/questions/clues.txt';
import quick from '../../data/questions/quick.txt';
import shell from '../../data/questions/shell.txt';
import pixel from '../../data/questions/pixel.txt';
import year from '../../data/questions/year.txt';
// Melodies for gifts from before 0.4.1, which could have Name that tune without any songs. New gifts never use them.
import tunes from '../../data/questions/tunes.txt';
import type { Block, Entry, Gift, Lang, Own, Questions, Quiz } from './types.ts';
import { FMT, parse } from './questions.ts';
import { tr } from './i18n.ts';
type Lists = Record<Block, string>;
export const DEFAULTS = Object.fromEntries(
  Object.entries({ wordle, dive, groups, ranks, emoji, clues, quick, shell, pixel, year, tunes }).map(([k, v]) => [
    k,
    v.trim(),
  ]),
) as Lists;
// The questions in another language than English. ready() has to be waited for before a gift with them is opened.
const MORE: Partial<Record<Lang, Lists & { typing: string }>> = {};
export async function ready(ask?: Lang) {
  if (ask !== 'pl' || MORE.pl) return;
  const { questions, typing } = (
    await import('./polish.ts').catch(() => {
      throw Error(tr('The Polish questions didn’t load. Check your connection and try again.'));
    })
  ).default;
  MORE.pl = {
    ...DEFAULTS,
    ...Object.fromEntries(Object.entries(questions).map(([k, v]) => [k, v.trim()])),
    typing,
  };
}
export const listsIn = (ask?: Lang): Lists & { typing?: string } => MORE[ask!] || DEFAULTS;
export const TOPICS: Record<string, string> = {
  general: 'A bit of everything',
  world: 'Countries and flags',
  gaming: 'Video games',
  tech: 'Computers and Linux',
  gym: 'Gym and training',
  films: 'Films',
  series: 'Series',
  music: 'Music',
  food: 'Food and cooking',
  nature: 'Animals and nature',
  sport: 'Sport',
  books: 'Books',
  science: 'Science and space',
  history: 'History',
  travel: 'Travel',
  cars: 'Cars and motorbikes',
  home: 'Home and garden',
  fashion: 'Fashion and beauty',
  cartoons: 'Cartoons and fairy tales',
  myths: 'Myths and legends',
  christmas: 'Christmas',
  kids: 'For children',
};
// Narrower choices inside a topic. None picked means all of it.
export const SUBS: Record<string, Record<string, string>> = {
  tech: { ai: 'Artificial intelligence' },
  gaming: {
    nintendo: 'Mario, Zelda and Pokémon',
    minecraft: 'Minecraft',
    lol: 'League of Legends',
    skyrim: 'Skyrim',
    hollow: 'Hollow Knight',
    ror: 'Risk of Rain 2',
  },
  films: { starwars: 'Star Wars', marvel: 'Marvel', bond: 'James Bond', eighties: 'Hits of the 80s and 90s' },
  series: {
    friends: 'Friends',
    breaking: 'Breaking Bad',
    thrones: 'Game of Thrones',
    stranger: 'Stranger Things',
    office: 'The Office',
  },
  music: { rock: 'Rock', pop: 'Pop', hiphop: 'Hip-hop', classical: 'Classical music' },
  sport: {
    football: 'Football',
    basketball: 'Basketball',
    tennis: 'Tennis',
    winter: 'Winter sports',
    racing: 'Motor racing',
  },
  books: {
    potter: 'Harry Potter',
    tolkien: 'The Lord of the Rings',
    crime: 'Crime stories',
    classics: 'The classics',
  },
  history: {
    ancient: 'The ancient world',
    medieval: 'The Middle Ages',
    wars: 'The 20th century and its wars',
    poland: 'History of Poland',
  },
  myths: {
    greek: 'Greek and Roman',
    norse: 'Norse',
    slavic: 'Slavic',
    chinese: 'Chinese',
    egypt: 'Egyptian',
    arthur: 'King Arthur',
  },
};
// How many entries a block needs for a few different rounds. Below that, general ones fill in.
const ENOUGH: Record<Block, number> = {
  wordle: 20,
  dive: 10,
  groups: 12,
  ranks: 2,
  emoji: 10,
  clues: 6,
  quick: 20,
  shell: 5,
  pixel: 5,
  tunes: 4,
  year: 15,
};

// Some of a list, taken evenly from all of it, and always the same ones.
const spread = <T>(list: T[], n: number) =>
  n >= list.length ? list : Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]);

// The questions of a gift: the built-in ones on the chosen topics, or the giver's own text where they changed a block.
// `easy` are the topics they know a little about: entries under a heading like [gaming+] are left out there.
// `subs` narrows a topic down, such as { myths: ['norse'] }. When the picked parts run short, their harder entries come
// first, then the rest of the topic, then a bit of everything.
export function questionsFor(
  topics: string[],
  packs: Partial<Lists> = {},
  easy: string[] = [],
  subs: Record<string, string[]> = {},
  ask?: Lang,
) {
  const questions = {} as Record<Block, Entry[]>,
    deep = {} as Record<Block, Entry[]>,
    errors = {} as Record<Block, string[]>;
  for (const id of Object.keys(FMT) as Block[]) {
    const r: { entries: Entry[]; errors: string[] } = parse(id, packs[id] ?? listsIn(ask)[id]),
      mine = r.entries.filter((e) => topics.includes(e.topic!)),
      known = (e: Entry) => !(e.hard && easy.includes(e.topic!)),
      picked = (e: Entry) => !subs[e.topic!]?.length || subs[e.topic!].includes(e.sub!),
      on = mine.filter((e) => known(e) && picked(e));
    // A block without topic headings is the giver's own list, so all of it counts.
    const own = packs[id] !== undefined && !/^\s*\[\w+(\/\w+)?\+?\]\s*$/m.test(packs[id]!);
    if (!own)
      for (const more of [
        mine.filter((e) => picked(e) && subs[e.topic!]?.length),
        mine.filter((e) => known(e) && !e.sub),
        mine.filter(known),
        r.entries.filter((e) => e.topic === 'general' && !e.hard),
      ]) {
        const left = more.filter((e) => !on.includes(e));
        on.push(...spread(left, Math.max(0, ENOUGH[id] - on.length)));
      }
    questions[id] = own ? r.entries : on;
    // For connoisseurs, and left out above. A game that the giver has set to hard wants them all the same.
    deep[id] = own ? [] : mine.filter((e) => e.hard && picked(e) && !on.includes(e));
    errors[id] = r.errors;
  }
  return { questions: questions as Questions, deep: deep as Questions, errors };
}

// The giver's own questions go behind the others, because the player's browser remembers the used ones by their place.
// draw() in state.ts still takes them first.
export const withOwn = <B extends Block>(
  id: B,
  ready: Questions[B],
  { more, only }: { more?: Own; only?: string[] },
): Questions[B] => {
  const mine = (more?.[id] || []).map((e) => ({ ...e, topic: 'general', mine: true }));
  return (mine.length && only?.includes(id) ? mine : [...ready, ...mine]) as Questions[B];
};
// Everything the games need. Only the giver's changes, songs and pictures travel with a gift, which keeps links short.
export function questionsOf(gift: Gift) {
  const { questions: q, deep } = questionsFor(gift.topics, gift.packs, gift.easy, gift.subs, gift.ask) as unknown as {
    questions: Questions & { deep: Questions; know: Quiz[] };
    deep: Questions;
  };
  for (const id in gift.more)
    if (q[id as Block]) (q as Record<Block, Entry[]>)[id as Block] = withOwn(id as Block, q[id as Block], gift);
  q.deep = deep;
  // Only what the giver wrote. There are no ready questions about people.
  q.know = gift.more?.know || [];
  // Before 0.4.1 the giver could mix the melodies in.
  if (gift.songs?.length) q.tunes = gift.ownSongs ? gift.songs : [...gift.songs, ...q.tunes];
  if (gift.pics?.length) q.pixel = gift.ownPics ? gift.pics : [...gift.pics, ...q.pixel];
  return q;
}
