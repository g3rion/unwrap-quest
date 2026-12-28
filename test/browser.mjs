// The whole path in a real browser: make a gift, get its link, play it, open the rewards. Needs Playwright.
import assert from 'node:assert/strict';
import { browser } from './open.mjs';
import { createServer } from 'node:http';
import store from '../store/worker.js';
import { skip, maker } from './skip.js';
import { readFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
const tmp = process.env.OUT || '/tmp/unwrap-quest-test';
mkdirSync(tmp, { recursive: true });
// Served from a subfolder, like GitHub Pages does. Uploaded gifts come from the test's own folder.
const server = createServer((q, r) => {
  const p = q.url.split('?')[0].replace('/some/folder/', '') || 'index.html',
    f = p.startsWith('gifts/') ? `${tmp}/${p.slice(6)}` : 'docs/' + p;
  if (!existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, {
    'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html',
  }).end(readFileSync(f));
}).listen(0);
const STORE = /STORE = '([^']+)'/.exec(readFileSync('src/shared/online.js', 'utf8'))[1];
const url = `http://localhost:${server.address().port}/some/folder/`;
const ctx = await browser.newContext({ viewport: { width: 1000, height: 850 }, acceptDownloads: true }),
  p = (await skip(ctx), await ctx.newPage()),
  errors = [];
p.setDefaultTimeout(12000);
// The online store runs right here instead of at Cloudflare.
const shelf = new Map();
let storeWorks = true;
await ctx.route(STORE + '/**', async (route) => {
  const q = route.request(),
    body = q.postDataBuffer(),
    r = await store.fetch(
      new Request(q.url(), {
        method: q.method(),
        body,
        headers: { ...(await q.allHeaders()), ...(body && { 'content-length': String(body.length) }) },
      }),
      {
        SITES: new URL(url).origin,
        GIFTS: {
          get: async (k) => shelf.get(k) ?? null,
          getWithMetadata: async (k) => ({ value: shelf.get(k) ?? null }),
          put: async (k, v) => void shelf.set(k, typeof v === 'string' ? v : new TextDecoder().decode(v)),
          delete: async (k) => void shelf.delete(k),
          list: async () => ({ keys: storeWorks ? [] : [{ metadata: { size: 1e9 } }], list_complete: true }),
        },
      },
    );
  await route.fulfill({ status: r.status, headers: Object.fromEntries(r.headers), body: await r.text() });
});
const watch = (x) => {
  x.on('pageerror', (e) => errors.push(e.message));
  x.on(
    'console',
    (m) => m.type() === 'error' && !/favicon|workers\.dev/.test(m.text() + m.location().url) && errors.push(m.text()),
  );
};
watch(p);
p.on('dialog', (d) => d.accept());
const b = (name, exact = true) => p.getByRole('button', { name, exact }),
  shot = (n, full) => p.screenshot({ path: `${tmp}/${n}.png`, fullPage: full });
const choose = async (f, click) => {
  const [c] = await Promise.all([p.waitForEvent('filechooser'), click()]);
  await c.setFiles(f);
};
const save = async (name) => {
  const [d] = await Promise.all([p.waitForEvent('download'), b(name).click()]);
  await d.saveAs(`${tmp}/${d.suggestedFilename()}`);
  return d.suggestedFilename();
};
// The creator's steps: rewards, look, games, questions and music, safety, send
const at = (i) => p.locator('.steps button').nth(i).click();
const linkOf = () => p.getByLabel('Link to send').inputValue();
const step = (t) => console.log('ok:', t);

// The creator
await p.goto(url + 'create.html');
await at(5);
await b('Make the link').click();
assert.match(await p.locator('#out').innerText(), /Reward 1: the text is empty/);
await at(0);
await p.getByLabel('What’s inside').fill('AAAA-BBBB-CCCC');
await p.getByLabel('Your message').fill('Have fun!');
await at(5);
await b('Make the link').click();
const small = await linkOf();
assert.ok(small.includes('/some/folder/#g=') && small.length < 1000);
step(`a small gift is a link of ${small.length} characters`);
// Where something is, once neither it nor the page moves any more
const place = async (el) => {
  for (let was = ''; ;) {
    const q = await el.boundingBox();
    if (was === (was = JSON.stringify(q))) return q;
    await p.waitForTimeout(150);
  }
};
const need = () => p.locator('.need').evaluateAll((x) => x.map((i) => +i.value));
assert.deepEqual(await need(), [1900]);
await at(2);
for (const g of ['Word guess', 'Deep dive', 'Name that tune', 'Four groups', 'Flag peek', 'Secret writing'])
  await p.getByRole('checkbox', { name: g, exact: true }).uncheck();
