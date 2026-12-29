import type { Person } from './people.ts';
import type { Ask, Block, Box, GameId, Gift, Guard, Lang, Level, Own, Quiz, Reward, Task } from '../shared/types.ts';
import { same, PIN } from '../shared/guard.ts';
import { tr, getLang } from '../shared/i18n.ts';
import { newId, newKey, openCopy } from '../shared/gift.ts';
import { THEMES } from '../shared/theme.ts';
import { rnd } from '../shared/dom.ts';
import { GAMES, pointsIn } from '../shared/games.ts';
import { FMT, tipOff } from '../shared/questions.ts';
import { norm, list } from '../shared/text.ts';
import { questionsFor, withOwn, listsIn } from '../shared/content.ts';
import { fromOldWav } from './audio.ts';
import { KIDS } from './sets.ts';
const WORDS =
  'jolly candle ribbon turnip walrus pickle badger lantern goblin kettle marble otter velvet falcon hammer jacket magnet noodle oyster pepper rocket teapot violin yogurt anchor bucket cactus donkey engine feather garlic helmet island ladder napkin orange puddle rabbit walnut wizard acorn blanket copper dragon fiddle glacier harbor jungle lemon meadow nutmeg pebble'.split(
    ' ',
  );
const SLOWA =
  'latarnia ogórek mors borsuk gofry czajnik kamyk wydra wstążka sokół młotek kurtka magnes makaron ostryga pieprz rakieta skrzypce jogurt kotwica wiadro kaktus osiołek silnik piórko czosnek hełm wyspa drabina serwetka mandarynka kałuża królik orzech czarodziej żołądź kocyk miedź smok lodowiec latawiec dżungla cytryna łąka piernik kamizelka'.split(
    ' ',
  );
