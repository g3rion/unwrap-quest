import { press, solve as darken } from '../src/player/lights-rules.ts';
import { SHAPES as FIGURES, finish } from '../src/player/stroke-shapes.ts';
import { mixed, near, track, move as slip } from '../src/player/slide-rules.ts';
import { maze, steps } from '../src/player/maze-rules.ts';
import { fleet, ring } from '../src/player/ships-rules.ts';
import { riddle, solutions as answers } from '../src/player/riddle-rules.ts';
import { start as tower, next as onward, move as shifted } from '../src/player/hanoi-rules.ts';
import { deal as peaks } from '../src/player/peaks-rules.ts';
import { history } from '../src/creator/history.ts';
import { fromList, giftOf, twice } from '../src/creator/people.ts';
import { shades, light, tintOf, backOf } from '../src/shared/own.ts';
import { SAMPLES, like } from '../src/creator/samples.ts';
import { ART } from '../src/shared/art.ts';
import { stops, winding, along, reached } from '../src/player/way.ts';
import * as fortune from '../src/player/fortune-rules.ts';
import { peek, slow } from '../src/player/peek.ts';
// node test/unit.mjs
import { crossing } from '../src/player/crossing.ts';
import { COURSES, mirrored } from '../src/player/golf-rules.ts';
import { golfer } from './golfer.js';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { suggest } from '../src/creator/analyze.ts';
import { toHash, toFile, openHash, openFile, lockCopy, safeUrl, newKey, tidy } from '../src/shared/gift.ts';
import { questionsFor, DEFAULTS, ready, listsIn, SUBS } from '../src/shared/content.ts';
import { puzzle, solutions } from '../src/player/picross-puzzle.ts';
import {
  fresh,
  newReward,
  recommended,
  tune,
  basics,
  extras,
  picked,
  readDraft,
  toGift,
  restored,
  guardOf,
  forChild,
} from '../src/creator/draft.ts';
import { tr, setLang } from '../src/shared/i18n.ts';
import { formTexts } from '../src/creator/forms.ts';
import { allTexts } from '../src/creator/wishes.ts';
import { questionsOf } from '../src/shared/content.ts';
import { easter, seasonOf, quarterOf, timeOf, southern, LOOKS as YEAR, TIMES } from '../src/start/season.ts';
import { picturesOf, linesOf } from '../src/start/shapes.ts';
import { deal as dealt } from '../src/start/stage.ts';
import { STOPS, lasts } from '../src/creator/time.ts';
import pl from '../src/shared/pl.ts';
import { THEMES } from '../src/shared/theme.ts';
import { TOPICS } from '../src/shared/content.ts';
import { texts } from './texts.mjs';
import { SETS } from '../src/creator/sets.ts';
import { board, square, white, after, moves, mate } from '../src/player/chess-rules.ts';
import { make, solve } from '../src/player/sudoku-grid.ts';
import { deal, solve as solvePour } from '../src/player/pour-rules.ts';
import { push } from '../src/player/push.ts';
import { STAGES, gone } from '../src/player/glass.ts';
import { read, simpler, fix, follow, cmd } from '../src/player/match.ts';
import store, { idOf } from '../store/worker.ts';
import { shelfFor } from './shelf.mjs';
import { same, markOf, proofOf } from '../src/shared/guard.ts';
import { sealText, openText, strongWord } from '../src/shared/seal.ts';
import { squeeze, unsqueeze } from '../src/shared/bytes.ts';
import { calendar } from '../src/shared/calendar.ts';
import { steam } from '../src/shared/steam.ts';
import {
  CITIES,
  KNOWN,
  isIn,
  partOf,
  nearest,
  km,
  outline,
  shapes,
  spots,
  heart,
  land,
  view,
} from '../src/player/map.ts';
import { about, NAMES } from '../src/player/category.ts';
import { deck } from '../src/player/deck.ts';
import { others } from '../src/player/countries.ts';
import { GIVER, PLAYER } from '../src/shared/manual.ts';
import { HOW } from '../src/shared/how.ts';
import { CHANGES } from '../src/shared/levels.ts';
import * as state from '../src/player/state.ts';
import { ICON } from '../src/shared/icons.ts';
import { GAMES, GROUPS, LOOKS } from '../src/shared/games.ts';
import { FMT, parse } from '../src/shared/questions.ts';
import { norm } from '../src/shared/text.ts';

// A made-up song: silence, quiet verse, loud chorus, verse, chorus, bridge, chorus.
const sr = 32000,
  out = [];
const N = { C: 261.6, D: 293.7, E: 329.6, F: 349.2, G: 392, A: 440, B: 493.9 };
const bars = (chords, amp, sec) => {
  for (let i = 0; i < sec * sr; i++) {
    const c = chords[Math.floor(i / sr / 2) % chords.length];
    out.push(
      [...c].reduce((a, n) => a + Math.sin((2 * Math.PI * N[n] * i) / sr), 0) * amp + (Math.random() - 0.5) * amp * 0.3,
    );
  }
};
const verse = ['ACE', 'DFA', 'EGB', 'ACE', 'DFA', 'CEG', 'EGB', 'ACE'],
  chorus = ['FAC', 'GBD', 'CEG', 'ACE', 'FAC', 'CEG', 'GBD', 'CEG'];
for (let i = 0; i < sr * 1.5; i++) out.push(0);
bars(verse, 0.06, 32);
bars(chorus, 0.2, 16);
bars(['DFA', 'ACE', 'CEG', 'FAC'], 0.06, 32);
bars(chorus, 0.2, 16);
bars(['BDF', 'EGB', 'ACE', 'DFA'], 0.1, 16);
bars(chorus, 0.2, 16);
const t = performance.now(),
  s = Object.fromEntries(suggest(Float32Array.from(out), sr).map((x) => [x.name, x.at]));
console.log('suggested', s, Math.round(performance.now() - t) + ' ms');
assert.ok(Math.abs(s.Start - 1.5) < 0.2);
assert.ok(
  [33.5, 97.5, 129.5].some((x) => Math.abs((s.Chorus ?? s['Big moment']) - x) <= 2.1),
  'chorus',
);

for (const id of Object.keys(FMT))
  assert.deepEqual(parse(id, readFileSync(`data/questions/${id}.txt`, 'utf8')).errors, []);
for (const p of parse('dive', readFileSync('data/questions/dive.txt', 'utf8')).entries) {
  const seen = new Map();
  p.t.flat().forEach((a) =>
    a.forEach((x) => {
      assert.ok(norm(x) && (seen.get(norm(x)) ?? a) === a, `${p.q}: ${x}`);
      seen.set(norm(x), a);
    }),
  );
}
const flags = JSON.parse(readFileSync('data/flags.json')),
  places = JSON.parse(readFileSync('data/places.json'));
assert.equal(flags.length, 209);
for (const f of flags) assert.ok(places[f.n[0]], f.n[0]);
for (const n of ['Poland', 'Germany', 'France', 'United States of America', 'United Kingdom'])
  assert.ok(
    flags.some((f) => f.n[0] === n),
    n,
  );

const g = {
  id: 'x',
  title: 'T',
  topics: ['general'],
  games: ['wordle', 'constructor'],
  rewards: [{ id: 'a', text: 'SECRET-KEY' }],
};
const none = async () => {
    throw Error('404');
  },
  link = await toHash(g),
  key = newKey(),
  file = await toFile(g, key);