assert.deepEqual(await need(), [1750]);
await at(0);
await p.locator('.need').fill('500');
await at(2);
await p.getByRole('checkbox', { name: 'Word guess', exact: true }).check();
assert.deepEqual(await need(), [500]);
await at(0);
await b('Use the recommended points').click();
await at(2);
for (const g of ['Deep dive', 'Name that tune', 'Four groups', 'Flag peek', 'Secret writing'])
  await p.getByRole('checkbox', { name: g, exact: true }).check();
assert.deepEqual(await need(), [1900]);
step('recommended points follow the games');
await at(4);
await p.getByLabel('Password to open it').fill('sesame street');
await p.getByLabel(/^Opening date/).fill('2030-05-01T18:00');
await at(5);
await b('Make the link').click();
await p.getByText('Tell them the password').waitFor();
const locked = await linkOf();
await at(4);
await p.getByLabel('Password to open it').fill('');
await p.getByLabel(/^Opening date/).fill('');
await at(0);
await b('Add a reward').click();
await p.getByLabel('Kind of reward').nth(1).selectOption('link');
await p.getByPlaceholder('https://').fill('https://example.com/ticket');
await p.getByLabel('Wrapping').nth(1).selectOption('scratch');
await b('Add a reward').click();
await p.getByLabel('Kind of reward').nth(2).selectOption('file');
await choose({ name: 'letter.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') }, () =>
  b('Choose a file').click(),
);
await p.locator('.filed.ready').getByText('letter.txt').waitFor();
await b('Choose another file').waitFor();
await p.getByLabel('Wrapping').nth(2).selectOption('box');
await at(2);
for (const t of ['Video games', 'Computers and Linux']) {
  await p.getByRole('checkbox', { name: t }).check();
  await p
    .getByLabel('How well: ' + t)
    .getByRole('button', { name: 'very well' })
    .click();
}
await at(1);
await p.getByRole('radio', { name: 'Birthday' }).check();
assert.equal(await p.getByLabel(/^Title/).inputValue(), 'Happy birthday!');
await at(4);
await p.getByLabel('Way-out word').fill('dość tego');
await at(3);
// Songs: a WAV with a quiet and a loud part, and a broken file
const sr = 16000,
  len = sr * 40,
  w = Buffer.alloc(44 + len * 2);
w.write('RIFF', 0);
w.writeUInt32LE(36 + len * 2, 4);
w.write('WAVEfmt ', 8);
w.writeUInt32LE(16, 16);
w.writeUInt16LE(1, 20);
w.writeUInt16LE(1, 22);
w.writeUInt32LE(sr, 24);
w.writeUInt32LE(sr * 2, 28);
w.writeUInt16LE(2, 32);
w.writeUInt16LE(16, 34);
w.write('data', 36);
w.writeUInt32LE(len * 2, 40);
for (let i = 0; i < len; i++)
  w.writeInt16LE(Math.sin(i / 6 + (Math.floor(i / sr) % 5)) * (i > sr * 20 ? 25000 : 4000), 44 + i * 2);
