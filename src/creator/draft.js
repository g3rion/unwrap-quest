import { tr, getLang } from '../shared/i18n.js';
import { newId, newKey, openCopy } from '../shared/gift.js';
import { THEMES } from '../shared/theme.js';
import { rnd } from '../shared/dom.js';
import { GAMES } from '../shared/games.js';
import { FMT, tipOff } from '../shared/questions.js';
import { norm, list } from '../shared/text.js';
import { questionsFor, DEFAULTS } from '../shared/content.js';
import { fromOldWav } from './audio.js';
const WORDS =
  'jolly candle ribbon turnip walrus pickle badger lantern goblin kettle marble otter velvet falcon hammer jacket magnet noodle oyster pepper rocket teapot violin yogurt anchor bucket cactus donkey engine feather garlic helmet island ladder napkin orange puddle rabbit walnut wizard acorn blanket copper dragon fiddle glacier harbor jungle lemon meadow nutmeg pebble'.split(
    ' ',
  );
const SLOWA =
  'latarnia ogórek mors borsuk gofry czajnik kamyk wydra wstążka sokół młotek kurtka magnes makaron ostryga pieprz rakieta skrzypce jogurt kotwica wiadro kaktus osiołek silnik piórko czosnek hełm wyspa drabina serwetka mandarynka kałuża królik orzech czarodziej żołądź kocyk miedź smok lodowiec latawiec dżungla cytryna łąka piernik kamizelka'.split(
    ' ',
  );
export const newWord = () => {
  const w = getLang() === 'pl' ? SLOWA : WORDS;
  return w[rnd(w.length)] + ' ' + w[rnd(w.length)];
};
// Recommended targets: about a third of all the points there are, a bit more with several rewards, in even steps.
// Twenty games and one reward make 700, as in the first version.
export function recommended(games, rewards) {
  const last = games * 100 * Math.min(0.5, 0.35 + 0.05 * (rewards - 1)),
    step = last >= 500 ? 50 : 10;
  return Array.from({ length: rewards }, (_, i) =>
    Math.max(10 * (i + 1), Math.round((last * (i + 1)) / rewards / step) * step),
  );
}
// Fills in the recommended points wherever the giver hasn't typed a number of their own.
export function tune(st) {
  const r = recommended(picked(st).length, st.rewards.length);
  st.rewards.forEach((x, i) => {
    if (!x.own) x.need = Math.max(r[i], st.rewards[i - 1]?.need || 0);
  });
}
export const newReward = (need = 0) => ({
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
});
export const fresh = () => ({
  app: 'keyhunt-draft',
  who: '', // the name of the person who gets it
  from: '',
  finale: '',
  guide: '',
  v: 3,
  id: newId(),
  key: newKey(),
  pen: newKey(), // the secret that lets only the giver change the gift in the online store
  online: 0, // until when it is there
  mercy: true,
  password: '',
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
  hints: 'normal',
  rest: '',
  off: [],
  packs: {},
  songs: [],
  pics: [],
  ownPics: false,
});