assert.deepEqual((await openHash(link, none)).games, ['wordle']);
await assert.rejects(openHash(link.slice(0, -9), none), /isn’t complete/);
assert.ok(
  !file.includes('SECRET-KEY') && !file.includes(key),
  'the uploaded file holds neither the reward nor the key',
);
assert.equal(
  (await openHash(`#f=name.${key}`, async (p) => (assert.equal(p, 'gifts/name.keyhunt'), file))).rewards[0].text,
  'SECRET-KEY',
);
await assert.rejects(
  openHash(`#f=name.${newKey()}`, async () => file),
  /don’t fit together/,
);
await assert.rejects(openHash(`#f=name.${key}`, none), /isn’t online yet/);
await assert.rejects(openHash('#f=../x.' + key, none), /isn’t complete/);
// With a password: a wrong one is asked again
for (const [hash, load] of [
  [await toHash(g, 'sesame'), none],
  [`#f=n.${key}`, async () => await toFile(g, key, 'sesame')],
]) {
  const asked = [],
    tries = ['wrong', 'sesame '];
  assert.equal((await openHash(hash, load, async (w) => (asked.push(w), tries.shift()))).title, 'T');
  assert.deepEqual(asked, [false, true]);
}
// A file that opens on its own, with and without a password. The one for the site doesn't.
assert.equal((await openFile(await toFile(g, newKey(), '', true))).title, 'T');
assert.equal((await openFile(await toFile(g, newKey(), 'sesame', true), async () => 'sesame')).title, 'T');
await assert.rejects(openFile(file), /only opens with the link/);
await assert.rejects(openFile('hello'), /isn’t a gift file/);
await assert.rejects(openFile(JSON.stringify({ app: 'keyhunt-draft' })), /Open it in the creator/);
// The giver's copy, plain and locked
{
  const st = {
      ...fresh(),
      title: 'Mine',
      rewards: [{ ...newReward(), text: 'SECRET-KEY' }],
    },
    text = await lockCopy(st, 'sesame'),
    words = ['wrong', 'sesame'];
  assert.ok(!text.includes('SECRET-KEY') && (await lockCopy(st, '')).includes('SECRET-KEY'));
  assert.equal((await readDraft(text, st, undefined, async () => words.shift())).st.rewards[0].text, 'SECRET-KEY');
  assert.equal((await readDraft(await lockCopy(st, ''), st)).st.title, 'Mine');
}
assert.equal(safeUrl('javascript:alert(1)'), null);
for (const end of ['', '.', '...', ')', '),', '”', '&fbclid=1'])
  assert.equal(tidy(`https://x/#c=ab-_.cd_-${end}`), '#c=ab-_.cd_-');