// A reward while the giver fills it in. All fields are there, also those that its kind doesn't use.
export type DraftReward = {
  id: string;
  name: string;
  need: number;
  own: boolean;
  type: Reward['type'];
  text: string;
  url: string;
  file: string;
  mime: string;
  data: string;
  note: string;
  wrap: string;
  slow: boolean;
  voice: string;
  secs: number;
  until: string;
  boxes: Box[];
  task: Task['what'] | '';
  times: number;
};
// `clips` are the suggestions as MP3, `picks` say where they start, and `pick` is the chosen one.
export type Song = {
  n: string;
  hint?: string;
  find?: string;
  clips?: string[];
  picks?: { name: string; at: number }[];
  pick?: number;
  length?: number;
};
// What the giver works on, before it becomes a gift
export type Draft = {
  app: string;
  who: string;
  from: string;
  finale: string;
  notes: string[];
  tried: boolean;
  guide: string;
  v: number;
  id: string;
  key: string;
  pen: string;
  online: number;
  mercy: boolean;
  tell: boolean;
  door: '' | 'password' | 'ask' | 'pin';
  password: string;
  question: string;
  answer: string;
  pin: string;
  openAt: string;
  teaser: string;
  theme: string;
  lang: Lang;
  title: string;
  intro: string;
  word: string;
  rewards: DraftReward[];
  topics: string[];
  easy: string[];
  subs: Record<string, string[]>;
  level: Level;
  levels: Partial<Record<GameId, Level>>;
  hints: 'free' | 'normal' | 'off';
  rest: string | number;
  minutes: number;
  off: GameId[];
  had: GameId[];
  packs: Partial<Record<Block, string>>;
  more: Own;
  only: string[];
  ask: Lang | '';
  songs: Song[];
  pics: { n: string; img: string }[];
  ownPics: boolean;
  photos: string[];
  tint: string;
  back: string;
  text: number;
  people: Person[];
  peopleFor: string;
  sent: Record<string, number>;
  view: string;
  final: boolean;
  wheel: boolean;
  kids: boolean;
  // The rest comes later: what was picked before the gift became one for a child, whether the topics follow the look, the
  // opening date when it was sent, and when it was kept last.
  before?: Partial<Draft>;
  autoTopic?: boolean | string;
  sentAt?: string;
  at?: number;
};
// A mistake, see basics()
export type Flaw = { at: string; text: string; note?: string; soon?: string; now?: boolean; aside?: boolean };
export const newWord = () => {
  const w = getLang() === 'pl' ? SLOWA : WORDS;
  return w[rnd(w.length)] + ' ' + w[rnd(w.length)];
};
// Recommended targets: about a third of all the points there are, a bit more with several rewards, in even steps.
// Twenty games and one reward make 700, as in the first version.
// With `goal` they lead up to that many points instead, as far as the games allow.
export function recommended(games: number, rewards: number, goal?: number) {
  const last = goal ? Math.min(goal, games * 60) : games * 100 * Math.min(0.5, 0.35 + 0.05 * (rewards - 1)),
    // Many rewards behind few games stand closer together, so that even the last one can be reached.
    step = [50, 10, 5].find((s) => s <= last / rewards && (s < 50 || last >= 500)) || 1;
  return Array.from({ length: rewards }, (_, i) =>
    Math.max(step * (i + 1), Math.round((last * (i + 1)) / rewards / step) * step),
  );
}
// The rewards that open for points. Those for a task stand beside them.
export const inLine = (st: Draft) => st.rewards.filter((r) => !r.task);
export const advice = (st: Draft) => {
  const games = picked(st);
  return recommended(games.length, inLine(st).length, st.minutes && pointsIn(games, st.minutes));
};
// Fills in the recommended points wherever the giver hasn't typed a number of their own.
export function tune(st: Draft) {
  const r = advice(st);
  inLine(st).forEach((x, i, all) => {
    if (!x.own) x.need = Math.max(r[i], all[i - 1]?.need || 0);
  });
}
export const newReward = (need = 0): DraftReward => ({
  id: newId(),
  name: '',
  need,
  own: need > 0, // typed by the giver, so it isn't changed when the games change
  type: 'text',
  text: '',
  url: '',
  file: '',
  mime: '',
  data: '',
  note: '',
  wrap: '',
  slow: false, // a code shows itself sign by sign
  voice: '', // a recording, as MP3
  secs: 0,
  until: '', // the last day of a coupon
  boxes: [], // [{ name, text }] of which they open one
  task: '', // what opens it instead of points: `games`, `stars` or `full`, in `times` games
  times: 0,
});
export const fresh = (): Draft => ({
  app: 'keyhunt-draft',
  who: '', // the name of the person who gets it
  from: '',
  finale: '',
  notes: [], // short texts that lie along the way
  tried: false,
  guide: '',
  v: 3,
  id: newId(),
  key: newKey(),
  pen: newKey(), // the secret that lets only the giver change the gift in the online store
  online: 0, // until when it is there
  mercy: true,
  tell: false, // the giver sees when the gift was opened, and can get an answer
  door: '', // who can open it: anybody, or who knows the `password`, the answer (`ask`) or the `pin`, see door.ts
  password: '',
  question: '',
  answer: '',
  pin: '',
  openAt: '',
  teaser: '',
  theme: 'neutral',
  lang: getLang(),
  title: tr(THEMES.neutral.title),
  intro: tr(THEMES.neutral.intro),
  word: newWord(),
  rewards: [newReward()],
  topics: ['general', 'food', 'nature'],
  easy: ['general', 'food', 'nature'],
  subs: {},
  level: 'normal',
  levels: {}, // the games that are easier or harder than the rest
  hints: 'normal',
  rest: '',
  minutes: 0, // how long they should play, 0 leaves it to the number of games
  off: [],
  had: Object.keys(GAMES) as GameId[], // the games there were when this gift was opened last
  packs: {},
  more: {}, // own questions, see own.ts
  only: [],
  ask: '', // the language of the questions, or none for the same as the page
  songs: [],
  pics: [],
  ownPics: false,
  photos: [], // for the jigsaw
  tint: '', // a colour and a picture of the giver's own
  back: '',
  text: 0, // the size of the text, see size.ts
  people: [], // the same gift for many, see people.ts
  peopleFor: '', // the reward that is different for each
  sent: {}, // until when the gift of each of them is online
  view: 'map', // the games lie on a map, or in tiles
  final: true, // three locks before the last reward
  wheel: true, // the wheel of fortune
  kids: false, // for a child, see forChild()
});
// Fewer games, easy questions and more time. What was picked before comes back when the giver changes their mind.
const CHOICES = ['off', 'topics', 'easy', 'subs', 'level', 'levels', 'hints', 'autoTopic'] as const;
export function forChild(st: Draft, on: boolean) {
  if (on === st.kids) return;
  st.kids = on;
  if (on) {
    st.before = Object.fromEntries(CHOICES.map((k) => [k, st[k]]));
    Object.assign(st, {
      off: (Object.keys(GAMES) as GameId[]).filter((id) => !KIDS.includes(id)),
      topics: ['kids'],
      easy: ['kids'],
      subs: {},
      level: 'easy',
      levels: {},
      hints: 'free',
      autoTopic: false,
    });
  } else {
    Object.assign(st, st.before);
    delete st.before;
  }
}

