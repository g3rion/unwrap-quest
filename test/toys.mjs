// The small games in the landscape. First robots play every one of them on a clock of their own, then somebody finds one on
// the finished site.
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { build } from 'esbuild';
import { browser } from './open.mjs';
import { person, url, tmp, errors, step, server } from './people.mjs';
const out = await build({
  entryPoints: ['test/toys.js'],
  bundle: true,
  format: 'iife',
  charset: 'utf8',
  loader: { '.txt': 'text' },
  outdir: 'x',
  write: false,
});
const [js, css] = ['.js', '.css'].map((x) => out.outputFiles.find((f) => f.path.endsWith(x)).text);
const SEED = +process.env.SEED || 1;
async function page(width, height) {
  const p = await (await browser.newContext({ viewport: { width, height } })).newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  await p.route('http://test.local/', (r) =>
    r.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `<!doctype html><meta charset="utf-8"><style>${css}</style><body><main id="app"></main><script>${js.replace(/<\/script/gi, '<\\/script')}</script>`,
    }),
  );
  await p.goto('http://test.local/');
  await p.waitForFunction(() => document.body.dataset.ready).catch(() => assert.fail(errors.join('\n') || 'no page'));
  return p;
}
// Two of them are played in long goes, so fewer goes are enough.
const long = (n) => n === 'parents' || n === 'spring';
async function robots(width, height) {
  const p = await page(width, height),
    T = (f, a) => p.evaluate(f, a),
    names = await T(() => window.T.games);
  assert.deepEqual([...names].sort(), (await T(() => window.T.names)).sort(), 'a theme without a game');
  const tries = [],
    changes = [];
  for (const name of names) {
    const open = (hits) => T(([n, h, s]) => window.T.open(n, h, s), [name, hits, SEED]),
      where = `${name} at ${width}`;
    await open(0);
    assert.deepEqual(await T(() => window.T.sleep()), { seen: 5, wk: 0, awake: false, said: [] }, where);
    const asleep = [await T(() => window.T.still())];
    assert.ok(await T(() => window.T.wake()), `${where} doesn’t wake up`);
    const r = await T(([n, m]) => window.T.play(n, m), [name, long(name) ? 25 : 200]);
    assert.deepEqual(r.said, [1, 2, 3, 4, 5], `${where}: ${JSON.stringify(r)}`);
    assert.equal(r.left, 0, `${where}: points that never arrive`);
    tries.push(`${name} ${r.tries}`);
    assert.deepEqual(
      await T(([n, m]) => window.T.more(n, m), [name, long(name) ? 2 : 12]),
      { hits: 5, more: 0 },
      where,
    );
    assert.deepEqual(await T(() => window.T.alone()), { awake: false, wk: 0, hits: 5 }, where);
    // Opened again after `n` hits: only the rest is left.
    for (const n of width === 390 ? [1, 2, 3, 4, 5] : []) {
      await open(n);
      asleep.push(await T(() => window.T.still()));
      await T(() => window.T.wake());
      const left = await T(([k, m]) => window.T.play(k, m), [name, long(name) ? 25 : 200]);
      assert.deepEqual(left.said, [1, 2, 3, 4, 5].slice(n), `${where} after ${n}: ${JSON.stringify(left)}`);
      if (n === 5)
        assert.deepEqual(
          await T(([k, m]) => window.T.more(k, m), [name, long(name) ? 2 : 6]),
          { hits: 5, more: 0 },
          where,
        );
    }
    // A landscape that isn't painted again while it sleeps has to look the same all the time.
    if (asleep.some((x) => x !== 'sways' && x !== 0)) changes.push(`${where}: ${asleep}`);
    assert.deepEqual(errors, [], where);
  }
  assert.deepEqual(changes, [], 'these move in their sleep, so they need `sways`');
  await p.context().close();
  step(`robots at ${width}x${height}: ${tries.join(', ')}`);
}

// The finished site
const gift = (theme, o = {}) =>
  '#g=' +
  Buffer.from(
    deflateRawSync(
      JSON.stringify({
        v: 3,
        id: 'toys-' + theme,
        title: 'A gift',
        intro: 'Play a little.',
        who: 'Ala',
        lang: 'en',
        ask: 'en',
        theme,
        topics: ['world'],
        games: ['memory', 'snake', 'mines', 'merge', 'sudoku', 'lights'],
        rewards: [
          { id: 'a', name: 'Code', need: 30, type: 'text', text: 'X' },
          { id: 'b', name: 'Big', need: 500, type: 'text', text: 'Y' },
        ],
        ...o,
      }),
    ),
  ).toString('base64url');