assert.equal(tidy('#g%3Dabc'), '#g=abc');
assert.equal(tidy('#create'), '');
// Every topic on its own still fills every game
// No doubles inside a topic, and every answer in Deep dive counts once
for (const id of Object.keys(FMT)) {
  const { entries, errors } = parse(id, DEFAULTS[id]);
  assert.deepEqual(errors, []);
  const seen = new Set();
  for (const e of entries) {
    assert.ok(e.topic in TOPICS, `${id}: ${e.topic}`);
    const key = e.topic + JSON.stringify(e.w ?? e.q ?? e.n);
    assert.ok(id === 'ranks' || !seen.has(key), `${id} twice: ${key}`);
    seen.add(key);
    if (id === 'quick') assert.equal(new Set(e.a.map(norm)).size, 4, e.q);
    if (id === 'groups') assert.equal(new Set(e.t.map(norm)).size, 4, e.n);
    if (id === 'dive') {
      const all = e.t.flatMap((x) => x.flatMap((a) => [...new Set(a.map(norm))])),
        twice = all.filter((x, i) => all.indexOf(x) !== i);
      assert.deepEqual(twice, [], e.q);
    }
  }
}
// A topic known a little leaves out the hard entries
assert.ok(
  questionsFor(['gaming'], {}, ['gaming']).questions.quick.every((e) => !e.hard) &&
    questionsFor(['gaming']).questions.quick.some((e) => e.hard),
);
// Deep dive takes an answer that says more than the list does, but not one that only sounds alike
{
  const dive = parse('dive', readFileSync('data/questions/dive.txt', 'utf8')).entries,
    ask = (start, g) => {
      const p = dive.find((x) => x.q.startsWith(start));
      assert.ok(p, start);
      return simpler(g, p.t.flat(), p.q)?.e[0];
    };
  for (const [q, g, want] of [
    ['Name an animal that lives in the sea', 'sakura shrimp', 'Shrimp'],
    ['Name an animal that lives in the sea', 'giant pacific octopus', 'Octopus'],
    ['Name an animal that lives in the sea', 'great white shark', 'Shark'],
    ['Name an animal that lives in the sea', 'sakura shrimps', 'Shrimp'],
    ['Name a vegetable', 'baby carrots', 'Carrot'],
    ['Name a tree', 'japanese red maple', 'Maple'],
    ['Name a piece of furniture', 'wooden kitchen table', 'Table'],
    ['Name a vegetable', 'sweet potato', undefined],
    ['Name an animal that lives in the sea', 'prairie dog', undefined],
    ['Name a country whose English name starts with the letter M', 'New Mexico', undefined],
    ['Name a feature film made by Pixar', 'The Fast Cars', undefined],
    ['Name a tree', 'oak table', undefined],
    ['Name a tree', 'an oak tree', 'Oak'],
    ['Name an animal that lives in the sea', 'mako', 'Shark'],
    ['Name an animal that lives in the sea', 'shortfin mako shark', 'Shark'],
    ['Name a piece of clothing', 'stetson', 'Hat'],
    ['Name a piece of clothing', 'red corduroys', 'Trousers'],
    ['Name an ingredient', 'ham with cheese', 'Ham'],
    ['Name an ingredient', 'fresh habanero', 'Jalapeños'],
    ['Name a fashion or sportswear brand', 'Nike Air Max', 'Nike'],
    ['Name a car brand', 'Toyota Corolla', 'Toyota'],
    ['Name a kind of cheese', 'edam cheese', 'Edam'],
    ['Name somebody you could meet in a castle', 'evil court jester', 'Jester'],
    ['Name a type of cyberattack', 'WannaCry', 'Ransomware'],
    ['Name a strength exercise', 'heavy barbell squat', 'Squat'],
    ['Name a character from Breaking Bad', 'Walter White', 'Walter'],
    ['Name a great or smaller noble house', 'House Stark', 'Stark'],
    ['Name a composer', 'Wolfgang Amadeus Mozart', 'Mozart'],
    ['Name a creature from any myth', 'flying purple unicorn', 'Unicorn'],
  ])
    assert.equal(ask(q, g), want, `${g} for “${q}”`);
}
// In the other games the right answer counts when it stands inside a longer one
assert.ok(read('golden key', ['Key'], []).ok && read('some keys', ['Key'], []).ok);
assert.ok(read('Harry Potter and the Goblet of Fire', ['Harry Potter'], []).ok);
assert.ok(!read('monkey', ['Key'], []).ok && !read('hot dog', ['Dog'], []).ok);
assert.ok(!read('northern Ireland', ['Ireland'], [], false).ok);
// A small file that unpacks into something huge is refused, and a suggested password is strong and always different.
{
  const zeros = await squeeze(new Uint8Array(3e6));
  assert.equal((await unsqueeze(zeros)).length, 3e6);
  await assert.rejects(unsqueeze(zeros, 1e6), /too big/);
  const words = Array.from({ length: 50 }, strongWord);
  assert.ok(words.every((w) => /^[a-hjkmnp-z2-9]{4}(-[a-hjkmnp-z2-9]{4}){2}$/.test(w)));
  assert.equal(new Set(words).size, 50);
}
// The online store: only the giver can change a gift, only sealed gifts get in, and it can't be filled up
{
  const shelf = shelfFor('https://here.example'),
    { env } = shelf,
    pen = newKey(),
    id = await idOf(pen),
    key = newKey(),
    gift = { id: 'a', games: ['quick'], topics: [], rewards: [{ text: 'SECRET-KEY' }] },
    text = await toFile(gift, key),
    ask = (method, body, headers = {}, path = '/' + id) =>
      store.fetch(
        new Request('https://store.example' + path, {
          method,
          body,
          headers: {
            origin: env.SITES,
            'x-pen': pen,
            ...(body && { 'content-length': String(body.length) }),
            ...headers,
          },
        }),
        env,
      ),
    now = Date.now() / 1000,
    days = async (r) => Math.round(((await r.json()).until - now) / 86400);
  assert.equal((await ask('GET')).status, 404);
  assert.equal(await days(await ask('PUT', text)), 90);
  assert.equal(await days(await ask('PUT', text, { 'x-opens': String(now + 30 * 86400) })), 120, 'opening date');
  assert.equal(await days(await ask('PUT', text, { 'x-opens': '99999999999' })), 500);
  assert.equal((await ask('PUT', text, { 'x-pen': newKey() })).status, 403, 'somebody else');
  assert.equal((await ask('DELETE', null, { 'x-pen': newKey() })).status, 403, 'somebody else');
  assert.equal((await ask('PUT', text, { origin: 'https://other.example' })).status, 403);
  assert.equal((await ask('PUT', '<html>')).status, 415);
  assert.equal((await ask('PUT', await toFile(gift, key, '', true))).status, 415, 'a file with its key inside');
  assert.equal((await ask('PUT', text, { 'content-length': String(26 * 1024 * 1024) })).status, 413);
  assert.equal((await ask('PUT', text, {}, '/../x')).status, 404);
  const load = async (url) => {
    const r = await store.fetch(new Request(url), env);
    if (!r.ok) throw Error(String(r.status));
    return r.text();
  };
  assert.equal((await openHash(`#c=${id}.${key}`, load)).rewards[0].text, 'SECRET-KEY');
  // The way back: opened once, a sealed answer, and only the giver can read them
  const back = (method, part, body, headers) => ask(method, body, headers, `/${id}/${part}`);
  const told = async () => (await back('GET', 'news')).json();
  assert.deepEqual(await told(), { open: 0, thanks: '', wrong: 0 });
  assert.equal((await back('POST', 'open')).status, 200);
  const { open } = await told();
  assert.ok(Math.abs(open - now) < 5);
  env.GIFT.open(id).storage.data.set('open', 5);
  await back('POST', 'open');
  assert.equal((await told()).open, 5, 'the first time counts');
  assert.equal((await back('PUT', 'thanks', 'Thank you!')).status, 415, 'only sealed');
  assert.equal((await back('PUT', 'thanks', await sealText(key, 'x'.repeat(12000)))).status, 413);
  assert.equal((await back('PUT', 'thanks', await sealText(key, 'Dziękuję!'))).status, 200);
  assert.equal(await openText(key, (await told()).thanks), 'Dziękuję!');
  assert.equal((await back('GET', 'news', null, { 'x-pen': newKey() })).status, 403, 'somebody else');
  assert.equal((await back('POST', 'open', null, { origin: 'https://other.example' })).status, 403);
  assert.equal((await back('GET', 'thanks')).status, 405);
  assert.equal((await ask('POST', null, {}, `/${'a'.repeat(22)}/open`)).status, 404, 'no such gift');
  const MB = 1024 * 1024;
  // Bigger than one part, and then smaller again
  const large = text.slice(0, -2) + 'A'.repeat(2.5 * MB) + text.slice(-2);
  assert.equal((await ask('PUT', large)).status, 200);
  assert.equal(await (await ask('GET')).text(), large);
  assert.equal((await ask('PUT', text)).status, 200);
  assert.equal(await (await ask('GET')).text(), text);
  assert.ok(!env.GIFT.open(id).storage.data.has('part1'), 'nothing is left of the bigger one');
  shelf.fill(1000 * MB);
  assert.equal((await ask('PUT', text)).status, 507, 'too much in one day');
  shelf.fill(1000 * MB, { at: now - 2 * 86400 });
  assert.equal((await ask('PUT', text)).status, 200);
  shelf.fill(4500 * MB, { at: now - 2 * 86400 });
  assert.equal((await ask('PUT', text)).status, 507, 'no room at all');
  shelf.fill(4500 * MB, { until: now - 60 });
  assert.equal((await ask('PUT', text)).status, 200, 'a gift past its last day takes no room');
  const mine = [...env.SHELF.open('all').storage.data.values()].find((x) => x.who).who;
  shelf.fill(300 * MB, { who: mine });
  assert.equal((await ask('PUT', text)).status, 507, 'one connection fills the store');
  assert.equal((await ask('PUT', text, { 'cf-connecting-ip': '1.2.3.4' })).status, 200, 'others still can');
  assert.ok(!JSON.stringify([...env.SHELF.open('all').storage.data]).includes('1.2.3.4'), 'the address is kept');
  shelf.empty();
  assert.equal((await ask('DELETE')).status, 200);
  assert.equal(env.GIFT.open(id).storage.data.size, 0, 'the answers go with the gift');
  assert.ok(!env.SHELF.open('all').storage.data.has(id));
  await assert.rejects(openHash(`#c=${id}.${key}`, load), (e) => e.stored && e.missing === id);
  assert.equal((await ask('OPTIONS')).headers.get('access-control-allow-origin'), env.SITES);
  // A question first. The store gives nothing away without the right answer, and after ten wrong ones not even then.
  {
    const word = same('Żółta Łódź 12'),
      guard = { 'x-mark': await markOf(key, word), 'x-ask': await sealText(key, '{"q":"Which boat?","pin":0}') },
      locked = await toFile(gift, key, word),
      read = async (url, headers) => {
        const r = await store.fetch(new Request(url, { headers }), env);
        if (!r.ok) throw Object.assign(Error(String(r.status)), { body: await r.text() });
        return r.text();
      },
      link = `#c=${id}.${key}`,
      seen = [],
      says = (...words) => {
        seen.length = 0;
        return async (wrong, about) => (seen.push([wrong, about.q, about.left]), words.shift());
      };
    assert.equal(word, 'zoltalodz12');
    assert.equal((await ask('PUT', locked, { ...guard, 'x-ask': 'Which boat?' })).status, 415, 'the store reads it');
    assert.equal((await (await ask('PUT', locked, guard)).json()).guard, true);
    assert.ok(!shelf.texts().some((t) => t.includes('boat') || t.includes(word)), 'the store knows the question');
    const first = await ask('GET');
    assert.equal(first.status, 401);
    assert.ok(!(await first.text()).includes('keyhunt'), 'the gift got out');
    assert.equal((await told()).wrong, 0, 'only looking is not a try');
    assert.equal((await openHash(link, read, says('red', 'żółta łódź  12'))).rewards[0].text, 'SECRET-KEY');
    assert.deepEqual(seen, [
      [false, 'Which boat?', 10],
      [true, 'Which boat?', 9],
    ]);
    assert.equal((await told()).wrong, 1);
    // Many guesses at the same moment count one by one.
    const many = await Promise.all(Array.from({ length: 30 }, () => ask('GET', null, { 'x-proof': 'guess' })));
    assert.equal(many.filter((r) => r.status === 401).length, 8);
    assert.equal((await told()).wrong, 10);
    await assert.rejects(openHash(link, read, says('żółta łódź 12')), /has locked itself/);
    const proof = { 'x-proof': await proofOf(key, word) };
    assert.equal((await ask('GET', null, proof)).status, 423);
    assert.equal((await ask('POST', null, { 'x-pen': newKey() }, `/${id}/again`)).status, 403);
    assert.equal((await ask('POST', null, {}, `/${id}/again`)).status, 200);
    assert.equal((await ask('GET', null, proof)).status, 200);
    // Somebody with a wrong key can't even read the question.
    await assert.rejects(openHash(`#c=${id}.${newKey()}`, read, says('x')), /don’t fit together/);
    // Sent again without a question
    await ask('PUT', text);
    assert.equal((await ask('GET')).status, 200);
  }
  // On its last day a gift deletes itself.
  await ask('PUT', text);
  assert.equal(Math.round((env.GIFT.open(id).storage.at / 1000 - now) / 86400), 90);
  await env.GIFT.open(id).alarm();
  assert.equal((await ask('GET')).status, 404);
  assert.deepEqual(shelf.ids(), []);
  // A gift from before 0.11.1, when they were in Workers KV
  const old = new Map([
    [id, { value: new TextEncoder().encode(text).buffer, metadata: { until: Math.floor(now) + 40 * 86400 } }],
    [id + '/open', { value: '7' }],
  ]);
  env.GIFTS = {
    get: async (k) => old.get(k)?.value ?? null,
    getWithMetadata: async (k) => ({ value: null, metadata: null, ...old.get(k) }),
    delete: async (k) => void old.delete(k),
  };
  assert.equal(await (await ask('GET')).text(), text);
  assert.equal(Math.round((env.GIFT.open(id).storage.at / 1000 - now) / 86400), 40, 'it keeps its last day');
  assert.equal((await told()).open, 7);
  assert.equal((await ask('DELETE')).status, 200);
  assert.equal((await ask('GET')).status, 404);
}
// Typing: one letter too many is one mistake, and the rest still counts as right
{
  const text = 'the cat sat on the mat.',
    typed = (v) => {
      const f = follow(v, text);
      return [f.at, f.wrong];
    };
  assert.deepEqual(typed('the cat'), [7, 0]);
  assert.deepEqual(typed('thee cat sat on the mat.'), [23, 1]);
  assert.deepEqual(typed('the ct sat on the mat.'), [23, 1]);
  assert.deepEqual(typed('the cta sat on the mat.'), [23, 1]);
  assert.deepEqual(typed('the bat zat on the mat.'), [23, 2]);
  assert.ok(follow('thee cat', text).marks.every(Boolean));
}
// Short and Polish names of countries
{
  const say = (g) => fix(g, others(flags.map((f) => f.n)))?.e[0];
  for (const [g, want] of [
    ['salvador', 'El Salvador'],
    ['Salwador', 'El Salvador'],
    ['Niemcy', 'Germany'],
    ['Emirates', 'United Arab Emirates'],
    ['Papua', 'Papua New Guinea'],
    ['Lucia', 'Saint Lucia'],
    ['Czechy', 'Czechia'],
    ['Dominika', 'Dominica'],
    ['Dominikana', 'Dominican Republic'],
    ['Republic', undefined],
    ['Saint', undefined],
  ])
    assert.equal(say(g), want, g);
}
// The player's manual keeps the secrets
assert.doesNotMatch(JSON.stringify(PLAYER), /way out|double|secret|word|slowly|landscape|wake|asleep/i);
// The hits in the landscape: a hundredth of the last reward each, never less than a point, and the tab that has more wins
{
  const store = {},
    had = globalThis.localStorage;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    writable: true,
    value: { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = v) },
  });
  const gift = (...need) => ({
    id: 'hits' + need,
    topics: ['world'],
    games: ['snake', 'mines'],
    rewards: need.map((n, i) => ({ id: 'r' + i, need: n })),
  });
  state.open(gift(600, 1500));
  assert.equal(state.total(), 0);
  state.S.best.snake = 40;
  state.S.toys = 2;
  assert.deepEqual([state.HITS, state.hit(), state.total()], [5, 15, 70]);
  store['keyhunt-hits600,1500'] = JSON.stringify({ ...state.S, toys: 4, best: {} });
  state.save();
  assert.equal(state.S.toys, 4);
  state.reset();
  assert.equal(state.total(), 0);
  state.open(gift(20));
  assert.equal(state.hit(), 1);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, writable: true, value: had });
}
assert.deepEqual(Object.keys(HOW).sort(), Object.keys(GAMES).sort());
assert.deepEqual(Object.keys(CHANGES).sort(), Object.keys(GAMES).sort());
// Every game is in one group, and every game and topic has an icon
assert.deepEqual(
  Object.values(GROUPS)
    .flatMap((g) => g[1])
    .sort(),
  Object.keys(GAMES).sort(),
);
for (const id of [...Object.keys(GAMES), 'cable-garden', 'cable-lights']) assert.ok(id === 'tunes' || ICON[id], id);
for (const id of Object.keys(TOPICS)) assert.ok(['general', 'gaming'].includes(id) || ICON['t-' + id], id);
for (const topic of Object.keys(TOPICS)) {
  const { questions: q } = questionsFor([topic]);
  assert.ok(
    q.dive.length >= 5 &&
      q.groups.length >= 8 &&
      q.quick.length >= 10 &&
      q.clues.length >= 2 &&
      q.emoji.length >= 5 &&
      q.ranks.length &&
      q.pixel.length &&
      q.tunes.length,
    topic,
  );
  assert.ok(
    q.wordle.filter((w) => w.w.length === 5).length >= 5 && q.wordle.filter((w) => w.w.length <= 8).length >= 12,
    topic,
  );
}
// No prompt stands in two topics, or one gift could ask it twice and pay differently.
{
  const all = parse('dive', DEFAULTS.dive).entries.map((d) => d.q);
  assert.deepEqual(
    all.filter((q, i) => all.indexOf(q) < i),
    [],
  );
}
// The Polish questions: every topic has enough of its own, and nothing is left in English by mistake.
await ready('pl');
{
  const lists = listsIn('pl');
  // The crossword asks for a word by its hint, so every word has one.
  for (const l of [DEFAULTS, lists])
    assert.deepEqual(
      parse('wordle', l.wordle)
        .entries.filter((e) => !e.hint)
        .map((e) => e.w),
      [],
    );
  for (const id of Object.keys(FMT)) assert.deepEqual(parse(id, lists[id]).errors, [], 'pl/' + id);
  for (const id of ['wordle', 'dive', 'groups', 'ranks', 'emoji', 'clues', 'quick', 'pixel'])
    assert.notEqual(lists[id], DEFAULTS[id], id);
  for (const topic of Object.keys(TOPICS)) {
    const { questions: q, errors } = questionsFor([topic], {}, [], {}, 'pl'),
      own = (id) => q[id].filter((e) => e.topic === topic).length;
    assert.ok(
      Object.values(errors).every((e) => !e.length),
      topic,
    );
    assert.ok(own('dive') >= 3 && own('emoji') >= 5 && own('clues') >= 4 && own('groups') >= 4, 'pl/' + topic);
    assert.ok(own('quick') >= 9 && q.wordle.filter((w) => w.w.length === 5).length >= 5, 'pl/' + topic);
  }
  assert.equal(
    new Set(parse('dive', lists.dive).entries.map((d) => d.q)).size,
    parse('dive', lists.dive).entries.length,
  );
  // No answer in two tiers of the same prompt
  for (const d of parse('dive', lists.dive).entries) {
    const seen = new Map();
    d.t.forEach((tier, i) =>
      tier.flat().forEach((x) => {
        assert.ok((seen.get(norm(x)) ?? i) === i, `${d.q}: ${x}`);
        seen.set(norm(x), i);
      }),
    );
  }
}
// Polish answers: no Polish letters needed, any ending, and the plain word for a longer one
state.open({ id: 'p', topics: ['general'], games: [], rewards: [], ask: 'pl' }, { preview: true });
await state.load();
{
  const l = [['kot'], ['pies'], ['żółw'], ['ser', 'mozzarella'], ['sowa']];
  for (const [g, n] of [
    ['koty', 'kot'],
    ['Kotów', 'kot'],
    ['zolw', 'żółw'],
    ['ser żółty', 'ser'],
    ['żółty ser', 'ser'],
    ['sowy', 'sowa'],
  ])
    assert.equal((fix(g, l) || simpler(g, l))?.e[0], n, g);
  assert.ok(!fix('krokodyl', l) && !simpler('krokodyl', l));
}
// Every part of a topic has questions of its own for the big games, and a gift narrowed to it starts with those.
for (const [topic, parts] of Object.entries(SUBS))
  for (const sub of Object.keys(parts)) {
    const { questions: q } = questionsFor([topic], {}, [topic], {
        [topic]: [sub],
      }),
      own = (id) => q[id].filter((e) => e.sub === sub).length;
    assert.ok(own('quick') >= 9 && own('groups') >= 3 && own('clues') >= 2 && own('emoji') >= 2, `${topic}/${sub}`);
    assert.ok(own('dive') >= 1 && own('wordle') >= 5, `${topic}/${sub}`);
    assert.ok(q.dive.length >= 5 && q.groups.length >= 8 && q.quick.length >= 10 && q.ranks.length, sub);
  }
