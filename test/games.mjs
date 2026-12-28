// Plays all games with robots on a fast clock: full marks for perfect play, nothing for no play, and no game touches another one.
import assert from 'node:assert/strict';
import { browser } from './open.mjs';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
const out = await build({
  entryPoints: ['test/arcade.js'],
  bundle: true,
  format: 'iife',
  charset: 'utf8',
  loader: { '.txt': 'text' },
  outdir: 'x',
  write: false,
});
const [js, css] = ['.js', '.css'].map((x) => out.outputFiles.find((f) => f.path.endsWith(x)).text);
const errors = [];
// Each part gets a page and a clock of its own, so they can run side by side.
async function page() {
  const p = await (await browser.newContext()).newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.route('http://test.local/', (r) =>
    r.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><meta charset="utf-8"><style>${css}</style><body><main id="app"></main><script>${readFileSync('test/clock.js', 'utf8')}</script><script>${js.replace(/<\/script/gi, '<\\/script')}</script>`,
    }),
  );
  await p.goto('http://test.local/');
  await p.waitForFunction(() => document.body.dataset.ready).catch(() => assert.fail(errors.join('\n') || 'no page'));
  const T = (f, a) => p.evaluate(f, a);
  const until = async (id, max) => {
    const r = await p
      .evaluate(async (max) => {
        await advance(max, () => T.result().ended);
        return T.result();
      }, max)
      .catch((e) => {
        throw Error(`${id}: ${e.message}`);
      });
    assert.deepEqual(errors, [], id);
    return r;
  };
  return { p, T, until, ids: await T(() => Object.keys(T.GAMES)) };
}
// Games of luck have no exact score to compare with
const LUCK = { crit: 80, snake: 40, merge: 45, tower: 80, bricks: 60, blocks: 50, bubbles: 55, four: 12 };
const fair = (id, r) => (LUCK[id] ? r.best[id] >= LUCK[id] : r.best[id] === r.expected);
// Even a good player loses a round of those now and then, about one in five hundred, so there three tries count.
async function robot({ T, until }, id) {
  for (let left = LUCK[id] ? 3 : 1; ;) {
    await T((id) => T.robot(id), id);
    const r = await until(id, 300000);
    if (!--left || !r.ended || fair(id, r)) return r;
  }
}
// 1. Perfect play, three times over, on every level
async function perfect(level, lang = 'en') {
  const { T, until, ids } = await page();
  await T((gift) => T.open(gift), { level, lang, ask: lang });
  const score = {};
  for (const id of ids) {
    const before = (await T(() => T.result())).best;
    const r = await robot({ T, until }, id);
    assert.ok(r.ended, `${id} never ended (${level}): ${r.card}`);
    assert.ok(fair(id, r), `${id}: ${r.best[id]}, expected ${r.expected}. ${r.text}`);
    score[id] = r.best[id];
    delete r.best[id];
    delete before[id];
    assert.deepEqual(r.best, before, `${id} changed another game's points`);
  }
  console.log(
    level + ':',
    Object.entries(score)
      .map((x) => x.join(' '))
      .join(', '),
  );
}
// 2. Nobody plays: no points, and what other games earned stays
async function idle() {
  const { T, until, ids } = await page();
  await T(() => T.open({}));
  await T(() => Object.keys(T.GAMES).forEach((id) => (T.state.S.best[id] = 37)));
  for (const id of ids) {
    await T((id) => {
      T.state.S.best[id] = 0;
      T.start(id);
    }, id);
    const r = await until(id, 420000);
    assert.equal(r.best[id], 0, `${id} pays ${r.best[id]} for doing nothing`);
    assert.ok(
      ids.every((x) => x === id || r.best[x] === 37),
      id,
    );
    await T((id) => (T.state.S.best[id] = 37), id);
  }
  assert.deepEqual(await T(() => T.bare()), []);
  console.log('idle play pays nothing');
}
// 3. Leave a game in the middle and start the next: the old one must stay quiet
async function quiet() {
  const { T, ids } = await page();
  await T(() => T.open({}));
  for (const [i, id] of ids.entries()) {
    const other = ids[(i + 7) % ids.length];
    await T((id) => T.robot(id), id);
    await T(() => advance(1300));
    const mid = await T(() => {
      [...document.querySelectorAll('.card button')]
        .find((b) => b.textContent === T.tr('Give up') && !b.hidden)
        ?.click();
      return true;
    });
    assert.ok(mid);
    await T((id) => T.start(id), other);
    const before = await T(() => T.result());
    await T(() => advance(4000));
    const r = await T(() => T.result());
    assert.equal(r.name, before.name, `${id} broke into ${other}`);
    assert.deepEqual(r.best, before.best, `${id} scored during ${other}`);
  }
  console.log('left games stay quiet');
}
// 4. Every topic on its own, and every game on its own
async function topics(topic, ask) {
  const { p, T, until, ids } = await page();
  await T((gift) => T.open(gift), { topics: [topic], ask });
  for (const id of ids) {
    if (id === 'shell' && topic !== 'tech') continue;
    const r = await robot({ T, until }, id);
    assert.ok(r.ended && fair(id, r), `${topic}/${id}: ${r.best[id]}, expected ${r.expected}. ${r.text}`);
  }
  // 44 pages left open are too much memory for Safari's engine.
  await p.context().close();
}
// 5. The steps before the first try, and the question mark that stops the clock
async function guide() {
  const { T, ids } = await page();
  await T(() => T.open({ guide: '' }));
  for (const id of ids) {
    await T((id) => T.start(id), id);
    const seen = await T(async () => {
      const q = (s) => document.querySelector(s),
        vis = (e) => !!e && getComputedStyle(e).display !== 'none' && !e.hidden;
      await advance(20000);
      const a = [document.querySelectorAll('.how li').length, vis(q('.how')), Object.keys(T.state.S.plays).length];
      q('.how .main').click();
      await advance(900);
      const b = [vis(q('.how'))],
        t = () => q('.card > .bar > div').style.transform + q('.live b').textContent;
      q('[aria-label="How to play"]').click();
      await advance(400);
      const t0 = t();
      await advance(60000);
      const c = [vis(q('.how')), t0 === t(), !q('.score')];
      q('.how .main').click();
      await advance(300);
      return [...a, ...b, ...c, vis(q('.how'))];
    });
    const [steps, shown, plays, ...rest] = seen;
    assert.ok(steps >= 2 && shown && plays === ids.indexOf(id), `${id}: ${seen}`);
    assert.deepEqual(rest, [false, true, true, true, false], id);
    await T((id) => T.start(id), id);
    assert.equal(await T(() => document.querySelector('.how').hidden), true, `${id} explains itself twice`);
  }
  console.log('every game explains itself once, with the clock stopped');
}
const TOPICS = readFileSync('src/shared/content.js', 'utf8')
  .match(/TOPICS = \{([^}]*)/)[1]
  .match(/^ +\w+/gm)
  .map((x) => x.trim());
