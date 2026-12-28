// The creator's own tools, and what can go wrong around a game: two tabs, the Back button, a hidden page.
import assert from 'node:assert/strict';
import { browser } from './open.mjs';
import { skip, maker } from './skip.js';
import { JUNK } from './junk.js';
const file = 'file://' + process.cwd() + '/unwrap-quest-try.html',
  errors = [];
const start = async () => {
  const ctx = await browser.newContext({
      locale: 'en-US',
      viewport: { width: 1000, height: 850 },
    }),
    p = (await skip(ctx), await ctx.newPage());
  p.setDefaultTimeout(8000);
  p.asked = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('dialog', (d) => (p.asked.push(d.message()), d.accept()));
  await p.goto(file + '#create');
  await maker(p);
  return {
    p,
    ctx,
    b: (name) => p.getByRole('button', { name, exact: true }),
    at: (i) => p.locator('.steps button').nth(i).click(),
    inside: () =>
      p.getByLabel('What’s inside').evaluateAll((x) => x.filter((i) => !i.closest('[inert]')).map((i) => i.value)),
    need: () => p.locator('.need').evaluateAll((x) => x.map((i) => +i.value)),
    kept: () => p.waitForTimeout(900),
  };
};
const step = (t) => console.log('ok:', t);

async function creator() {
  const { p, b, at, inside, need, kept } = await start();
  await p.getByLabel('What’s inside').fill('ONE');
  await b('Add a reward').click();
  await p.getByLabel('What’s inside').nth(1).fill('TWO');
  const points = await need();
  await p.getByRole('button', { name: 'Move Reward 2 up' }).click();
  assert.deepEqual(await inside(), ['TWO', 'ONE']);
  assert.deepEqual(await need(), points);
  await b('Remove').first().click();
  assert.deepEqual(await inside(), ['ONE']);
  await b('Undo').click();
  assert.deepEqual(await inside(), ['TWO', 'ONE']);
  step('order and undo');

  await at(2);
  await p.getByRole('checkbox', { name: 'Myths and legends' }).check();
  await b('Slavic').click();
  assert.equal(await b('Slavic').getAttribute('aria-pressed'), 'true');
  await b('Slavic').click();
  assert.equal(await b('Slavic').getAttribute('aria-pressed'), 'false');
  await p.getByRole('checkbox', { name: 'Myths and legends' }).uncheck();
  step('parts of a topic');

  await at(4);
  await p.getByLabel(/^Teaser/).fill('Soon');
  await b('See the countdown').click();
  // The glass follows the clock a moment later, and a slow computer needs longer.
  const until = async (is, what) => {
    for (let i = 0; !(await is()); i++) {
      assert.ok(i < 40, what);
      await p.waitForTimeout(100);
    }
  };
  const gone = async () => +(await p.locator('.wall').getAttribute('data-gone'));
  for (const [stage, share] of [
    ['2 weeks', 0],
    ['24 hours', 0.24],
    ['10 minutes', 0.8],
  ]) {
    await b(stage).click();
    await until(async () => Math.abs((await gone()) - share) < 0.03, stage);
  }
  assert.equal(await p.locator('.tease').innerText(), 'Soon');
  // One of the living pictures is behind the glass.
  await p.locator('.wall > #live').waitFor({ state: 'attached' });
  await b('The last 5 seconds').click();
  await p.waitForTimeout(1500);
  assert.match(await p.locator('.huge').innerText(), /^[1-5]$/);
  // The burst, and then the rehearsal begins again
  await p.locator('.big:not(.huge)', { hasText: 'days' }).waitFor();
  await b('Back to the creator').click();
  assert.equal(await p.getByLabel(/^Teaser/).inputValue(), 'Soon');
  assert.equal(await p.locator('body.waiting').count(), 0);
  assert.equal(await p.locator('#live').count(), 0);
  await p.getByLabel(/^Teaser/).fill('');
  step('every stage of the countdown');

  await at(5);
  await b('Make the link').click();
  await p.getByLabel('Link to send').waitFor();
  await at(0);
  await p.getByLabel('What’s inside').first().fill('THREE');
  assert.equal(await p.getByLabel('Link to send').count(), 0);
  await p.getByText('You changed something').waitFor();
  step('an old link goes away after a change');

  // The opening date passes, then something gets corrected
  await at(4);
  const soon = await p.evaluate(() => {
    const d = new Date(Date.now() + 65000);
    return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  await p.getByLabel(/^Opening date/).fill('2020-01-01T10:00');
  await at(5);
  await b('Make the link').click();
  await p.locator('.fix', { hasText: 'already passed' }).waitFor();
  await at(4);
  await p.getByLabel(/^Opening date/).fill(soon);
  await at(5);
  await b('Make the link').click();
  await p.getByLabel('Link to send').waitFor();
  await p.evaluate(() => {
    const real = Date.now;
    Date.now = () => real() + 3600e3;
  });
  await b('Make the link').click();
  await p.getByLabel('Link to send').waitFor();
  step('a gift can be corrected after its date');

  await at(2);
  await b('Short, six games').click();
  assert.equal(await p.locator('.pick-games input:checked').count(), 6);
  await b('None').click();
  assert.equal(await p.locator('.pick-games input:checked').count(), 0);
  await b('All').click();
  await at(1);
  await p.getByRole('radio', { name: 'Christmas' }).check();
  await p.getByLabel(/^Title/).fill('For Ann');
  assert.equal(await p.locator('#demo h1').innerText(), 'For Ann');
  await at(2);
  const xmas = p.getByRole('checkbox', { name: 'Christmas' });
  assert.ok(await xmas.isChecked());
  await at(1);
  await p.getByRole('radio', { name: 'Paper, light' }).check();
  await at(2);
  assert.ok(!(await xmas.isChecked()));
  step('sets of games, the preview, Christmas questions');

  // Several gifts
  await p.getByLabel('Who is it for').fill('Ann');
  await kept();
  await b('New').click();
  await maker(p);
  await at(0);
  assert.deepEqual(await inside(), ['']);
  await p.getByLabel('What’s inside').fill('FOR BEN');
  await p.getByLabel('Who is it for').fill('Ben');
  await kept();
  await p.reload();
  await maker(p);
  assert.deepEqual(await inside(), ['FOR BEN']);
  const list = p.getByLabel('Your gifts');
  await p.waitForFunction(() => document.querySelector('.shelf select').options.length === 2);
  await list.selectOption({ label: 'Ann: For Ann' });
  await p.waitForFunction(() => document.querySelectorAll('.need').length === 2);
  assert.deepEqual(await inside(), ['THREE', 'ONE']);
  await b('Duplicate').click();
  await kept();
  await p.waitForFunction(() => document.querySelector('.shelf select').options.length === 3);
  assert.deepEqual(await inside(), ['THREE', 'ONE']);
  await b('Delete gift').click();
  await p.locator('dialog').getByRole('button', { name: 'Cancel' }).click();
  await p.locator('dialog').waitFor({ state: 'detached' });
  assert.equal(await list.locator('option').count(), 3);
  await b('Delete gift').click();
  await p.locator('dialog').getByRole('button', { name: 'Delete gift' }).click();
  await p.waitForFunction(() => document.querySelector('.shelf select').options.length === 2);
  step('several gifts side by side');
}

const best = (p) =>
  p.evaluate(() => JSON.parse(Object.entries(localStorage).find(([, v]) => v.includes('"best"'))[1]).best);
async function player() {
  const { p, ctx, b, at } = await start();
  await p.getByLabel('What’s inside').fill('ONE');
  await at(5);
  await b('Try it').click();
  await p.locator('.game').first().waitFor();
  await p.goBack();
  await b('Make the link').waitFor();
  await b('Make the link').click();
  const link = await p.getByLabel('Link to send').inputValue(),
    game = (q, n) => q.locator('.game', { has: q.locator('b').getByText(n, { exact: true }) }).click(),
    sum = async (q) => {
      const [x, o, y] = (await q.locator('.big').innerText()).split(' ');
      await q.getByLabel('Answer').fill(String({ '+': +x + +y, '−': x - y, '×': x * y, '÷': x / y }[o]));
      await q.keyboard.press('Enter');
    };
  await p.goto('about:blank');
  await p.goto(link);
  await p.locator('.game').first().waitFor();
  const q = await ctx.newPage();
  await q.goto(link);
  await q.locator('.game').first().waitFor();
  // Back in the middle of a game: the list of games, and the points so far
  await game(p, 'Quick sums');
  for (let i = 0; i < 4; i++) await sum(p);
  await p.goBack();
  await p.locator('.game').first().waitFor();
  assert.equal((await best(p)).sums, 25);
  step('Back leads to the games and keeps the points');
  await q.getByText('25 of').waitFor();
  await game(q, 'Pairs');
  await q.getByRole('button', { name: 'Give up' }).click();
  await q.getByRole('button', { name: 'Back to the games' }).click();
  await q.locator('.game').first().waitFor();
  assert.equal((await best(q)).sums, 25);
  step('two tabs share the points');
  // A hidden page stops the clock
  await game(p, 'Higher or lower');
  const left = () => p.evaluate(() => +/[\d.]+/.exec(document.querySelector('.card .bar > div').style.transform)[0]);
  const hide = (v) =>
    p.evaluate((v) => {
      Object.defineProperty(document, 'hidden', {
        value: v,
        configurable: true,
      });
      document.dispatchEvent(new Event('visibilitychange'));
    }, v);
  await p.waitForTimeout(400);
  await hide(true);
  const before = await left();
  await p.waitForTimeout(2500);
  await hide(false);
  await p.waitForTimeout(250);
  assert.ok(before - (await left()) < 0.06, 'the timer ran on');
  step('the clock waits while the page is hidden');
}
// Mistakes show at their field, and a try to send leads to the first one.
async function mistakes() {
  const { p, b, at } = await start();
  const said = (t) => p.locator('.flaw', { hasText: t }).filter({ visible: true }).waitFor(),
    red = () => p.locator('.steps button').evaluateAll((l) => l.map((e) => +e.classList.contains('bad')).join(''));
  await at(4);
  await p.getByLabel('Link and password').check();
  const word = p.getByLabel('Password to open it');
  await word.pressSequentially('abc');
  await p.waitForTimeout(500);
  assert.equal(await p.locator('.flaw:visible').count(), 0);
  await word.press('d');
  await said('At least 6 characters, 2 more.');
  await word.press('Tab');
  await said('The password needs at least six characters.');
  assert.equal(await red(), '100010');
  step('a short password is told while typing');
  await at(5);
  await b('Make the link').click();
  await said('It’s still empty.');
  await p.waitForFunction(() => document.activeElement.matches('[data-check^=what] textarea'));
  assert.equal(await p.locator('.steps .on').innerText(), '1. Rewards');
  await p.keyboard.type('KEY');
  // Pressed slowly, as people do: the list must not change under the finger.
  await b('The password needs at least six characters.').click({ delay: 150 });
  await p.waitForFunction(() => document.activeElement.closest('[data-check=password]'));
  await p.keyboard.press('End');
  await p.keyboard.type('ef');
  await p.getByText('All fixed. You can send it now.').waitFor();
  assert.equal(await red(), '000000');
  // An address without its beginning gets one.
  await at(0);
  await p.getByLabel('Kind of reward').selectOption('link');
  const link = p.locator('[data-check^=what] input').last();
  await link.fill('example.com/gift');
  await link.press('Tab');
  await p.waitForFunction(() =>
    document.querySelector('[data-check^=what]:not([inert]) input').value.startsWith('https://e'),
  );
  step('a try to send leads to what is wrong');
}
// The short way, on a phone and with nothing skipped: four questions, a slider, own questions in fields
async function minute() {
  const ctx = await browser.newContext({ locale: 'en-US', viewport: { width: 390, height: 800 } }),
    p = await ctx.newPage(),
    b = (name) => p.getByRole('button', { name, exact: true }),
    at = (i) => p.locator('.steps button').nth(i).click(),
    gone = () => p.locator('.ghost').waitFor({ state: 'detached' });
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(file + '#create');
  await b('Skip').click();
  await p.getByRole('heading', { name: 'A gift in a minute' }).waitFor();
  await gone();
  await b('My gift is ready').click();
  await p.locator('.flaw', { hasText: 'It’s still empty.' }).waitFor();
  await p.getByLabel('What’s inside').fill('KEY');
  await p.getByLabel('Who is it for').fill('Ann');
  await p.getByRole('radio', { name: 'Birthday' }).click();
  await p.getByLabel('How long it should take').fill('3');
  await p.getByText('About half an hour').waitFor();
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
  await b('My gift is ready').click();
  await p.locator('.steps').waitFor();
  await gone();
  assert.match(await p.locator('.sum').innerText(), /1 reward\. About half an hour of play\./);
  step('a gift from four questions');
  await at(3);
  const box = p.locator('details', { has: p.locator('summary', { hasText: 'Quickfire' }) }).first(),
    add = box.getByRole('button', { name: 'Add this question' });
  await box.locator('summary').first().click();
  await box.getByLabel('Question', { exact: true }).fill('Where did we meet?');
  await add.click();
  await box.getByText('Fill in the fields that aren’t optional.').waitFor();
  await box.getByLabel('Right answer').fill('Paris');
  await box.getByLabel('Wrong answer').first().fill('Rome');
  await add.click();
  await box.locator('.mine', { hasText: 'Where did we meet?' }).waitFor();
  await p.waitForTimeout(900);
  await p.reload();
  await p.locator('.steps').waitFor();
  await at(3);
  await box.locator('summary').first().click();
  await box.locator('.mine', { hasText: 'Paris' }).waitFor();
  step('own questions in fields');
}
// Questions about the giver, a photo for the jigsaw, a year, and a gift for a child
async function family() {
  const { p, b, at, kept } = await start(),
    games = () => p.locator('.pick-games input:checked').count(),
    lines = p.locator('section', { hasText: 'A game about the two of you' }),
    add = lines.getByRole('button', { name: 'Add this question' });
  await at(0);
  await p.getByLabel('What’s inside').fill('ONE');
  await at(2);
  const all = await games();
  const child = p.getByLabel(/^It’s for a child/);
  await child.check();
  await p.waitForFunction((n) => document.querySelectorAll('.pick-games input:checked').length < n, all);
  await child.uncheck();
  await p.waitForFunction((n) => document.querySelectorAll('.pick-games input:checked').length === n, all);
  await child.check();
  step('a tick for a child, and back');
  await at(3);
  for (const [i, idea] of ['Where did we meet?', 'What am I afraid of?', 'What do I order most often?'].entries()) {
    await b(idea).click();
    await lines.getByLabel('Right answer').fill('Yes ' + i);
    await lines
      .getByLabel('Wrong answer')
      .first()
      .fill('No ' + i);
    await add.click();
    await p.locator('.mine', { hasText: idea }).waitFor();
  }
  await p
    .locator('input[type=file][accept="image/*"][multiple]')
    .first()
    .setInputFiles({
      name: 'us.png',
      mimeType: 'image/png',
      buffer: Buffer.from(
        await p.evaluate(() => {
          const c = document.createElement('canvas');
          [c.width, c.height] = [1500, 1000];
          c.getContext('2d').fillRect(0, 0, 700, 1000);
          return c.toDataURL().split(',')[1];
        }),
        'base64',
      ),
    });
  await p.locator('.photos img').waitFor();
  await kept();
  await p.reload();
  await p.locator('.steps').waitFor();
  await at(3);
  assert.equal(await p.locator('.photos img').count(), 1);
  assert.equal(await p.locator('.photos img').evaluate((i) => i.naturalWidth), 1100);
  await at(5);
  await b('Try it').click();
  await p.locator('body.kids').waitFor();
  await p.locator('[data-game="know"]').click();
  await p.getByText('Question 1 of 3').waitFor();
  await b2(p, 'Give up');
  await p.locator('[data-game="jigsaw"]').click();
  await p.locator('.jig button').first().waitFor();
  assert.match(await p.locator('.jig button').first().getAttribute('style'), /data:image\/jpeg/);
  await b2(p, 'Give up');
  await p.getByRole('button', { name: /Pick one for me/ }).click();
  await p.locator('.card').waitFor();
  step('questions about the giver, a photo and a random game');
}
// How hard: for all games, for a group and for one game, and it stays after a reload
async function hard() {
  const ctx = await browser.newContext({ locale: 'en-US', viewport: { width: 1100, height: 900 } }),
    p = (await skip(ctx), await ctx.newPage()),
    level = (where, name) => where.locator('.trio button', { hasText: name }),
    row = (name) => p.locator('.level', { hasText: name }).first(),
    on = (where, name) => assert.doesNotReject(level(where, name).and(p.locator('[aria-pressed=true]')).waitFor());
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(file + '#create');
  await maker(p);
  await p.locator('.steps button').nth(2).click();
  await level(row('All games'), 'Hard').click();
  const group = p.locator('.level.group', { hasText: 'Knowledge' });
  await on(group, 'Hard');
  await level(group, 'Easy').click();
  await on(group, 'Easy');
  assert.equal(await row('All games').locator('[aria-pressed=true]').count(), 0);
  await p.waitForTimeout(900);
  await p.reload();
  await maker(p);
  await p.locator('.steps button').nth(2).click();
  await on(p.locator('.level.group', { hasText: 'Knowledge' }), 'Easy');
  await on(p.locator('.level.group', { hasText: 'Logic' }), 'Hard');
  step('a level for all games, a group and one game');
  await p.close();
}
// Junk in every field of every step: no error, nothing runs, and the draft still opens after a reload. Then a gift whose
// texts are code: they show as text.
async function junk() {
  const page = async () => {
    const ctx = await browser.newContext({ locale: 'en-US', viewport: { width: 390, height: 800 } });
    await skip(ctx);
    const p = await ctx.newPage();
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('dialog', (d) => d.accept());
    await p.goto(file + '#create');
    await maker(p);
    return p;
  };
  let p = await page();
  const at = (i) => p.locator('.steps button').nth(i).click();
  const fill = (texts) =>
    p.evaluate(async (texts) => {
      const kinds = ':is(input:not([type]), input[type=text], input[type=number], input[type=password], textarea)';
      let n = 0;
      for (const text of texts) {
        for (const e of document.querySelectorAll(`#app ${kinds}`)) {
          if (!e.isConnected || e.disabled || !e.offsetParent || e.closest('.ghost, [inert]')) continue;
          n++;
          e.focus();
          e.value = e.maxLength > 0 ? text.slice(0, e.maxLength) : text;
          for (const kind of ['input', 'change']) e.dispatchEvent(new Event(kind, { bubbles: true }));
        }
        await new Promise((r) => setTimeout(r, 30));
      }
      const wide = document.documentElement.scrollWidth - innerWidth;
      return { n, wide, bad: !!window.pwned || !!document.querySelector('img[src=x]') };
    }, texts);
  let filled = 0;
  for (let i = 0; i < 6; i++) {
    await at(i);
    await p.waitForTimeout(350);
    // A value that slipped in as a text
    assert.doesNotMatch(await p.locator('#app').innerText(), /\b(false|true|undefined|null|NaN)\b/, `step ${i + 1}`);
    const { n, ...rest } = await fill(JUNK);
    assert.deepEqual(rest, { wide: 0, bad: false }, `step ${i + 1}`);
    filled += n;
  }
  assert.ok(filled > 200, String(filled));
  assert.deepEqual(errors, []);
  await p.waitForTimeout(700);
  await p.reload();
  await p.locator('.steps').waitFor();
  await p.context().close();
  // What can't work is pointed at, as everywhere, so the gift itself is a new one.
  p = await page();
  const code = '<img src=x onerror="window.pwned=1">';
  await at(1);
  await p.getByLabel(/^Title/).fill(code);
  await at(0);
  await p.getByLabel('What’s inside').fill(code);
  await p.locator('.need').fill('-50');
  await at(4);
  await p.getByLabel('Just the link').check();
  await at(5);
  await p.getByRole('button', { name: 'Try it', exact: true }).click();
  await p.locator('.games').waitFor();
  assert.equal(await p.locator('h1').first().textContent(), code);
  assert.equal(await p.evaluate(() => !!window.pwned || !!document.querySelector('img[src=x]')), false);
  step('junk in every field');
  await p.context().close();
}
const b2 = async (q, name) => {
  await q.getByRole('button', { name, exact: true }).click();
  await q.getByRole('button', { name: 'Back to the games' }).click();
};
// Firefox gives the keyboard to one page at a time, and WebKit without a graphics card draws so slowly that a living
// picture on one page holds up the others. There they take turns.
const all = { creator, player, mistakes, minute, family, hard, junk },
  // Some of them by name, or all
  parts = Object.entries(all)
    .filter(([name]) => process.argv.length < 3 || process.argv.includes(name))
    .map((x) => x[1]);
if (['firefox', 'webkit'].includes(process.env.BROWSER)) for (const f of parts) await f();
else await Promise.all(parts.map((f) => f()));
assert.deepEqual(errors, []);
await browser.close();
console.log('creator tests passed');