// A gift from the shelf or from a copy. Before 0.6 the questions were English in every gift, and one that somebody plays
// already has to keep them.
// The map and the final challenge came with 0.9, and older gifts stay as they were.
// Games that came with a newer version are there to pick, but they don't join a gift by themselves. Until 0.6 there were 34.
export function restored(d: Partial<Draft>): Draft {
  const st: Draft = {
      ...fresh(),
      lang: 'en',
      ask: d.lang === 'pl' ? 'en' : '',
      view: '',
      final: false,
      wheel: false,
      door: d.password?.trim() ? 'password' : '',
      ...d,
    },
    all = Object.keys(GAMES) as GameId[],
    had = d.had || all.slice(0, 34);
  st.off = [...st.off, ...all.filter((id) => !had.includes(id) && !st.off.includes(id))];
  st.had = all;
  return st;
}
// What stops the gift from being sent. `at` names the field (see checks.ts) and `text` says it in plain words. `note` is
// shorter, for the field itself. `soon` is a hint for whoever is typing there right now, and `now` marks what is
// wrong at once, not only when somebody has left the field empty.
export const PASSWORD = 6,
  ANSWER = 3,
  WAY_OUT = 4;
const more = (n: number) => (n === 1 ? tr('one more') : tr`${n} more`);
// The hint starts when somebody is about to stop, not at the first letter.
export const short = (word: string, min: number) =>
  word.length >= Math.min(4, min - 2) && word.length < min
    ? tr`At least ${min} characters, ${more(min - word.length)}.`
    : undefined;
