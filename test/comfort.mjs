// What came with 0.10: undo for everything, the preview beside, a colour and a background of one's own, larger text, and
// one gift for many people.
import assert from 'node:assert/strict';
import { browser } from './open.mjs';
import { maker } from './skip.js';
import { person, step, errors, server, shelf, url, env } from './people.mjs';
const b = (p, name) => p.getByRole('button', { name, exact: true }),
  at = (p, i) => p.locator('.steps button').nth(i).click();
const p = await person({ viewport: { width: 1440, height: 900 } });
await p.goto(url + 'create.html');
await maker(p);

// Undo and redo
const inside = p.getByLabel('What’s inside'),
  title = p.getByLabel(/^Title/),
  see = p.locator('.beside #demo');
assert.ok(await b(p, 'Undo the last change').isDisabled());
await inside.fill('ONE');
await b(p, 'Add a reward').click();
await inside.nth(1).fill('TWO');
await at(p, 1);
await p.getByRole('radio', { name: 'Birthday' }).check();
await title.fill('For Ann');
await p.keyboard.press('Control+z');
await p.waitForFunction(() => document.querySelector('.beside h1').textContent === 'Happy birthday!');
await p.keyboard.press('Control+z');
await p.waitForFunction(() => document.body.dataset.theme === 'neutral');
await b(p, 'Undo the last change').click();
// The change before was made in another step, and the creator goes there.
await inside.nth(1).waitFor();
assert.equal(await inside.nth(1).inputValue(), '');
await b(p, 'Undo the last change').click();
await p.waitForFunction(() => document.querySelectorAll('.need').length === 1);
assert.equal(await inside.first().inputValue(), 'ONE');
for (let i = 0; i < 4; i++) await b(p, 'Redo').click();
await at(p, 1);
assert.equal(await title.inputValue(), 'For Ann');
assert.ok(await b(p, 'Redo').isDisabled());
await p.waitForTimeout(400);
await p.reload();
await maker(p);
await at(p, 1);
assert.equal(await title.inputValue(), 'For Ann');
step('undo and redo');

// The preview follows whoever types
await p.getByLabel(/^Last message/).fill('See you on Sunday');
await see.getByText('See you on Sunday').waitFor();
await at(p, 0);
await inside.first().click();
await see.getByText('ONE').waitFor();
await b(p, 'The start').click();
await see.getByRole('heading', { name: 'For Ann', includeHidden: true }).waitFor();
await p.evaluate(() => scrollTo(0, 500));
assert.ok((await see.boundingBox()).y >= 0, 'the preview stays on screen');
assert.ok((await p.locator('.steps').boundingBox()).y >= 0, 'the steps stay on screen');
step('the preview beside');

// A colour and a picture
const hot = (q) => q.evaluate(() => document.body.style.getPropertyValue('--hot'));
await at(p, 1);
await b(p, 'Colour 5').click();
assert.equal(await hot(p), '#4dd0e1');
const png = Buffer.from(
  await p.evaluate(() => {
    const c = document.createElement('canvas');
    c.width = 60;
    c.height = 40;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, 60, 40);
    return c.toDataURL('image/png').split(',')[1];
  }),
  'base64',
);
await p.locator('.own-look input[type=file]').setInputFiles({ name: 'sky.png', mimeType: 'image/png', buffer: png });
await p.locator('body > .place.mine').waitFor({ state: 'attached' });
await b(p, 'Back to the landscape').click();
await p.locator('body > .place.mine').waitFor({ state: 'detached' });
await p.keyboard.press('Control+z');
await p.locator('body > .place.mine').waitFor({ state: 'attached' });
// A white picture needs a lot of cover before pale letters can be read on it.
await p.waitForFunction(() => parseInt(document.querySelector('.place.mine').style.getPropertyValue('--veil')) > 70);
step('a colour and a background of their own');

// A list of people, and a link for each. The store asks for a break once.
await at(p, 5);
await p.getByLabel('A list to paste').fill('Ann; KEY-A\nBen\tKEY-B\nCleo: KEY-A');
await b(p, 'Add them to the list').click();
await p.getByText('Two people have the same key').waitFor();
await p.getByLabel('Key or link 3').fill('');
let calls = 0;
env.PACE = { limit: async () => ({ success: ++calls !== 2 }) };
await b(p, 'Make a link for each').click();
await p.getByText('needs a short break').waitFor();
await p.getByText('Ready. 3 links').waitFor({ timeout: 40000 });
delete env.PACE;
const links = await Promise.all(['Ann', 'Ben', 'Cleo'].map((n) => p.getByLabel('Link for ' + n).inputValue()));
assert.equal(new Set(links).size, 3);
assert.equal(shelf.ids().length, 3);
const opened = async (link, name) => {
  const q = await person({ viewport: { width: 390, height: 800 } });
  await q.goto(link);
  await q.locator('.hello', { hasText: `Hi ${name}!` }).waitFor();
  assert.equal(await hot(q), '#4dd0e1');
  await q.locator('body > .place.mine').waitFor({ state: 'attached' });
  return q;
};
const q = await opened(links[1], 'Ben');
step('one gift for three people');

// Larger text, and it stays
const size = () => q.locator('.intro').evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
  small = await size();
await b(q, 'Text size: normal').click();
await b(q, 'Text size: larger').click();
assert.ok((await size()) > small * 1.3);
await q.reload();
await q.locator('.hello').waitFor();
assert.ok((await size()) > small * 1.3);
assert.equal(await q.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
step('larger text');

await b(p, 'Take these gifts back').click();
await p.getByText('the links stop working').waitFor();
assert.equal(shelf.ids().length, 0);
// Without pictures everybody's gift fits into a link of their own, with their own key.
await at(p, 1);
await b(p, 'Back to the landscape').click();
await at(p, 5);
await b(p, 'Make a link for each').click();
await p.getByText('Ready. 3 links').waitFor();
assert.match(await p.getByLabel('Link for Ann').inputValue(), /#g=/);
assert.equal(shelf.ids().length, 0);
step('small gifts stay in their links');
assert.deepEqual(errors, []);
await browser.close();
server.close();
console.log('comfort tests passed');