for (const id of Object.keys(FMT))
  for (const e of parse(id, DEFAULTS[id]).entries) assert.ok(!e.sub || e.sub in SUBS[e.topic], e.sub);
{
  const st = fresh();
  st.rewards[0].text = 'x';
  st.topics = ['myths'];
  st.subs = { myths: ['norse'], films: ['bond'] };
  Object.assign(st, { who: 'Ola', teaser: 'For {name}', openAt: '2099-01-01T10:00', rest: '0' });
  setLang('en');
  tune(st);
  const g = toGift(st);
  assert.deepEqual([g.subs, g.teaser, g.rest], [{ myths: ['norse'] }, 'For Ola', 0]);
  assert.ok(g.openAt > Date.now());
}
// A list of people: every gift has its own name, key and address, and the rest is the same.
{
  const st = fresh();
  Object.assign(st, { tint: '#4dd0e1', back: 'data:image/png;base64,AAAA', text: 1 });
  st.rewards = [
    { ...newReward(10), type: 'coupon', text: 'A hug' },
    { ...newReward(20), text: 'COMMON' },
  ];
  st.people = fromList('Ann; KEY-A\r\nBen\tKEY-B\n\nCleo: https://example.com/a\nDan');
  assert.deepEqual(
    st.people.map((p) => [p.who, p.what]),
    [
      ['Ann', 'KEY-A'],
      ['Ben', 'KEY-B'],
      ['Cleo', 'https://example.com/a'],
      ['Dan', ''],
    ],
  );
  const all = st.people.map((p) => toGift(giftOf(st, p)));
  assert.deepEqual(
    all.map((g) => [g.who, g.rewards[0].text, g.rewards[1].text]),
    [
      ['Ann', 'A hug', 'KEY-A'],
      ['Ben', 'A hug', 'KEY-B'],
      ['Cleo', 'A hug', 'https://example.com/a'],
      ['Dan', 'A hug', 'COMMON'],
    ],
  );
  assert.equal(new Set(all.map((g) => g.id)).size, 4);
  assert.deepEqual([all[0].tint, all[0].text], ['#4dd0e1', 1]);
  assert.equal(twice(fromList('a;1\nb;2\nc;1')).size, 1);
}
// A colour of one's own is changed until letters can be read, and nothing but a colour gets in.
for (const c of ['#000000', '#1a1aff', '#ff0000', '#ffffff', '#4dd0e1']) {
  const { hot, ink } = shades(c),
    l = (x) => light([1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)));
  assert.ok((l(hot) + 0.05) / (light([35, 23, 2]) + 0.05) >= 4.5, 'dark letters on ' + hot);
  assert.ok((light([246, 243, 236]) + 0.05) / (l(ink) + 0.05) >= 4.5, ink + ' on paper');
}
assert.deepEqual([tintOf({ tint: 'red;}' }), backOf({ back: 'https://example.com/a.png' })], ['', '']);
// Undo gives back every step and leaves alone what belongs to the sending.
{
  const st = fresh(),
    past = history();
  st.title = 'one';
  past.start(st);
  st.title = 'two';
  past.note(st, 1);
  past.note(st, 1);
  st.rewards.push(newReward());
  past.note(st, 0);
  st.online = 5;
  assert.equal(past.undo(st).step, 0);
  assert.deepEqual([st.rewards.length, st.title, st.online], [1, 'two', 5]);
  assert.equal(past.undo(st).step, 1);
  assert.equal(past.undo(st), undefined);
  assert.equal(st.title, 'one');
  past.redo(st);
  past.redo(st);
  assert.deepEqual([st.rewards.length, st.title, past.can()], [2, 'two', [true, false]]);
}
// Everything sent from an older version still opens. These files are never made anew: a new version may add its own.
for (const f of readdirSync('test').filter((f) => f.startsWith('sent-'))) {
  const x = JSON.parse(readFileSync('test/' + f, 'utf8')),
    word = async () => x.password,
    never = () => assert.fail('no password here');
  for (const g of [
    x.link && (await openHash(x.link, never, never)),
    x.locked && (await openHash(x.locked, never, word)),
    x.file && (await openFile(x.file, never)),
    x.lockedFile && (await openFile(x.lockedFile, word)),
    x.site && (await openHash(x.site.hash, async () => x.site.text, never)),
    x.store && (await openHash(x.store.hash, async () => x.store.text, never)),
  ].filter(Boolean)) {
    assert.deepEqual(
      [g.title, g.rewards[0].text, g.rewards[1].url],
      ['From 0.1', 'AAAA-BBBB', 'https://example.com/'],
      f,
    );
    state.open(g, { preview: true });
    assert.ok(state.P.quick.length >= 10 && state.rest() === 60 && g.topics.every((t) => t in TOPICS), f);
    assert.ok(g.games.length > 30, 'a game was renamed or removed');
    // Gifts from before 0.12 have one level for everything, and their games stay as they were.
    if (!g.levels) assert.equal(state.by('pairs', 1, 2, 3), 2, f);
    else assert.deepEqual([state.by('pairs', 1, 2, 3), state.by('crit', 1, 2, 3)], [3, 1], f);
    // Since 0.13 a reward can be one of several boxes or open for a task, which never stands in the line of points.
    if (g.wheel) {
      assert.deepEqual([g.rewards.length - state.line().length, g.rewards.at(-2).boxes.length], [1, 2], f);
      state.S.best = Object.fromEntries(g.games.slice(0, 4).map((id) => [id, 1]));
      assert.equal(state.ready(g.rewards.at(-1)), false, f);
      state.S.best[g.games[4]] = 1;
      assert.deepEqual([state.ready(g.rewards.at(-1)), state.next() === g.rewards[0]], [true, true], f);
    }
    // Since 0.14 short notes can lie on the way.
    if (g.notes) assert.deepEqual([g.from, g.notes.length, g.notes[1]], ['Ala', 2, 'Nearly there'], f);
    // Gifts from before 0.6 keep their English questions.
    assert.equal(
      state.P.dive.some((d) => d.q.startsWith('Wymień')),
      g.ask === 'pl',
      f,
    );
  }
  for (const c of [x.copy, x.lockedCopy].filter(Boolean)) {
    const { st } = await readDraft(c, fresh(), undefined, word);
    assert.equal(toGift(st).rewards[0].text, 'AAAA-BBBB', f);
  }
}
// The wheel of fortune: every gift with two games or more has a turn, and all turns together stay near a twentieth of what the
// last reward needs, whatever the number of games and rewards.
for (const n of [2, 3, 5, 8, 12, 20, 30, 58])
  for (const k of [1, 3, 10]) {
    const st = fresh(),
      ids = Object.keys(GAMES).slice(0, n);
    st.off = Object.keys(GAMES).slice(n);
    st.rewards = Array.from({ length: k }, () => ({ ...newReward(), text: 'X' }));
    tune(st);
    const g = { ...toGift({ ...st, songs: [] }), games: ids };
    state.open(g, { preview: true });
    assert.equal(fortune.turns(), 0);
    state.S.best = Object.fromEntries(ids.map((id) => [id, 1]));
    const turns = fortune.turns(),
      won = fortune.prizes().map((p) => p.n || 0),
      all = (won.reduce((a, b) => a + b) / 8) * turns,
      last = g.rewards.at(-1).need;
    assert.ok(turns >= 1 && turns <= 11, `${n} games: ${turns} turns`);
    assert.ok(all <= Math.max(4 * turns, last * 0.06), `${n} games, ${k} rewards: ${all} of ${last}`);
    assert.ok(new Set(won.filter(Boolean)).size === 3, won.join());
  }