export const filled = (r: DraftReward) => !!(r.text.trim() || r.url.trim() || r.data || r.voice || boxesOf(r).length);
export const boxesOf = (r: DraftReward) => (r.boxes || []).filter((b) => b.text.trim());
const isLink = (s: string) => /^https?:\/\/\S+\.\S+/.test(s);
export function basics(st: Draft) {
  const e: Flaw[] = [],
    games = picked(st),
    most = games.length * 100,
    line = inLine(st),
    add = (at: string, text: string, rest?: Partial<Flaw>) => e.push({ at, text, ...rest });
  if (!games.length) add('games', tr('Pick at least one game.'), { now: true });
  if (!st.topics.length) add('topics', tr('Pick at least one topic.'), { now: true });
  if (!st.rewards.length) add('rewards', tr('Add at least one reward.'), { now: true });
  else if (!inLine(st).length)
    add('need-' + st.rewards[0].id, tr('At least one reward has to open for points.'), { now: true });
  st.rewards.forEach((r, i) => {
    const n = r.name.trim() || tr`Reward ${i + 1}`,
      what = 'what-' + r.id,
      points = 'need-' + r.id,
      url = r.url.trim();
    if ((r.type === 'text' || r.type === 'coupon') && !r.text.trim())
      add(what, tr`${n}: the text is empty.`, { note: tr('It’s still empty. Write what they get.') });
    if (r.type === 'link' && !isLink(url)) {
      const note = tr('Paste the whole address. It starts with https://.');
      add(what, tr`${n}: the link has to start with https://.`, {
        note,
        soon: 'https://'.startsWith(url) || /^https?:/.test(url) ? undefined : note,
      });
    }
    if (r.type === 'voice' && !r.voice)
      add(what, tr`${n}: nothing was recorded.`, { note: tr('There is no recording yet.') });
    if (r.type === 'file' && !r.data) add(what, tr`${n}: no file was added.`, { note: tr('There is no file yet.') });
    if (r.type === 'pick' && boxesOf(r).length < 2)
      add(what, tr`${n}: fill in at least two boxes.`, { note: tr('Fill in at least two boxes.') });
    if (r.task) {
      if (!(r.times > 0))
        add(points, tr`${n}: set in how many games.`, { note: tr('Set in how many games.'), now: true });
      else if (games.length && r.times > games.length) {
        const note = tr`Too many. At most ${games.length}.`;
        add(points, tr`${n}: the task needs more games than there are.`, { note, soon: note, now: true });
      }
      return;
    }
    const before = line[line.indexOf(r) - 1];
    if (!(r.need > 0)) add(points, tr`${n}: set the points.`, { note: tr('Set the points.'), now: true });
    else if (before && r.need < before.need) {
      const note = tr`At least ${before.need}, like the reward before.`;
      add(
        points,
        tr`${n}: it needs fewer points than the reward before it. The score carries over, so targets should go up.`,
        { note, soon: note, now: true },
      );
    } else if (games.length && r.need > most * 0.8) {
      const note = tr`Too many. At most ${games.length * 80}.`;
      add(
        points,
        tr`${n}: ${r.need} points is too many. ${games.length} ${games.length === 1 ? 'game gives' : 'games give'} ${most} at most, so stay under ${games.length * 80}.`,
        { note, soon: note, now: true },
      );
    }
  });
  const password = st.password.trim();
  if (st.door === 'password' && password.length < PASSWORD)
    add('password', password ? tr('The password needs at least six characters.') : tr('There is no password yet.'), {
      soon: short(password, PASSWORD),
    });
  if (st.door === 'ask') {
    const answer = wordOf(st);
    if (!st.question.trim()) add('question', tr('The question is empty.'));
    if (answer.length < ANSWER)
      add('answer', answer ? tr('The answer needs at least three letters or digits.') : tr('The answer is empty.'));
    else if (same(st.question).includes(answer)) {
      const text = tr('The question gives the answer away.');
      add('answer', text, { now: true, soon: text });
    }
  }
  if (st.door === 'pin' && st.pin.length < PIN[0])
    add('pin', tr('The PIN needs at least four digits.'), { soon: short(st.pin, PIN[0]) });
  // A date that was fine when the link was made may pass. Later corrections just go out without a countdown.
  if (st.openAt && st.openAt !== st.sentAt && new Date(st.openAt) < (Date.now() as unknown as Date)) {
    const text = tr('The opening date has already passed.');
    add('openAt', text, { now: true, soon: text });
  }
  const word = norm(st.word);
  if (st.word.trim() && word.length < WAY_OUT)
    add('word', tr('The way-out word needs at least four letters.'), { soon: short(word, WAY_OUT) });
  return e;
}
// The word that locks the gift, and the question that the online store asks for it (see guard.ts).
export const wordOf = (st: Draft) =>
  (
    ({ password: () => st.password.trim(), ask: () => same(st.answer), pin: () => st.pin }) as Record<
      string,
      () => string
    >
  )[st.door]?.() || '';
