// The shapes of what travels through the app. Nothing in here ends up in the site.
// A gift can come from any version there ever was, so whatever came later than 0.1 is optional.
import type { GAMES } from './games.ts';
import type { FMT } from './questions.ts';
// A place on a board or in a picture
export type XY = [number, number];
export type GameId = keyof typeof GAMES;
export type Level = 'easy' | 'normal' | 'hard';
export type Lang = 'en' | 'pl';
// A block of questions, such as `quick`
export type Block = keyof typeof FMT;
export type Bytes = Uint8Array<ArrayBuffer>;
export type Style = { theme: string; tint?: string; back?: string; kids?: boolean };

export type Box = { name: string; text: string };
export type Task = { what: 'games' | 'stars' | 'full'; n: number };
export type Reward = {
  id: string;
  name: string;
  // Points, or a task in their place
  need?: number;
  task?: Task;
  type: 'text' | 'link' | 'voice' | 'file' | 'coupon' | 'pick';
  text?: string;
  url?: string;
  file?: string;
  mime?: string;
  data?: string;
  voice?: string;
  secs?: number;
  until?: string;
  boxes?: Box[];
  note?: string;
  wrap?: string;
  slow?: boolean;
};

// One entry of a block. `mine` is one that the giver wrote.
export type Entry = {
  topic?: string;
  sub?: string;
  hard?: boolean;
  mine?: boolean;
  hint?: string;
};
export type Word = Entry & { w: string };
export type Prompt = Entry & { q: string; t: string[][][] };
export type Group = Entry & { n: string; t: string[] };
export type Ranking = Entry & { q: string; hi: string; lo: string; o: string; e: { n: string; v: number }[] };
export type Riddle = Entry & { q: string; n: string[] };
export type Clues = Entry & { n: string[]; c: string[] };
export type Quiz = Entry & { q: string; a: string[]; say?: string };
export type Picture = Entry & { n: string[]; e?: string; img?: string };
export type Year = Entry & { q: string; y: number };
// A melody from before 0.4.1 has notes, a song of the giver's own has sound.
export type Tune = Entry & { n: string[]; bpm?: number; notes?: [number, number][]; wav?: string };
export type Entries = {
  wordle: Word;
  dive: Prompt;
  groups: Group;
  ranks: Ranking;
  emoji: Riddle;
  clues: Clues;
  quick: Quiz;
  shell: Quiz;
  pixel: Picture;
  year: Year;
  tunes: Tune;
};
export type Questions = { [B in Block]: Entries[B][] };
export type Own = Partial<Questions> & { know?: Quiz[] };

export type Gift = Style & {
  id: string;
  title: string;
  games: GameId[];
  topics: string[];
  rewards: Reward[];
  intro?: string;
  lang?: Lang;
  ask?: Lang;
  who?: string;
  from?: string;
  finale?: string;
  notes?: string[];
  guide?: string;
  word?: string;
  mercy?: boolean;
  tell?: boolean;
  level?: Level;
  levels?: Partial<Record<GameId, Level>>;
  hints?: 'normal' | 'free' | 'off';
  map?: boolean;
  final?: boolean;
  wheel?: boolean;
  kids?: boolean;
  text?: number;
  rest?: number;
  easy?: string[];
  subs?: Record<string, string[]>;
  openAt?: number;
  teaser?: string;
  packs?: Partial<Record<Block, string>>;
  more?: Own;
  only?: string[];
  ownSongs?: boolean;
  songs?: Tune[];
  ownPics?: boolean;
  pics?: Picture[];
  photos?: string[];
};

// Asks for the password, or for the answer to the question that the store has.
export type Question = { q: string; pin: number; lang?: Lang; left: number };
export type Ask = (wrong: boolean, about?: Question) => Promise<string>;
export type Guard = { q: string; pin: number; word: string; key: string; lang: Lang };
export type Load = (url: string, headers?: Record<string, string>) => Promise<string>;

// How far the player is, kept in their browser under the id of the gift
export type Progress = {
  run: number;
  found: Record<string, boolean>;
  best: Partial<Record<GameId, number>>;
  plays: Partial<Record<GameId, number>>;
  used: Record<string, number[]>;
  wait: Partial<Record<GameId, number>>;
  seen?: Record<string, boolean | number>;
  torn?: Record<string, number>;
  notes?: Record<string, boolean | number>;
  spent?: Record<string, boolean | number>;
  picked?: Record<string, number>;
  guide?: Partial<Record<GameId, number>>;
  // What the wheel of fortune gave
  mark?: number;
  spun?: number;
  extra?: number;
  hints?: number;
  hinted?: number;
  awake?: number;
  // Hits in the landscape
  toys?: number;
  mute?: boolean;
  read?: boolean;
  view?: string;
  any?: GameId;
  told?: boolean;
  thanked?: boolean;
};