await choose(
  [
    { name: '03 - Some Band - First Song (Official Video).wav', mimeType: 'audio/wav', buffer: w },
    { name: 'Second Song.wav', mimeType: 'audio/wav', buffer: w },
    { name: 'broken.mp3', mimeType: 'audio/mpeg', buffer: Buffer.from('nope') },
  ],
  () => b('Add music files').click(),
);
await p.getByText('Couldn’t read broken.mp3').waitFor();
assert.deepEqual(await p.getByLabel('Song title').evaluateAll((x) => x.map((i) => i.value)), [
  'First Song',
  'Second Song',
]);
await p.getByLabel('Move the clip').first().fill('12.5');
await p.getByText('My choice, 0:12').waitFor();
// Recording a tab. This browser has no window to share, so a short tune stands in for the tab.
await p.evaluate(() => {
  navigator.mediaDevices.getDisplayMedia = async () => {
    const c = new AudioContext(),
      d = c.createMediaStreamDestination();
    for (let i = 0; i < 60; i++) {
      const o = c.createOscillator();
      o.frequency.value = 220 * 2 ** ([0, 4, 7, 12][i % 4] / 12);
      o.connect(d);
      o.start(c.currentTime + 1 + i * 0.4);
      o.stop(c.currentTime + 1.35 + i * 0.4);
    }
    return d.stream;
  };
});
await b('Record a song').click();
if (/^(firefox|webkit)$/.test(process.env.BROWSER)) {
  await p.getByText('This needs Chrome or Edge on a computer.').waitFor();
  await p.locator('.studio').getByRole('button', { name: 'Close' }).click();
} else {
  await p.locator('.studio').getByLabel('Song title').fill('Third Song');
  await b('Start').click();
  await p.getByText(/Recording, 1[0-6]s left/).waitFor();
  await b('Stop').click();
  await p.getByText('Recorded “Third Song”').waitFor();
  assert.equal(await p.getByLabel('Song title').count(), 3);
  step('recording a song');
  await p
    .getByLabel('Song title')
    .last()
    .locator('xpath=ancestor::div[contains(@class,"item")]')
    .getByRole('button', { name: 'Remove' })
    .click();
}
if (process.env.OLD_SONGS) {
  await at(5);
  await choose(process.env.OLD_SONGS, () => b('Load a copy or old songs').click());
  await p.locator('#out.ok').waitFor({ timeout: 60000 });
  step(await p.locator('#out').innerText());
}
assert.deepEqual(await need(), [850, 1700, 2550]);
await p.waitForTimeout(900);
await shot('creator', true);
await p.reload();
assert.equal(await p.getByLabel('Way-out word').inputValue(), 'dość tego');
step('the draft survives a reload');
await at(5);
// The store is full, so there is the file and the way for people with their own copy
storeWorks = false;
await b('Make the link').click();
await p.getByText('The online store is full for now').waitFor();
await b('Make the file to send').waitFor();
await p.getByText('I run my own copy').click();
const name = await save('Make a link and a file to upload'),
  link = await linkOf(),
  sealed = readFileSync(`${tmp}/${name}`, 'utf8');