// Safari's engine for Linux itself falls over now and then, about once in ninety pages. That says nothing about the games,
// so the part starts again, twice at most, and says so. Anything else that goes wrong still ends the test.
const sturdy = async (part, ...a) => {
  for (let left = 2; ; left--)
    try {
      return await part(...a);
    } catch (e) {
      if (!left || !/browser has been closed|Target crashed|Page crashed/.test(e.message)) throw e;
      console.log(`the browser itself crashed in ${a.join(' ') || part.name}, so that part starts again`);
    }
};
const parts = {
  guide: () => sturdy(guide),
  polish: () => sturdy(perfect, 'normal', 'pl'),
  perfect: () => Promise.all(['normal', 'easy', 'hard'].map((l) => sturdy(perfect, l))),
  idle: () => sturdy(idle),
  quiet: () => sturdy(quiet),
  // Four at a time, or the pages slow each other down
  topics: () =>
    Promise.all(
      [0, 1, 2, 3].map(async (k) => {
        for (const t of TOPICS.filter((_, i) => i % 4 === k)) (await sturdy(topics, t), await sturdy(topics, t, 'pl'));
      }),
    ),
};
// node test/games.mjs idle quiet   runs only those parts
const ask = process.argv.slice(2);
await Promise.all((ask.length ? ask : Object.keys(parts)).map((k) => parts[k]()));
assert.deepEqual(errors, []);
await browser.close();
console.log('game tests passed');