// A level for each game: the gift holds one for all of them and the exceptions, and the hard questions follow it
{
  const st = fresh();
  st.rewards[0].text = 'X';
  Object.assign(st, {
    level: 'hard',
    levels: { crit: 'easy', mines: 'hard' },
    topics: ['tech'],
    subs: { tech: ['ai'] },
  });
  tune(st);
  const g = toGift(st);
  assert.deepEqual([g.level, g.levels], ['hard', { crit: 'easy' }]);
  state.open(g, { preview: true });
  assert.deepEqual([state.levelOf('crit'), state.levelOf('quick')], ['easy', 'hard']);
}
// The glass before the opening date only ever loses pieces
{
  let was = -1;
  for (let s = 20 * 86400; s >= 0; s -= s > 7200 ? 600 : 1) {
    assert.ok(gone(s) >= was && gone(s) <= 1, String(s));
    was = gone(s);
  }
  assert.equal(gone(0), 1);
}
// Recommended points follow the number of games, for every number of games and up to thirty rewards
setLang('en');
const ids = Object.keys(GAMES);
for (let n = 1; n <= ids.length; n++)
  for (const k of [1, 2, 3, 4, 5, 6, 10, 12, 20, 30]) {
    const st = fresh();
    st.off = ids.slice(n);
    st.rewards = Array.from({ length: k }, () => ({ ...newReward(), text: 'x' }));
    tune(st);
    const need = st.rewards.map((r) => r.need);
    assert.deepEqual(basics(st), [], `${n} games, ${k} rewards: ${need}`);
    assert.ok(
      need[0] >= 1 && need.at(-1) <= n * 55 && need.every((x, i) => !i || x > need[i - 1]),
      `${n}, ${k}: ${need}`,
    );
  }
{
  const st = fresh();
  setLang('en');
  tune(st);
  assert.equal(st.rewards[0].need, 1900);
  st.off = ids.slice(20);
  setLang('en');
  tune(st);
  assert.equal(st.rewards[0].need, 650);
  // A number the giver typed stays, and the ones after it never fall below it.
  st.rewards = [{ ...newReward(), need: 800, own: true }, newReward()];
  setLang('en');
  tune(st);
  assert.equal(st.rewards[0].need, 800);
  assert.ok(st.rewards[1].need >= 800);
  console.log(
    'recommended for 5, 10, 20 and 27 games:',
    [5, 10, 20, 27].map((n) => recommended(n, 3).join('/')).join('  '),
  );
}
for (const [n, on] of Object.entries(SETS))
  assert.ok(
    on.every((id) => GAMES[id]),
    n,
  );