step(await p.locator('#out').innerText());
assert.ok(!sealed.includes('AAAA-BBBB') && !sealed.includes(link.split('.').pop()));
storeWorks = true;
await b('Make the link').click();
await b('Take the gift back').waitFor();
const online = await linkOf();
assert.match(online, /#c=[\w-]{22}\.[\w-]{43}$/);
assert.ok(![...shelf.values()].some((x) => String(x).includes(online.split('.').pop())));
await shot('online');
await save('Save my copy');
await b('Try it').click();
await b('Give me 100 points').click();
await b('Back to the creator').click();
await b('Make the link').waitFor();

// Playing
const visit = async (u) => {
  await p.goto('about:blank');
  await p.goto(u);
};
await visit(small);
await p.locator('.game').first().waitFor();
assert.equal(await p.locator('#app h1').innerText(), 'Something is hidden here');
await visit(locked);
await p.getByLabel('Password').fill('nope nope');
await b('Open').click();
await p.getByText('That isn’t the password.').waitFor();
await p.getByLabel('Password').fill('sesame street');
await b('Open').click();
await p.getByText('Opens on').waitFor();
assert.match(await p.locator('.big').innerText(), /\d+ days \d\d:\d\d:\d\d/);
step('password and opening date');
await visit(online);
await p.locator('.game').first().waitFor();
assert.equal(await p.locator('.game').count(), 57);
step('a big gift from the online store');
const [id, was] = [...shelf][0];
shelf.clear();
{
  const later = await ctx.newPage();
  watch(later);
  await later.clock.install();
  await later.goto(online);
  await later.getByText('This gift isn’t here').waitFor();
  shelf.set(id, was);
  await later.clock.runFor(21000);
  await later.locator('.game').first().waitFor();
  await later.close();
}
step('a gift that comes later opens by itself');
await visit(link);
await p.locator('.game').first().waitFor();
assert.equal(await p.locator('.game').count(), 57);
await p.waitForTimeout(700);
await shot('player');
const game = (n) =>
  p.locator('.game', { has: p.locator('b', { hasText: new RegExp(`^${n.replace('?', '\\?')}$`) }) }).click();
const back = async () => {
  await b('Give up').click();
  await b('Back to the games').click();
};
await game('Crit check');
await p.waitForTimeout(300);
const r = await b('Fire').boundingBox();
await p.mouse.move(r.x + 9, r.y + 9);
await p.mouse.down();
assert.match(await p.locator('.msg').innerText(), /Miss|Hit|Crit/);
await p.waitForTimeout(100);
await p.mouse.up();
assert.equal(await p.locator('.pips .now').count(), 1);
await back();
step('Crit check fires on press, once');
await game('Deep dive');
const dive = new Map(
  readFileSync('data/questions/dive.txt', 'utf8')
    .split('\n')
    .filter((l) => /:\s/.test(l))
    .map((l) => {
      const i = l.search(/:\s/);
      return [
        l.slice(0, i),
        l
          .slice(i + 1)
          .split(' / ')
          .map((x) => x.split(',')[0].split('|')[0].trim()),
      ];
    }),
);
for (let i = 0; i < 5; i++) {
  await p.getByText(`Prompt ${i + 1} of 5`).waitFor();
  await p.getByLabel('Your answer').fill(dive.get(await p.locator('.dive h3').innerText())[i]);
  await p.keyboard.press('Enter');
  await p.locator('.tier').waitFor();
  assert.ok((await p.locator('.tier').innerText()).includes(`+${[10, 30, 60, 85, 100][i]} points`));
}
await p.locator('.score').waitFor();
await p.waitForTimeout(1100);
assert.equal(await p.locator('.score').innerText(), '78');
await b('Back to the games').click();
step('Deep dive pays 10, 30, 60, 85 and 100');
await game('Name that tune');
await p.getByRole('button', { name: /Play 1 second/ }).click();
await p.waitForTimeout(300);
await back();
await game('Flag peek');
assert.ok(await p.locator('.flag img').evaluate((i) => i.decode().then(() => i.naturalWidth > 0)));
await back();

// New games, played for real
await game('Pairs');
for (let i = 0, seen = {}; i < 60 && !(await p.locator('.score').count()); i++) {
  const c = p.locator('.pairs button'),
    known = Object.values(seen).find((x) => x.length === 2 && !x.done),
    pick = known ? known : null;
  if (pick) {
    for (const k of pick) await c.nth(k).click();
    pick.done = true;
    if (Object.values(seen).filter((x) => x.done).length === 8) break;
    continue;
  }
  const flat = Object.values(seen).flat(),
    next = [...Array(16).keys()].filter((k) => !flat.includes(k)).slice(0, 2);
  for (const k of next) {
    await c.nth(k).click();
    (seen[await c.nth(k).locator('.art').innerHTML()] ??= []).push(k);
  }
  const same = Object.values(seen).find((x) => x.length === 2 && next.every((k) => x.includes(k)));
  if (same) same.done = true;
  else await p.waitForTimeout(800);
  if (Object.values(seen).filter((x) => x.done).length === 8) break;
}
await b('Continue').click();
await p.getByText(/All eight pairs/).waitFor();
await b('Back to the games').click();
step('Pairs');
await game('Quick sums');
for (let i = 0; i < 16; i++) {
  const [x, op, y] = (await p.locator('.big').innerText()).split(' ');
  await p.getByLabel('Answer').fill(String({ '+': +x + +y, '−': x - y, '×': x * y, '÷': x / y }[op]));
  await p.keyboard.press('Enter');
}
await p.getByText('All 16').waitFor();
await b('Back to the games').click();
step('Quick sums');
await game('Speed typing');
const text = await p.locator('.typing').getAttribute('aria-label');
const field = p.getByLabel('Type the text here');
await field.pressSequentially(text.slice(0, 20) + '#', { delay: 8 });
await p.waitForFunction(() => +document.querySelector('.live b').textContent > 0);
await p.getByText('Mistakes: 1').waitFor();
await field.press('Backspace');
await p.getByText('Mistakes: 0').waitFor();
await field.pressSequentially(text.slice(20), { delay: 8 });
await b('Continue').click();
await p.getByText(/0 mistakes/).waitFor();
await b('Back to the games').click();
step('Speed typing');
await game('Word search');
const letters = await p.locator('.search button').allInnerTexts(),
  words = await p.locator('.names span').allInnerTexts();
await shot('game-search');
await place(p.locator('.search'));
for (const [k, word] of words.entries()) {
  const at = letters
    .flatMap((_, i) =>
      [
        [1, 0],
        [0, 1],
        [1, 1],
      ].map(([dx, dy]) => [...word].map((_, n) => [(i % 10) + dx * n, ((i / 10) | 0) + dy * n])),
    )
    .find((c) => c.every(([x, y], n) => x < 10 && y < 10 && letters[y * 10 + x] === word[n]));
  // From the whole grid, because a letter that has just been found grows for a moment.
  const q = await place(p.locator('.search')),
    box = ([x, y]) => [q.x + ((x + 0.3) * q.width) / 10, q.y + ((y + 0.3) * q.height) / 10],
    s = box(at[0]),
    e = box(at.at(-1));
  if (k % 2) {
    await p.mouse.click(...s);
    await p.mouse.click(...e);
  } else {
    await p.mouse.move(...s);
    await p.mouse.down();
    await p.mouse.move(...e, { steps: 4 });
    await p.mouse.up();
  }
  await p.locator('.names .okay').nth(k).waitFor();
}
await b('Continue').click();
await p.getByText('You found every word.').waitFor();
await b('Back to the games').click();
step('Word search, by drag and by click');
await game('Picture logic');
await shot('game-logic');
const clue = (await p.locator('.picross span').allInnerTexts()).map((x) => x.trim().split(/\s+/).map(Number));
// The first five spans are the columns, then one per row.
const runs = (a) => {
    const o = [];
    let n = 0;
    for (const v of [...a, 0]) {
      if (v) n++;
      else if (n) {
        o.push(n);
        n = 0;
      }
    }
    return o.length ? o : [0];
  },
  lines = Array.from({ length: 32 }, (_, m) => [0, 1, 2, 3, 4].map((i) => (m >> i) & 1));
const solve = (y, g) => {
  if (y === 5) return clue.slice(0, 5).every((c, x) => runs(g.map((l) => l[x])).join() === c.join()) ? g : null;
  for (const l of lines)
    if (runs(l).join() === clue[5 + y].join()) {
      const s = solve(y + 1, [...g, l]);
      if (s) return s;
    }
  return null;
};
for (const [y, l] of solve(0, []).entries())
  for (const [x, v] of l.entries())
    if (v)
      await p
        .locator('.picross button')
        .nth(y * 5 + x)
        .click();
await b('Continue').click();
await p.getByText('Every number is right.').waitFor();
await b('Back to the games').click();
step('Picture logic');
await game('Minefield');
await p.locator('.mines button').nth(27).click();
assert.ok((await p.locator('.mines .open').count()) >= 9);
await p.locator('.mines button:not(.open)').first().click({ button: 'right' });
await p.getByText('8 mines left').waitFor();
await shot('game-mines');
await back();
step('Minefield');
await game('Repeat after me');
await p.getByText('Your turn.').waitFor();
assert.equal(await p.locator('.pad').count(), 4);
await shot('game-simon');
await back();
await game('Colour code');
await p.getByText('no repeats').waitFor();
await back();
// Whoever leaves the jigsaw while its picture is still loading has left: nothing is saved after that.
{
  const q = await ctx.newPage();
  watch(q);
  await q.route('**/start-*.js', async (r) => {
    await new Promise((ok) => setTimeout(ok, 1200));
    await r.continue();
  });
  await q.goto(link);
  await q.locator('.game', { hasText: 'Jigsaw' }).click();
  await q.getByText('Cutting the picture').waitFor();
  await q.waitForTimeout(200);
  await q.getByRole('button', { name: 'Give up' }).click();
  await q.getByRole('button', { name: 'Back to the games' }).click();
  const state = () => q.evaluate(() => Object.values(localStorage).find((v) => v.includes('"plays"')));
  const left = await state();
  await q.waitForTimeout(2500);
  assert.equal(await state(), left);
  await q.close();
}
step('a game that was left saves nothing later');
for (const n of await p.locator('.game:not(:disabled) b').allInnerTexts()) {
  await game(n);
  await p.waitForTimeout(40);
  await back();
}
step('every other game starts');

// Quiet help, then enough points for the first reward, then a corrected gift
const edit = (f) =>
  p.evaluate((f) => {
    const k = Object.keys(localStorage).find((k) => localStorage[k].includes('"dive"')),
      s = JSON.parse(localStorage[k]);
    f.plays && (s.plays = { dive: f.plays });
    for (const g of f.best || []) s.best[g] = 100;
    localStorage[k] = JSON.stringify(s);
  }, f);
await edit({ plays: 30 });
await p.reload();
await p.getByText(/of 680 points/).waitFor();
step('30 tries lower 850 points to 680');
await edit({ plays: 1, best: 'wordle tunes groups flags dive code memory crit odd'.split(' ') });
await p.reload();
await b('Open Reward 1').click();
await p.getByText('AAAA-BBBB-CCCC').waitFor();
await p.getByText('Have fun!').waitFor();
await p.goto(url + 'create.html');
await p.getByLabel('What’s inside').first().fill('AAAA-BBBB-DDDD');
await at(5);
storeWorks = false;
await b('Make the link').click();
await p.getByText('I run my own copy').click();
await save('Make a link and a file to upload');
assert.equal(await linkOf(), link);
await visit(link);
await p.getByText('AAAA-BBBB-DDDD').waitFor();
step('a corrected gift keeps its link and the progress');

// The landscape reacts to a click on empty space, and a button over it keeps its own click.
const reacts = await p.evaluate(async () => {
  for (const e of document.querySelectorAll('#scene [data-act]')) {
    const r = e.getBoundingClientRect(),
      [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
    const at = { bubbles: true, clientX: x, clientY: y };
    document.querySelector('.snd').dispatchEvent(new MouseEvent('click', at));
    if (e.getAnimations({ subtree: true }).some((a) => !a.animationName)) return 'reacts under a text';
    document.body.dispatchEvent(new MouseEvent('click', at));
    if (e.getAnimations({ subtree: true }).some((a) => !a.animationName)) return 'yes';
  }
  return 'no';
});
assert.equal(reacts, 'yes');
step('the landscape reacts');

// The hidden way out: a wrong word only closes the box
const blank = async () => {
  await p.evaluate(() => scrollTo(0, 1e6));
  const g = await p.locator('.games').boundingBox();
  await p.mouse.dblclick(g.x + 200, g.y + g.height + 40);
};
await blank();
await p.locator('.aux').fill('nope');
await p.keyboard.press('Enter');
await p.locator('.aux').waitFor({ state: 'detached' });
await p.waitForTimeout(500);
await blank();
await p.locator('.aux').fill('Dosc tego');
await p.keyboard.press('Enter');
await p.locator('.scratch canvas').waitFor();
await p.waitForTimeout(500);
await shot('wrapped');
const s = await place(p.locator('.scratch canvas'));
await p.mouse.move(s.x + 5, s.y + 10);
await p.mouse.down();
for (let y = 10; y < s.height; y += 22) {
  await p.mouse.move(s.x + 5, s.y + y);
  await p.mouse.move(s.x + s.width - 5, s.y + y, { steps: 5 });
}
await p.mouse.up();
await p.getByRole('link', { name: 'https://example.com/ticket' }).click({ trial: true });
for (let i = 0; i < 4; i++) await b('Unwrap Reward 3').click();
const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('link', { name: 'Save letter.txt' }).click()]);
assert.equal(readFileSync(await d.path(), 'utf8'), 'hello');
step('hidden word, scratch card, box, file');
await p.setViewportSize({ width: 380, height: 800 });
const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= 380);
assert.ok(await fits());
await p.goto(url + 'create.html');
for (let i = 0; i < 6; i++) {
  await at(i);
  assert.ok(await fits(), 'step ' + i);
}

