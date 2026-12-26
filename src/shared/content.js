import dive from '../../data/questions/dive.txt';
import wordle from '../../data/questions/wordle.txt';
import groups from '../../data/questions/groups.txt';
import ranks from '../../data/questions/ranks.txt';
import emoji from '../../data/questions/emoji.txt';
import clues from '../../data/questions/clues.txt';
import quick from '../../data/questions/quick.txt';
import shell from '../../data/questions/shell.txt';
import pixel from '../../data/questions/pixel.txt';
import tunes from '../../data/questions/tunes.txt';
import { FMT, parse } from './questions.js';
export const DEFAULTS = Object.fromEntries(
  Object.entries({ wordle, dive, groups, ranks, emoji, clues, quick, shell, pixel, tunes }).map(([k, v]) => [
    k,
    v.trim(),
  ]),
);
export const TOPICS = {
  general: 'A bit of everything',
  world: 'Countries and flags',
  gaming: 'Video games',
  tech: 'Computers and Linux',
  gym: 'Gym and training',
  films: 'Films and series',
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
};
// How many entries a block needs for a few different rounds. Below that, general ones fill in.
const ENOUGH = {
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
};

// Some of a list, taken evenly from all of it, and always the same ones.
const spread = (list, n) =>
  n >= list.length ? list : Array.from({ length: n }, (_, i) => list[Math.floor((i * list.length) / n)]);

// The questions of a gift: the built-in ones on the chosen topics, or the giver's own text where they changed a block.
// `easy` are the topics they know a little about: entries under a heading like [gaming+] are left out there.
export function questionsFor(topics, packs = {}, easy = []) {
  const questions = {},
    errors = {};
  for (const id of Object.keys(FMT)) {
    const r = parse(id, packs[id] ?? DEFAULTS[id]),
      on = r.entries.filter((e) => topics.includes(e.topic) && !(e.hard && easy.includes(e.topic)));
    // A block without topic headings is the giver's own list, so all of it counts.
    const own = packs[id] !== undefined && !/^\s*\[\w+\+?\]\s*$/m.test(packs[id]);
    questions[id] = own
      ? r.entries
      : on.length >= ENOUGH[id]
        ? on
        : [
            ...on,
            ...spread(
              r.entries.filter((e) => e.topic === 'general' && !e.hard && !on.includes(e)),
              ENOUGH[id] - on.length,
            ),
          ];
    errors[id] = r.errors;
  }
  return { questions, errors };
}

// Everything the games need. Only the giver's changes, songs and pictures travel with a gift, which keeps links short.
export function questionsOf(gift) {
  const { questions: q } = questionsFor(gift.topics, gift.packs, gift.easy);
  if (gift.songs?.length) q.tunes = gift.ownSongs ? gift.songs : [...gift.songs, ...q.tunes];
  if (gift.pics?.length) q.pixel = gift.ownPics ? gift.pics : [...gift.pics, ...q.pixel];
  return q;
}