// Chess rules against the move counts of a full chess library, and every solution really mates
const LAST = JSON.parse(readFileSync('test/chess-moves.json'));
for (const l of readFileSync('data/chess.txt', 'utf8').trim().split('\n')) {
  const [fen, key, reply, mates] = l.split(' '),
    go = (b, m) => after(b, square(m), square(m.slice(2)));
  let b = board(fen);
  // The library counts a promotion four times
  const n = b.reduce(
    (a, p, i) => a + (white(p) ? moves(b, i).reduce((s, t) => s + (p === 'P' && t < 8 ? 4 : 1), 0) : 0),
    0,
  );
  assert.equal(n, LAST[fen], fen);
  b = go(b, key);
  if (reply) {
    b = go(b, reply);
    for (const m of mates.split(',')) assert.ok(mate(go(b, m), false), l);
  } else assert.ok(mate(b, false), l);
}
for (const k of [22, 17, 13]) {
  const { g, full } = make(k);
  assert.equal(solve([...g]), 1);
  assert.ok(full.every(Boolean) && g.filter(Boolean).length < k + 4);
}
for (const k of [4, 5, 6]) for (let i = 0; i < 20; i++) assert.ok(solvePour(deal(k)));
assert.deepEqual(push([2, 2, 2, 2]), [4, 4, 0, 0]);
assert.deepEqual(push([4, 0, 2, 2]), [4, 4, 0, 0]);
const t1 = performance.now();
for (let i = 0; i < 100; i++) {
  const p = puzzle();
  assert.equal(solutions(p.rows, p.cols), 1);
}
console.log('100 picture puzzles', Math.round(performance.now() - t1) + ' ms');
// Every text has its Polish version, and no version is left over
const all = texts();
for (const x of [
  ...Object.values(NAMES),
  ...Object.values(GAMES).flat(),
  ...Object.values(GROUPS).map((g) => g[0]),
  ...Object.values(THEMES).flatMap((x) => [x.name, x.title, x.intro]),
  ...Object.values(LOOKS).flatMap((l) => Object.values(l).flat()),
  ...Object.values(HOW).flat(),
  ...Object.values(CHANGES),
  ...[...GIVER, ...PLAYER].flatMap((x) => x.slice(0, 2)),
  ...Object.values(TOPICS),
  ...Object.values(SUBS).flatMap((x) => Object.values(x)),
  ...STAGES.map((x) => x[2]).filter(Boolean),
  ...Object.values(FMT).flatMap((f) => f.slice(0, 2)),
  ...Object.keys(SETS),
  ...formTexts.filter(Boolean),
  ...allTexts,
  ...STOPS.map((x) => x[1]),
  ...[
    'Start',
    'Chorus',
    'Big moment',
    'Saved clip',
    'My choice',
    'Worth ',
    'Score ',
    'Questions and music',
    'Safety',
    'Send',
  ],
])
  all.add(x);
for (const s of Object.values(SAMPLES))
  for (const x of [
    ...(s.name ? [s.name, s.about] : []),
    s.title,
    s.intro,
    s.finale,
    ...s.rewards.map((r) => r.name),
    ...s.inside.map((r) => r.text).filter((t) => t && !t.startsWith('DEMO')),
  ])
    all.add(x);