// Snake on a phone: a swipe turns it wherever the finger starts, and the page stays where it is.
{
  const phone = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true }),
    t = await phone.newPage();
  await skip(phone);
  watch(t);
  await t.goto(link);
  await t.locator('.game').first().waitFor();
  await t.locator('[data-game=snake]').click();
  await t.locator('.snake').waitFor();
  await t.waitForTimeout(700);
  const cdp = (process.env.BROWSER || 'chromium') === 'chromium' && (await phone.newCDPSession(t));
  // Real touches where the browser has them, otherwise events that look like them.
  const swipe = async (x, y, dx, dy) => {
    const at = (type, k) =>
      cdp
        ? cdp.send('Input.dispatchTouchEvent', {
            type: 'touch' + type,
            touchPoints: type === 'End' ? [] : [{ x: x + dx * k, y: y + dy * k }],
          })
        : t.evaluate(
            ([type, x, y]) =>
              (document.elementFromPoint(x, y) || document.body).dispatchEvent(
                new PointerEvent('pointer' + type, { bubbles: true, isPrimary: true, clientX: x, clientY: y }),
              ),
            [{ Start: 'down', Move: 'move', End: 'up' }[type], x + dx * k, y + dy * k],
          );
    await at('Start', 0);
    for (let k = 1; k <= 4; k++) await at('Move', k * 12);
    await at('End', 4 * 12);
  };
  const head = () => t.evaluate(() => [...document.querySelectorAll('.snake i')].findIndex((i) => i.matches('.head'))),
    top = () => t.evaluate(() => scrollY),
    pen = await t.locator('.snake').boundingBox();
  const row = Math.floor((await head()) / 13);
  // Up from the board, then to the right from under the whole game
  await swipe(pen.x + 200, pen.y + 200, 0, -1);
  const from = await top();
  await t.waitForFunction((r) => {
    const i = [...document.querySelectorAll('.snake i')].findIndex((i) => i.matches('.head'));
    return i >= 0 && Math.floor(i / 13) < r;
  }, row);
  await swipe(100, 780, 1, 0);
  const col = (await head()) % 13;
  await t.waitForFunction((c) => {
    const i = [...document.querySelectorAll('.snake i')].findIndex((i) => i.matches('.head'));
    return i >= 0 && i % 13 > c;
  }, col);
  await swipe(100, 780, 0, -1);
  assert.equal(await top(), from, 'the page moved under the finger');
  await t.getByRole('button', { name: 'Give up' }).click();
  await t.getByRole('button', { name: 'Back to the games' }).click();
  await t.locator('.game').first().waitFor();
  assert.equal(await t.evaluate(() => document.documentElement.classList.contains('steady')), false);
  await phone.close();
}
step('snake turns with a swipe from anywhere, and the page stays');