export const guardOf = (st: Draft): Guard | null =>
  st.door === 'ask' || st.door === 'pin'
    ? {
        q: st.door === 'ask' ? st.question.trim() : '',
        pin: st.door === 'pin' ? st.pin.length : 0,
        word: wordOf(st),
        key: st.key,
        lang: st.lang,
      }
    : null;
export const askOf = (st: Draft) => st.ask || st.lang;
// What is wrong with the questions, songs and pictures
export function extras(st: Draft) {
  const e: Flaw[] = [],
    add = (at: string, text: string) => e.push({ at, text, soon: text, now: true }),
    { errors: bad, questions } = questionsFor(st.topics, st.packs, st.easy, st.subs, askOf(st)),
    games = picked(st);
  for (const id of Object.keys(FMT) as Block[])
    if ((USES[id] || [id as GameId]).some((g) => games.includes(g))) bad[id].forEach((text) => add('pack-' + id, text));
  const words = withOwn('wordle', questions.wordle, st);
  if (games.includes('know') && st.more.know!.length < KNOW)
    add('more-know', tr`How well do you know me? needs ${KNOW} questions or more.`);
  for (const id in st.more) {
    if (!FMT[id as Block]) continue;
    const min = FMT[id as Block][2];
    if (
      (USES[id] || [id as GameId]).some((g) => games.includes(g)) &&
      withOwn(id as Block, questions[id as Block], st).length < min
    )
      add('more-' + id, tr`${tr(FMT[id as Block][0])}: needs at least ${min} entries.`);
  }
  const nameless = (s: { n: string }) => !list(s.n, '|').length;
  st.songs.forEach((s, i) => {
    if (s.clips?.[s.pick!] && nameless(s)) add('song-' + i, tr('One of your songs has no title.'));
  });
  st.pics.forEach((p, i) => nameless(p) && add('pic-' + i, tr('One of your pictures has no answer.')));
  // Word search needs six words that fit its grid.
  if (games.includes('search') && words.filter((x) => x.w.length <= 8).length < 6)
    add('pack-wordle', tr`${tr(FMT.wordle[0])}: Word search needs six words of up to 8 letters.`);
  return e;
}
// Songs with a clip. Name that tune is only in the gift when there are some.
export const ready = (st: Draft) => st.songs.filter((s) => s.clips?.[s.pick!]);
const KNOW = 3;
export const picked = (st: Draft) =>
  (Object.keys(GAMES) as GameId[]).filter(
    (g) =>
      !st.off.includes(g) &&
      (g !== 'shell' || st.topics.includes('tech') || st.packs.shell !== undefined || st.more?.shell?.length) &&
      (g !== 'tunes' || ready(st).length) &&
      (g !== 'know' || st.more?.know?.length),
  );
const USES: Partial<Record<string, GameId[]>> = {
  wordle: ['wordle', 'scramble', 'cipher', 'search', 'cross'],
  ranks: ['ranks', 'order'],
  groups: ['groups', 'odd'],
};
// {name} in any text turns into the name, and disappears neatly when there is none.
const named = (st: Draft) => (s: string) =>
  s.replace(st.who.trim() ? /\{(name|imi[eę])\}/gi : /,? *\{(name|imi[eę])\}/gi, () => st.who.trim()).trim();