// The same in both languages
for (const x of ['ROT13', 'Base64']) all.delete(x);
assert.deepEqual(
  [...all].filter((k) => !(k in pl)),
  [],
  'not translated',
);
assert.deepEqual(
  Object.keys(pl).filter((k) => !all.has(k) && !(k in ART)),
  [],
  'no longer used',
);
// Capitals at the start don't matter in Shell shock, and flags can stand in any order.
for (const x of ['Ctrl+C', 'ctrl+c', 'CTRL+C', ' ctrl+C ']) assert.equal(cmd(x), cmd('Ctrl+C'), x);
assert.equal(cmd('Sudo  ls -al'), cmd('ls -la'));
assert.equal(cmd('zQ'), cmd('ZQ'));
assert.notEqual(cmd('ls -A'), cmd('ls -a'));
// Steam keys: three groups of five, or five groups where the reward says Steam
assert.match(steam({ text: 'Key: abcde-12345-FGHIJ' }), /key=ABCDE-12345-FGHIJ$/);
assert.ok(steam({ text: 'AAAAA-BBBBB-CCCCC-DDDDD-EEEEE', name: 'Steam game' }));
for (const text of ['AAAAA-BBBBB-CCCCC-DDDDD-EEEEE', 'AAAA-BBBB-CCCC', 'AAAAA-BBBBB-CCCCC AAAAA-BBBBB-DDDDD', 'hello'])
  assert.equal(steam({ text }), null, text);
{
  const c = calendar({
    id: 'a',
    title: 'Otwórz: „Święta”, a, b; ' + 'ż'.repeat(60),
    at: Date.UTC(2027, 0, 2, 17),
    url: 'https://x.y/#g=1',
  });
  assert.match(c, /\r\nDTSTART:20270102T170000Z\r\nDTEND:20270102T173000Z\r\n/);
  assert.match(c.replace(/\r\n /g, ''), /SUMMARY:Otwórz: „Święta”\\, a\\, b\\; ż{60}\r\n/);
  assert.ok(c.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75));
}
const slots = (s) => [...new Set(s.match(/\{\d\}/g))].sort().join();
for (const [k, v] of Object.entries(pl)) if (typeof v === 'string') assert.equal(slots(v), slots(k), k);
setLang('pl');
assert.deepEqual(
  [1, 2, 5, 12, 22, 25].map((n) => tr`${n} points to go.`),
  [
    'Do nagrody brakuje 1 punkt.',
    'Do nagrody brakują 2 punkty.',
    'Do nagrody brakuje 5 punktów.',
    'Do nagrody brakuje 12 punktów.',
    'Do nagrody brakują 22 punkty.',
    'Do nagrody brakuje 25 punktów.',
  ],
);
// After a try a game rests, but a player is never left without anything to play.
const rests = (n, more = {}) => {
  const games = Object.keys(GAMES).slice(0, n);
  state.open({ id: 'x', topics: ['general'], games, rewards: [{ id: 'a', need: 1 }], ...more }, { preview: true });
  games.forEach((g, i) => (state.S.wait[g] = Date.now() + state.rest() * 1000 - (n - i) * 1000));
  return games.map((g) => state.resting(g) > 0);
};
assert.equal(rests(34).filter((x) => !x).length, 3);
assert.equal(state.rest(), 340);
assert.equal(rests(34)[33], true);
assert.deepEqual(rests(2), [false, true]);
assert.deepEqual(rests(1), [false]);
assert.deepEqual(rests(5, { rest: 0 }), [false, false, false, false, false]);
rests(34);
state.S.found.a = true;
assert.equal(state.resting('wordle'), 0);
// The creator says what is wrong and where. Passwords get a hint from the fourth letter on.
{
  const st = fresh();
  setLang('en');
  tune(st);
  const at = () => Object.fromEntries([...basics(st), ...extras(st)].map((m) => [m.at, m.soon || m.text]));
  const what = 'what-' + st.rewards[0].id;
  assert.deepEqual(Object.keys(at()), [what]);
  Object.assign(st.rewards[0], { type: 'link', url: 'http' });
  assert.match(at()[what], /has to start/);
  st.rewards[0].url = 'www.exa';
  assert.match(at()[what], /whole address/);
  st.rewards[0].url = 'https://example.com';
  assert.deepEqual(at(), {});
  st.door = 'password';
  st.password = 'abc';
  assert.match(at().password, /at least six/);
  st.password = 'abcd';
  assert.equal(at().password, 'At least 6 characters, 2 more.');
  st.password = '';
  assert.match(at().password, /no password yet/);
  st.door = 'ask';
  assert.deepEqual(Object.keys(at()), ['question', 'answer']);
  Object.assign(st, { question: 'What is our dog Rex called?', answer: ' REX ' });
  assert.match(at().answer, /gives the answer away/);
  st.question = 'What is our dog called?';
  assert.deepEqual(at(), {});
  assert.equal(guardOf(st).word, 'rex');
  st.door = 'pin';
  st.pin = '123';
  assert.equal(at().pin, 'At least 4 characters, one more.');
  st.pin = '1234';
  assert.deepEqual(at(), {});
  assert.equal(guardOf(st).pin, 4);
  assert.equal(restored({ rewards: [], password: 'abcdef' }).door, 'password', 'older drafts keep their password');
  assert.equal(restored({ rewards: [], password: '' }).door, '');
  st.door = 'password';
  st.password = 'abcdef';
  st.packs = { emoji: 'one line' };
  assert.deepEqual(Object.keys(at()), ['pack-emoji']);
  assert.throws(
    () => toGift(st),
    (e) => e.flaws.every((m) => m.at === 'pack-emoji'),
  );
}
// The giver's own questions join the others, or stand alone, and come first
{
  const st = fresh();
  st.rewards[0].text = 'KEY';
  st.minutes = 30;
  tune(st);
  assert.ok(Math.abs(lasts(st) - 30) < 4, `${lasts(st)} minutes`);
  st.more = { quick: [{ q: 'Where did we meet?', a: ['Paris', 'Rome'] }] };
  let g = JSON.parse(JSON.stringify(toGift(st)));
  const all = questionsOf(g).quick;
  assert.equal(all.at(-1).q, 'Where did we meet?');
  state.open(g, { preview: true });
  // The same word stands under two topics, and Word search could never be finished with both of them.
  for (let k = 0; k < 20; k++)
    assert.equal(
      new Set(
        state
          .draw(
            'search',
            3,
            ['quest', 'sword', 'quest', 'lunar'].map((w) => ({ w })),
          )
          .map((x) => x.w),
      ).size,
      3,
    );
  assert.ok(state.draw('quick', 10, state.P.quick).some((q) => q.mine));
  st.only = ['quick'];
  assert.throws(
    () => toGift(st),
    (e) => e.flaws[0].at === 'more-quick',
  );
  st.more.quick = Array.from({ length: 10 }, (_, i) => ({ q: 'Q' + i, a: ['a', 'b'] }));
  g = toGift(st);
  assert.equal(questionsOf(g).quick.length, 10);
}
// The start page follows the calendar, on both halves of the globe.
{
  const on = (m, d, south = false, y = 2027) => seasonOf(new Date(y, m - 1, d, 12), south);
  for (const [y, m, d] of [
    [2024, 3, 31],
    [2025, 4, 20],
    [2026, 4, 5],
    [2027, 3, 28],
    [2038, 4, 25],
  ])
    assert.equal(+easter(y), +new Date(y, m - 1, d));
  assert.equal(on(1, 1), 'newyear');
  assert.equal(on(1, 2), 'winter');
  assert.equal(on(2, 14), 'valentine');
  assert.equal(on(3, 20), 'spring');
  assert.equal(on(3, 21), 'easter');
  assert.equal(on(3, 29), 'easter');
  assert.equal(on(3, 30), 'spring');
  assert.equal(on(7, 1), 'summer');
  assert.equal(on(7, 1, true), 'winter');
  assert.equal(on(10, 23), 'autumn');
  assert.equal(on(10, 31), 'halloween');
  assert.equal(on(12, 24), 'christmas');
  assert.equal(on(12, 31), 'newyear');
  assert.equal(quarterOf(new Date(2027, 11, 24), false), 'winter');
  assert.equal(quarterOf(new Date(2027, 11, 24), true), 'summer');
  assert.ok(southern('Australia/Sydney') && !southern('Europe/Warsaw'));
  for (let i = 0; i < 366; i++) {
    const season = on(1, 1 + i, i % 2 > 0);
    assert.ok(YEAR[season], season);
    for (let h = 0; h < 24; h++) assert.ok(TIMES[timeOf(new Date(2027, 0, 1 + i, h), season)]);
    if (i % 30) continue;
    const names = Object.keys(picturesOf(season));
    assert.ok(names.length >= 40);
    for (const n of names)
      for (const line of linesOf(season, n)) {
        assert.ok(line.length > 1, n);
        assert.ok(
          line.flat().every((v) => Math.abs(v) <= 1.1),
          n,
        );
      }
  }
  // No picture comes back before all the others were dealt, not even across two rounds.
  const kept = {};
  globalThis.localStorage = { getItem: (k) => kept[k] ?? null, setItem: (k, v) => (kept[k] = v) };
  const names = Object.keys(picturesOf('winter')),
    seen = Array.from({ length: names.length * 4 }, () => dealt('test', names));
  assert.equal(new Set(seen.slice(0, names.length)).size, names.length);
  seen.forEach((n, i) => assert.ok(!seen.slice(i + 1, i + 1 + Math.floor(names.length / 3)).includes(n), n));
  delete globalThis.localStorage;
}
// The map: every city lies in its country, every country to find is there, and distances are right.
{
  assert.ok(CITIES.length > 100);
  for (const c of CITIES)
    assert.ok(
      isIn(c.at, c.country) || km(c.at, nearest(c.at, c.country)) < 70,
      `${c.n} isn’t in ${c.country}: ${km(c.at, nearest(c.at, c.country))} km`,
    );
  assert.equal(new Set(CITIES.map((c) => c.pl)).size, CITIES.length);
  const at = (n) => CITIES.find((c) => c.n === n).at;
  assert.ok(Math.abs(km(at('Warsaw'), at('Rome')) - 1315) < 30);
  for (const n of KNOWN) assert.ok(land(n), n);
  for (const n of shapes()) {
    assert.match(outline(n), /^M[\d.]/, n);
    assert.ok(n in pl || tr(n) === n, n);
  }
  for (const hard of [false, true])
    for (const s of spots(hard)) {
      const goal = s.at || heart(s.n);
      assert.ok(view(partOf(s.country)), s.n);
      if (s.whole) assert.ok(isIn(goal, s.n) || km(goal, nearest(goal, s.n)) < 1, s.n);
    }
}
// Any two cards share one picture, and only one.
for (const n of [3, 5, 7]) {
  const all = deck(n);
  assert.equal(all.length, n * n + n + 1);
  all.forEach((a, i) => {
    assert.equal(new Set(a).size, n + 1);
    all.slice(i + 1).forEach((b) => assert.equal(a.filter((x) => b.includes(x)).length, 1));
  });
}
// Every ready question has a category for whoever has missed a few times.
for (const l of ['en', 'pl'])
  for (const id of ['wordle', 'emoji', 'clues', 'pixel'])
    for (const e of parse(id, listsIn(l)[id]).entries) assert.ok(about(e, e.w || e.n[0]), `${id}: ${e.w || e.n[0]}`);
// Gifts for children, and games that came later
{
  const st = fresh();
  Object.assign(st, { topics: ['tech'], easy: [], level: 'hard', off: ['snake'] });
  forChild(st, true);
  assert.deepEqual([st.topics, st.level, st.hints], [['kids'], 'easy', 'free']);
  assert.ok(picked(st).includes('sums') && !picked(st).includes('shell') && !picked(st).includes('dive'));
  st.rewards[0].text = 'X';
  tune(st);
  for (const lang of ['en', 'pl']) {
    st.lang = lang;
    const g = toGift(st);
    assert.equal(g.kids, true);
    assert.deepEqual(ready(g), ready(g));
  }
  forChild(st, false);
  assert.deepEqual([st.topics, st.easy, st.level, st.off], [['tech'], [], 'hard', ['snake']]);
  assert.ok(!('kids' in toGift(st)));

  const old = fresh();
  delete old.had;
  old.off = ['snake'];
  const now = restored(JSON.parse(JSON.stringify(old)));
  for (const id of [
    'place',
    'outline',
    'year',
    'jigsaw',
    'tower',
    'common',
    'know',
    'cross',
    'golf',
    ...'lights stroke slide beat bricks blocks bubbles maze ships four hanoi riddle shade tones cards'.split(' '),
  ])
    assert.ok(now.off.includes(id), id);
  assert.ok(now.off.includes('snake') && !now.off.includes('pest'));
  now.off = [];
  assert.deepEqual(restored(now).off, []);
}
// How well do you know me? needs three questions, and photos travel only with the jigsaw.
{
  const st = fresh(),
    ask = (n) => ({ q: 'Q' + n, a: ['a', 'b'] });
  st.rewards[0].text = 'X';
  st.photos = ['data:image/jpeg;base64,AAAA'];
  tune(st);
  assert.ok(!toGift(st).games.includes('know'));
  st.more.know = [ask(1), ask(2)];
  assert.throws(
    () => toGift(st),
    (e) => e.flaws[0].at === 'more-know',
  );
  st.more.know.push(ask(3));
  assert.ok(toGift(st).games.includes('know') && toGift(st).photos.length === 1);
  st.off = ['jigsaw'];
  assert.ok(!('photos' in toGift(st)));
}
// Mini crossword: every word stands in the grid, touches another one, and nothing else can be read next to it.
for (const list of [questionsFor(['general'], {}, [], {}, 'en'), questionsFor(['general'], {}, [], {}, 'pl')].map((x) =>
  x.questions.wordle.map((e) => e.w).filter((w) => w.length < 10),
))
  for (let n = 0; n < 60; n++) {
    const some = [...list].sort(() => Math.random() - 0.5).slice(0, 26),
      c = crossing(some, 7, 9),
      grid = Array.from({ length: c.h }, () => Array(c.w).fill(' '));
    for (const p of c.words)
      [...some[p.i]].forEach((l, k) => {
        const [x, y] = p.down ? [p.x, p.y + k] : [p.x + k, p.y];
        assert.ok([' ', l].includes(grid[y][x]));
        grid[y][x] = l;
      });
    const rows = grid.map((r) => r.join('')),
      cols = grid[0].map((_, x) => grid.map((r) => r[x]).join('')),
      seen = [...rows, ...cols].flatMap((r) => r.split(/ +/)).filter((w) => w.length > 1);
    assert.ok(c.words.length >= 5 && c.w <= 9 && c.h <= 9, `${c.words.length} words`);
    assert.deepEqual(seen.sort(), c.words.map((p) => some[p.i]).sort());
  }