// The same way out on a phone, with taps
const f = await (
  await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true })
).newPage();
await skip(f.context());
watch(f);
await f.goto(link);
await f.locator('.game').first().waitFor();
await f.evaluate(() => scrollTo(0, 1e6));
const g = await f.locator('.games').boundingBox();
for (let i = 0; i < 2; i++) await f.touchscreen.tap(g.x + 150, g.y + g.height + 40);
await f.locator('.aux').fill('dosc tego');
await f.keyboard.press('Enter');
await f.getByText('AAAA-BBBB-DDDD').waitFor();
step('hidden word with taps on a phone');

// Looks
await p.setViewportSize({ width: 1000, height: 640 });
for (const t of ['paper', 'arcade', 'love', 'halloween', 'spring', 'thanks', 'graduation', 'christmas', 'neutral']) {
  await at(1);
  await p.locator(`[data-key=look-${t}] input`).check();
  await at(5);
  await b('Try it').click();
  await p.locator('.game').first().waitFor();
  await p.waitForTimeout(500);
  await shot('theme-' + t);
  await b('Back to the creator').click();
  await b('Make the link').waitFor();
}
// The one-file version from the disk
await p.goto('file://' + process.cwd() + '/unwrap-quest-try.html#create');
await maker(p);
await p.getByLabel('What’s inside').fill('X-Y-Z');
await at(5);
await b('Make the link').click();
await visit(await linkOf());
await p.locator('.game').first().waitFor();
step('one-file version');
assert.deepEqual(errors, []);
await browser.close();
server.close();
console.log('browser tests passed');