const saved = (p) =>
  p.evaluate(() => {
    const k = Object.keys(localStorage).find((k) => k.startsWith('keyhunt-toys-'));
    return JSON.parse(localStorage[k]).toys || 0;
  });
const awake = (p) => p.evaluate(() => document.body.classList.contains('toying'));
async function site(size, mobile) {
  const p = await person({ viewport: size, hasTouch: mobile }),
    tap = (x, y) => (mobile ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
  await p.goto(url + gift('christmas'));
  await p.locator('canvas.toy').waitFor();
  await p.waitForTimeout(700);
  await p.evaluate(() => scrollTo(0, 1e6));
  await p.waitForTimeout(300);
  // The snowman stands on the right, a little above the bottom.
  const u = Math.max(0.6, Math.min(1.3, size.width / 420, size.height / 640));
  let at;
  for (let x = size.width - 20; x > size.width / 2 && !at; x -= 15) {
    const y = size.height - 105 * u;
    if (await p.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('button, a'), [x, y])) continue;
    await tap(x, y);
    if (await awake(p)) at = [x, y];
  }
  if (!at) await p.screenshot({ path: tmp + '/toys.png' });
  assert.ok(at, 'nobody wakes the snowman');
  await p.waitForTimeout(2200);
  assert.equal(await p.locator('#app').evaluate((e) => getComputedStyle(e).opacity), '0');
  assert.match(await p.locator('.toy-bar p').innerText(), /^0 of 30 points$/);
  // Escape brings the page back, and so does scrolling.
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => getComputedStyle(document.getElementById('app')).opacity === '1');
  assert.equal(await p.locator('.toy-bar').count(), 0);
  let hits = 3;
  if (mobile)
    // Hits from an earlier visit
    await p.evaluate(() => {
      const k = Object.keys(localStorage).find((k) => k.startsWith('keyhunt-toys-'));
      localStorage[k] = JSON.stringify({ ...JSON.parse(localStorage[k]), toys: 3 });
    });
  else {
    // Snowballs at the hat until one hits, thrown with the mouse
    await p.waitForTimeout(1800);
    await p.mouse.click(...at);
    await p.waitForTimeout(2200);
    for (let i = 0; i < 40 && !(await saved(p)); i++) {
      const [vx, vy] = [780 + (i % 5) * 25, -640 - (i % 3) * 25];
      await p.mouse.move(301, 700);
      await p.mouse.down();
      // Pressing takes a slow computer a tenth of a second, and the hand only moves after it.
      const from = Date.now();
      for (let s = 0; s < 0.16; s = (Date.now() - from) / 1000) await p.mouse.move(301 + vx * s, 700 + vy * s);
      await p.mouse.up();
      await p.waitForTimeout(1500);
    }
    hits = await saved(p);
    assert.equal(hits, 1, 'no snowball hits the hat');
    await p.locator('.toy-bar p', { hasText: /^5 of 30 points$/ }).waitFor();
    // Two quick clicks belong to the game, and the page is still the same afterwards.
    await p.mouse.dblclick(60, 300);
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => !document.getElementById('app').inert);
    assert.match(await p.locator('.key').first().innerText(), /5 of 30 points/);
  }
  await p.reload();
  await p.locator('canvas.toy').waitFor();
  assert.match(await p.locator('.key').first().innerText(), new RegExp(` ${hits * 5} of 30 points`));
  assert.equal(await saved(p), hits);
  if (!mobile) {
    // Starting over takes them away.
    await p.getByRole('button', { name: 'Start over', exact: true }).click();
    await p.getByRole('button', { name: 'Start over', exact: true }).last().click();
    await p.waitForFunction(() => document.querySelector('.key').innerText.includes(' 0 of 30'));
    assert.equal(await saved(p), 0);
    await p.locator('canvas.toy').waitFor();
  }
  await p.context().close();
  step(`somebody finds the snowman at ${size.width}x${size.height}`);
}
// Behind a picture of the giver's own there is nothing to play with.
async function own() {
  const p = await person();
  const back = await p.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 40;
    c.getContext('2d').fillRect(0, 0, 40, 40);
    return c.toDataURL('image/jpeg');
  });
  await p.goto(url + gift('paper', { id: 'toys-own', back }));
  await p.locator('.games').waitFor();
  await p.waitForTimeout(1500);
  assert.equal(await p.locator('#scene canvas').count(), 0);
  await p.context().close();
  step('a picture of the giver’s own stays a picture');
}
await Promise.all([
  robots(1280, 800),
  robots(390, 844),
  robots(844, 390),
  robots(320, 568),
  site({ width: 1280, height: 800 }),
  site({ width: 390, height: 800 }, true),
  own(),
]);
assert.deepEqual(errors, []);
await browser.close();
server.close();
console.log('landscape tests passed');