const early = (st: Draft) => ({
  ...(new Date(st.openAt) > (Date.now() as unknown as Date) && {
    openAt: new Date(st.openAt).getTime(),
  }),
  ...(st.teaser?.trim() && { teaser: named(st)(st.teaser) }),
});
// Just enough of a gift to look at the countdown before the rest is filled in.
export const waitOnly = (st: Draft): Gift => ({
  id: st.id,
  title: named(st)(st.title) || 'Unwrap Quest',
  theme: st.theme,
  tint: st.tint,
  back: st.back,
  topics: ['general'],
  games: ['odd'],
  rewards: [],
  ...early(st),
});
export function toGift(st: Draft): Gift {
  const flaws = [...basics(st), ...extras(st)];
  if (flaws.length) throw Object.assign(Error(flaws.map((x) => x.text).join('\n')), { flaws });
  const bar = (s: string) => list(s, '|'),
    games = picked(st),
    songs = ready(st);
  const name = named(st),
    easy = st.topics.filter((t) => st.easy.includes(t)),
    subs = Object.fromEntries(st.topics.filter((t) => st.subs?.[t]?.length).map((t) => [t, st.subs[t]]));
  const rewards = st.rewards.map((r, i) => {
    const b = {
      id: r.id,
      name: r.name.trim() || tr`Reward ${i + 1}`,
      ...(r.task ? { task: { what: r.task, n: +r.times } } : { need: +r.need }),
      type: r.type,
      ...(r.note?.trim() && { note: name(r.note) }),
      ...(r.wrap && { wrap: r.wrap }),
      ...(r.type === 'text' && r.slow && { slow: true }),
    };
    if (r.type === 'pick')
      return { ...b, boxes: boxesOf(r).map((x) => ({ name: x.name.trim(), text: x.text.trim() })) };
    return r.type === 'link'
      ? { ...b, url: r.url.trim() }
      : r.type === 'voice'
        ? { ...b, voice: r.voice, secs: r.secs }
        : r.type === 'file'
          ? { ...b, file: r.file, mime: r.mime, data: r.data }
          : { ...b, text: r.text.trim(), ...(r.type === 'coupon' && r.until && { until: r.until }) };
  });
  const gift: Gift = {
    id: st.id,
    ...(st.lang !== 'en' && { lang: st.lang }),
    ...(askOf(st) !== 'en' && { ask: askOf(st) }),
    title: name(st.title) || 'Unwrap Quest',
    intro: name(st.intro),
    ...(st.who.trim() && { who: st.who.trim() }),
    ...(st.from.trim() && { from: st.from.trim() }),
    ...(st.finale.trim() && { finale: name(st.finale) }),
    ...(st.notes?.some((t) => t.trim()) && { notes: st.notes.filter((t) => t.trim()).map((t) => name(t)) }),
    ...(st.guide && { guide: st.guide }),
    theme: st.theme,
    word: st.word.trim(),
    mercy: st.mercy,
    ...(st.tell && { tell: true }),
    level: st.level,
    // Also when it's empty: it says that the level means what it does since 0.12.
    levels: Object.fromEntries(
      games.filter((id) => (st.levels[id] || st.level) !== st.level).map((id) => [id, st.levels[id]]),
    ),
    hints: st.hints,
    ...(st.view === 'map' && { map: true }),
    ...(st.final && { final: true }),
    ...(st.wheel && { wheel: true }),
    ...(st.kids && { kids: true }),
    ...(st.tint && { tint: st.tint }),
    ...(st.back && { back: st.back }),
    ...(st.text && { text: st.text }),
    ...(st.rest && { rest: +st.rest }),
    topics: st.topics,
    ...(easy.length && { easy }),
    ...(Object.keys(subs).length && { subs }),
    games,
    rewards,
  };
  if (st.openAt) Object.assign(gift, early(st));
  const packs = Object.fromEntries(
    Object.entries(st.packs).filter(([k, v]) => k !== 'tunes' && v.trim() !== listsIn(askOf(st))[k as Block]),
  );
  if (Object.keys(packs).length) gift.packs = packs;
  const more = Object.fromEntries(Object.entries(st.more).filter(([, v]) => v.length));
  if (Object.keys(more).length) gift.more = more;
  if (st.only.length) gift.only = st.only;
  if (songs.length && games.includes('tunes'))
    Object.assign(gift, {
      ownSongs: true,
      songs: songs.map((s) => ({ n: bar(s.n), hint: s.hint!.trim(), wav: s.clips![s.pick!] })),
    });
  if (st.photos.length && games.includes('jigsaw')) gift.photos = st.photos;
  if (st.pics.length && games.includes('pixel'))
    Object.assign(gift, { ownPics: st.ownPics, pics: st.pics.map((p) => ({ n: bar(p.n), img: p.img })) });
  return gift;
}