assert.equal(crossing(['kot'], 7, 9).words.length, 1);
assert.equal(crossing([], 7, 9), null);
// Mini golf: every hole can be played within its par, also in the mirror.
for (const [i, c] of COURSES.flatMap((c) => [c, mirrored(c)]).entries()) {
  const play = golfer(c);
  let at = c.ball,
    n = 1;
  for (let r; (r = play(at)).end !== 'in' && n < 9; n++) at = r.at;
  assert.ok(n <= c.par, `course ${i >> 1} takes ${n} strokes`);
}
// The map: every game and reward has a place, and the pin gets to a reward exactly with its points.
for (const [games, needs] of [
  [1, [10]],
  [5, [100, 200]],
  [43, [500, 900, 1300]],
  [8, [300, 300, 100]],
]) {
  const order = stops(games, needs),
    n = 6,
    way = winding(order.length, n, 1000, 160, 90),
    marks = order.flatMap((i, k) => (i < 0 ? [[needs[~i], way.until[k]]] : []));
  assert.deepEqual([...order.filter((i) => i >= 0)], [...Array(games).keys()]);
  assert.equal(order.filter((i) => i < 0).length, needs.length);
  assert.ok(order.at(-1) < 0);
  assert.equal(reached(marks, 0), 0);
  for (const [p, l] of marks) assert.ok(reached(marks, p) >= l);
  way.at.forEach(([x, y], i) => {
    const [a, b] = along(way, way.until[i]);
    assert.ok(Math.hypot(a - x, b - y) < 0.01);
  });
  for (const [x] of way.steps) assert.ok(x >= 0 && x <= 1000);
}
// A code that shows itself: dashes from the start, more with every point, the last sign never before the reward opens.
{
  const code = 'AB12-CD34-EF56',
    at = (x) => peek(code, 'id', x);
  assert.equal(at(0).filter(Boolean).join(''), '--');
  let was = at(0);
  for (let x = 0; x <= 1.2; x += 0.05) {
    const now = at(x);
    assert.ok(was.every((c, i) => c === null || now[i] === c));
    assert.equal(now.at(-1), null);
    was = now;
  }
  assert.equal(was.filter((c) => c === null).length, 1);
  assert.ok(slow(code) && !slow('a\nb') && !slow('x'.repeat(80)));
  const st = fresh();
  Object.assign(st.rewards[0], { text: code, slow: true });
  tune(st);
  const g = toGift(st);
  assert.ok(g.rewards[0].slow && g.map && g.final);
  // Gifts from before stay in tiles and without the final challenge.
  const old = JSON.parse(JSON.stringify(st));
  delete old.view;
  delete old.final;
  assert.ok(!toGift(restored(old)).map && !toGift(restored(old)).final);
}
// Every picture named in the code is in art.ts. (The dictionary itself is checked with the other texts.)
for (const [f, re] of [
  ['src/player/games/common.ts', /const PICS =\s*'([^']+)'/],
  ['src/player/games/pairs.ts', /const PICS =\s*'([^']+)'/],
  ['src/player/games/spot.ts', /const TWINS =\s*'([^']+)'/],
]) {
  const names = re.exec(readFileSync(f, 'utf8'))[1].split(/[,/]/);
  assert.deepEqual(
    names.filter((n) => !(n in ART)),
    [],
    f,
  );
  assert.deepEqual(
    names.filter((n) => !(n in pl)),
    [],
    f + ' in Polish',
  );
  if (f.includes('common')) assert.ok(new Set(names).size === names.length && names.length >= 57);
}
for (const f of readdirSync('src/player', { recursive: true }).filter((f) => f.endsWith('.ts')))
  for (const [, n] of readFileSync('src/player/' + f, 'utf8').matchAll(/\bart\('([^']+)'\)/g))
    assert.ok(n in ART, f + ' ' + n);
for (const [, list] of readFileSync('src/player/opening.ts', 'utf8').matchAll(/out: \[([^\]]+)\]/g))
  for (const [, n] of list.matchAll(/'([^']+)'/g)) assert.ok(n in ART, n);
// Starting from a sample keeps what the giver has typed, and only the shape comes over.
for (const id of Object.keys(SAMPLES)) {
  const st = fresh();
  st.rewards[0].text = 'MY-OWN-CODE';
  st.who = 'Ola';
  like(st, id);
  assert.equal(st.rewards[0].text, 'MY-OWN-CODE');
  assert.equal(st.who, 'Ola');
  assert.equal(picked(st).length, 6, id);
  assert.ok(!JSON.stringify(st.rewards).includes('DEMO') && !JSON.stringify(st.rewards).includes('example.com'));
  const bare = fresh();
  like(bare, id);
  assert.deepEqual(
    bare.rewards.map((r) => r.type),
    SAMPLES[id].rewards.map((r) => r.type),
  );
  assert.ok(basics(bare).length, 'an empty one still has to be filled in');
}
// The rules of the games from 0.11: whatever is dealt can be done.
for (const n of [4, 5])
  for (let k = 0; k < 40; k++) {
    let on = Array(n * n).fill(false);
    for (let i = 0; i < 7; i++) on = press(on, Math.floor(Math.random() * n * n), n);
    for (const i of darken(on, n)) on = press(on, i, n);
    assert.ok(!on.some(Boolean), 'lights out');
  }
FIGURES.forEach((s, k) => {
  const way = finish(s, [], -1);
  assert.equal(way?.length, s.lines.length + 1, `figure ${k}`);
  const all = s.lines.map((l) => [...l].sort().join('-'));
  assert.equal(new Set(all).size, all.length, `figure ${k} has a line twice`);
});
for (const n of [3, 4])
  for (let k = 0; k < 40; k++) {
    let { g, trail, home } = mixed(n, 30);
    while (trail.length) {
      const i = g.indexOf(trail.at(-1));
      assert.ok(near(g, n).includes(i));
      trail = track(trail, g[i]);
      g = slip(g, i);
    }
    assert.deepEqual(g, home);
  }
for (const n of [9, 11, 13, 15, 17])
  for (let k = 0; k < 20; k++) {
    const m = maze(n),
      d = steps(m.open, n, m.start);
    assert.equal(d[m.end], m.best);
    assert.ok(
      m.open.every((o, i) => !o || d[i] >= 0),
      'every path can be reached',
    );
  }
for (const [n, lengths] of [
  [7, [3, 3, 2]],
  [8, [4, 3, 2, 2]],
  [9, [4, 3, 2, 2, 2]],
])
  for (let k = 0; k < 60; k++) {
    const all = fleet(n, lengths);
    assert.deepEqual(
      all.map((s) => s.length),
      lengths,
    );
    all.forEach((s, i) =>
      all
        .slice(i + 1)
        .forEach((o) => assert.ok(!s.some((c) => o.includes(c) || ring(c, n).some((r) => o.includes(r))))),
    );
  }
for (const [kinds, houses] of [
  [3, 3],
  [3, 4],
  [4, 4],
])
  for (let k = 0; k < 15; k++) assert.equal(answers(kinds, houses, riddle(kinds, houses).clues, 3).length, 1);
for (const n of [3, 4, 5]) {
  let pegs = tower(n),
    k = 0;
  for (let m; (m = onward(pegs)); k++) pegs = shifted(pegs, ...m);
  assert.deepEqual([k, pegs[2].length], [2 ** n - 1, n]);
}
for (let k = 0; k < 20; k++) {
  const { cards, stock, way } = peaks();
  assert.equal(new Set([...cards, ...stock]).size, 52);
  assert.equal(way.filter((i) => i >= 0).length, 28);
}
console.log('unit tests passed');