// What stops the gift from being saved, in plain words.
export function problems(st) {
  const e = [],
    games = picked(st),
    most = games.length * 100;
  if (!games.length) e.push(tr('Pick at least one game.'));
  if (!st.topics.length) e.push(tr('Pick at least one topic.'));
  if (!st.rewards.length) e.push(tr('Add at least one reward.'));
  st.rewards.forEach((r, i) => {
    const n = r.name.trim() || tr`Reward ${i + 1}`;
    if (r.type === 'text' && !r.text.trim()) e.push(tr`${n}: the text is empty.`);
    if (r.type === 'link' && !/^https?:\/\/\S+\.\S+/.test(r.url.trim()))
      e.push(tr`${n}: the link has to start with https://.`);
    if (r.type === 'file' && !r.data) e.push(tr`${n}: no file was added.`);
    if (!(r.need > 0)) e.push(tr`${n}: set the points.`);
    else if (i && r.need < st.rewards[i - 1].need)
      e.push(
        tr`${n}: it needs fewer points than the reward before it. The score carries over, so targets should go up.`,
      );
    else if (games.length && r.need > most * 0.8)
      e.push(
        tr`${n}: ${r.need} points is too many. ${games.length} ${games.length === 1 ? 'game gives' : 'games give'} ${most} at most, so stay under ${games.length * 80}.`,
      );
  });
  if (st.password.trim() && st.password.trim().length < 6) e.push(tr('The password needs at least six characters.'));
  // A date that was fine when the link was made may pass. Later corrections just go out without a countdown.
  if (st.openAt && st.openAt !== st.sentAt && new Date(st.openAt) < Date.now())
    e.push(tr('The opening date has already passed.'));
  if (st.word.trim() && norm(st.word).length < 4) e.push(tr('The way-out word needs at least four letters.'));
  return e;
}
// Songs with a clip. Name that tune is only in the gift when there are some.
export const ready = (st) => st.songs.filter((s) => s.clips?.[s.pick]);
export const picked = (st) =>
  Object.keys(GAMES).filter(
    (g) =>
      !st.off.includes(g) &&
      (g !== 'shell' || st.topics.includes('tech') || st.packs.shell !== undefined) &&
      (g !== 'tunes' || ready(st).length),
  );
const USES = {
  wordle: ['wordle', 'scramble', 'cipher', 'search'],
  ranks: ['ranks', 'order'],
  groups: ['groups', 'odd'],
};
// {name} in any text turns into the name, and disappears neatly when there is none.
const named = (st) => (s) =>
  s.replace(st.who.trim() ? /\{(name|imi[eę])\}/gi : /,? *\{(name|imi[eę])\}/gi, () => st.who.trim()).trim();
const early = (st) => ({
  ...(new Date(st.openAt) > Date.now() && {
    openAt: new Date(st.openAt).getTime(),
  }),
  ...(st.teaser?.trim() && { teaser: named(st)(st.teaser) }),
});
// Just enough of a gift to look at the countdown before the rest is filled in.
export const waitOnly = (st) => ({
  id: st.id,
  title: named(st)(st.title) || 'Unwrap Quest',
  theme: st.theme,
  topics: ['general'],
  games: ['odd'],
  rewards: [],
  ...early(st),
});
export function toGift(st) {
  const errors = problems(st),
    bar = (s) => list(s, '|'),
    { errors: bad, questions } = questionsFor(st.topics, st.packs, st.easy, st.subs);
  // Shell shock only has Linux questions, so it needs that topic.
  const games = picked(st);
  for (const id of Object.keys(FMT)) if ((USES[id] || [id]).some((g) => games.includes(g))) errors.push(...bad[id]);
  const songs = ready(st);
  songs.forEach((s) => bar(s.n).length || errors.push(tr('One of your songs has no title.')));
  st.pics.forEach((p) => bar(p.n).length || errors.push(tr('One of your pictures has no answer.')));
  // Word search needs six words that fit its grid.
  if (games.includes('search') && questions.wordle.filter((x) => x.w.length <= 8).length < 6)
    errors.push(tr`${tr(FMT.wordle[0])}: Word search needs six words of up to 8 letters.`);
  if (errors.length) throw Object.assign(Error(errors.join('\n')), { list: errors });
  const name = named(st),
    easy = st.topics.filter((t) => st.easy.includes(t)),
    subs = Object.fromEntries(st.topics.filter((t) => st.subs?.[t]?.length).map((t) => [t, st.subs[t]]));
  const rewards = st.rewards.map((r, i) => {
    const b = {
      id: r.id,
      name: r.name.trim() || tr`Reward ${i + 1}`,
      need: +r.need,
      type: r.type,
      ...(r.note?.trim() && { note: name(r.note) }),
      ...(r.wrap && { wrap: r.wrap }),
    };
    return r.type === 'link'
      ? { ...b, url: r.url.trim() }
      : r.type === 'file'
        ? { ...b, file: r.file, mime: r.mime, data: r.data }
        : { ...b, text: r.text.trim() };
  });
  const gift = {
    id: st.id,
    ...(st.lang !== 'en' && { lang: st.lang }),
    title: name(st.title) || 'Unwrap Quest',
    intro: name(st.intro),
    ...(st.who.trim() && { who: st.who.trim() }),
    ...(st.from.trim() && { from: st.from.trim() }),
    ...(st.finale.trim() && { finale: name(st.finale) }),
    ...(st.guide && { guide: st.guide }),
    theme: st.theme,
    word: st.word.trim(),
    mercy: st.mercy,
    level: st.level,
    hints: st.hints,
    ...(st.rest && { rest: +st.rest }),
    topics: st.topics,
    ...(easy.length && { easy }),
    ...(Object.keys(subs).length && { subs }),
    games,
    rewards,
  };
  if (st.openAt) Object.assign(gift, early(st));
  const packs = Object.fromEntries(
    Object.entries(st.packs).filter(([k, v]) => k !== 'tunes' && v.trim() !== DEFAULTS[k]),
  );
  if (Object.keys(packs).length) gift.packs = packs;
  if (songs.length && games.includes('tunes'))
    Object.assign(gift, {
      ownSongs: true,
      songs: songs.map((s) => ({ n: bar(s.n), hint: s.hint.trim(), wav: s.clips[s.pick] })),
    });
  if (st.pics.length && games.includes('pixel'))
    Object.assign(gift, { ownPics: st.ownPics, pics: st.pics.map((p) => ({ n: bar(p.n), img: p.img })) });
  return gift;
}