// Songs added to the ones already there. A song with the same title is kept once, and gains a clip if it had none.
export function mergeSongs(have: Song[], more: Song[]) {
  const key = (s: Song) => norm(s.n.split('|')[0]);
  for (const s of more) {
    const old = have.find((x) => key(x) === key(s));
    if (!old) have.push(s);
    else if (!old.clips && s.clips) Object.assign(old, { clips: s.clips, picks: s.picks, pick: s.pick });
  }
}
// Deep dive lines from the first version had three levels; the new scale has five.
const fiveLevels = (text: string) =>
  text
    .split('\n')
    .map((l) => {
      const i = l.search(/:\s/),
        t =
          i > 0
            ? l
                .slice(i + 1)
                .split(' / ')
                .map((x) => list(x, ','))
            : [];
      if (t.length !== 3 || t.flat().length < 5) return l;
      const [a, b, c] = t,
        gem = c.length > 1 ? c.pop() : b.pop(),
        half = Math.max(1, Math.floor(a.length / 2)),
        low = a.splice(0, half);
      if (!a.length) a.push(b.shift()!);
      return b.length ? `${l.slice(0, i)}: ${[low, a, b, c, [gem]].map((x) => x.join(', ')).join(' / ')}` : l;
    })
    .join('\n');

// Reads a creator copy, or a draft or song list from the first version of the app.
export async function readDraft(text: string, st: Draft, status: (text: string) => void = () => {}, ask?: Ask) {
  let d: any;
  try {
    d = JSON.parse(text);
  } catch (e) {
    throw Error(tr('That file can’t be read.'));
  }
  if (d?.app === 'keyhunt-draft' && d.locked) d = await openCopy(d, ask!);
  if (d?.app === 'keyhunt') throw Error(tr('That’s a finished gift. To change it, load your own copy instead.'));
  if (d?.app === 'keyhunt-draft' && d.v === 3) return { st: restored(d), text: tr('Your copy is loaded.') };
  if (d?.v !== 2 || (!Array.isArray(d.keys) && !Array.isArray(d.songs)))
    throw Error(tr('That isn’t a copy from this app.'));
  const songs: Song[] = [];
  for (const [i, s] of (d.songs || []).entries()) {
    status(tr`Reading songs, ${i + 1} of ${d.songs.length}…`);
    const [n, hint] = tipOff(s.n),
      out: Song = { n, hint, find: s.find };
    if (s.wav)
      Object.assign(out, { clips: [await fromOldWav(s.wav)], picks: [{ name: 'Saved clip', at: 0 }], pick: 0 });
    songs.push(out);
  }
  if (!d.keys) {
    mergeSongs(st.songs, songs);
    return {
      st,
      text: tr`${songs.length} songs added, ${songs.filter((s) => s.clips).length} with sound. Nothing else changed.`,
    };
  }
  const old = d.packs || {};
  return {
    st: {
      ...fresh(),
      title: d.title,
      intro: d.intro ?? '',
      theme: d.snow ? 'christmas' : 'neutral',
      off: d.off || [],
      pics: d.pics || [],
      ownPics: !!d.ownPics,
      songs,
      packs: Object.fromEntries(
        Object.entries(old as Record<string, string>).map(([k, v]) => [k, k === 'dive' ? fiveLevels(v) : v]),
      ),
      rewards: d.keys.map((k: any) => ({ ...newReward(k.need), name: k.name, text: k.key })),
      word: d.keys.find((k: any) => k.safe)?.safe || newWord(),
    },
    text: tr('Draft from the first version loaded.'),
  };
}