// Songs added to the ones already there. A song with the same title is kept once, and gains a clip if it had none.
export function mergeSongs(have, more) {
  const key = (s) => norm(s.n.split('|')[0]);
  for (const s of more) {
    const old = have.find((x) => key(x) === key(s));
    if (!old) have.push(s);
    else if (!old.clips && s.clips) Object.assign(old, { clips: s.clips, picks: s.picks, pick: s.pick });
  }
}
// Deep dive lines from the first version had three levels; the new scale has five.
const fiveLevels = (text) =>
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
      if (!a.length) a.push(b.shift());
      return b.length ? `${l.slice(0, i)}: ${[low, a, b, c, [gem]].map((x) => x.join(', ')).join(' / ')}` : l;
    })
    .join('\n');

// Reads a creator copy, or a draft or song list from the first version of the app.
export async function readDraft(text, st, status = () => {}, ask) {
  let d;
  try {
    d = JSON.parse(text);
  } catch (e) {
    throw Error(tr('That file can’t be read.'));
  }
  if (d?.app === 'keyhunt-draft' && d.locked) d = await openCopy(d, ask);
  if (d?.app === 'keyhunt') throw Error(tr('That’s a finished gift. To change it, load your own copy instead.'));
  if (d?.app === 'keyhunt-draft' && d.v === 3)
    return { st: { ...fresh(), lang: 'en', ...d }, text: tr('Your copy is loaded.') };
  if (d?.v !== 2 || (!Array.isArray(d.keys) && !Array.isArray(d.songs)))
    throw Error(tr('That isn’t a copy from this app.'));
  const songs = [];
  for (const [i, s] of (d.songs || []).entries()) {
    status(tr`Reading songs, ${i + 1} of ${d.songs.length}…`);
    const [n, hint] = tipOff(s.n),
      out = { n, hint, find: s.find };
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
      packs: Object.fromEntries(Object.entries(old).map(([k, v]) => [k, k === 'dive' ? fiveLevels(v) : v])),
      rewards: d.keys.map((k) => ({ ...newReward(k.need), name: k.name, text: k.key })),
      word: d.keys.find((k) => k.safe)?.safe || newWord(),
    },
    text: tr('Draft from the first version loaded.'),
  };
}
