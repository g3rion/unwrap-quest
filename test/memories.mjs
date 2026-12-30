// What came with 0.14: who it's from, notes on the way, what was won, a page to keep, giving back.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { maker } from './skip.js';
import { person, url, tmp, errors, step, server } from './people.mjs';
import { browser } from './open.mjs';
const p = await person({ viewport: { width: 390, height: 850 }, acceptDownloads: true }),
  b = (name, where = p) => where.getByRole('button', { name, exact: true }),
  at = (n) => p.locator('.steps button').nth(n).click();

// The giver
await p.goto(url + 'create.html');
await maker(p);
await at(5);
assert.ok((await p.locator('.overview li').count()) > 4, 'a last look before sending');
assert.match(await p.locator('.overview').innerText(), /signed/i);
await at(0);
await p.getByLabel('Kind of reward').selectOption({ label: 'Coupon from you' });
await p.getByLabel('What is it good for?').fill('A dinner');
await p.getByLabel('Good until').fill('2099-05-04');
await b('Add a reward').click();
await p.getByLabel('What’s inside').fill('CODE-123');
await p.locator('.need').nth(0).fill('200');
await p.locator('.need').nth(1).fill('300');
await at(1);
await p.getByLabel(/^Signed/).fill('Ala <b>&');
for (const [i, text] of ['First <i>one', 'Second'].entries()) {
  await b('Add a note').click();
  await p.getByRole('textbox', { name: `Note ${i + 1}` }).fill(text);
}
await at(2);
await p.getByLabel(/^A final challenge/).uncheck();
await at(5);
assert.doesNotMatch(await p.locator('.overview').innerText(), /signed/i);
await b('Make the link').click();
const link = await p.getByLabel('Link to send').inputValue();
step('the giver writes notes and looks everything over');

// Who it's from, for somebody who has never seen the page
const fresh = await (await browser.newContext()).newPage();
await fresh.goto(link);
await fresh.getByText('Ala <b>&').first().waitFor();
await fresh.getByText(/No account, no payment/).waitFor();
await fresh.close();
step('the first page says who it is from');

await p.goto('about:blank');
await p.goto(link);
await p.locator('.trail .game').first().waitFor();
const back = async (best) => {
  await p.evaluate((best) => {
    const k = Object.keys(localStorage).find((k) => /^keyhunt-/.test(k) && localStorage[k].includes('"best"'));
    localStorage[k] = JSON.stringify({ ...JSON.parse(localStorage[k]), best });
  }, best);
  await p.reload();
  await p.locator('.trail .game').first().waitFor();
};
assert.equal(await p.locator('.chance.on').count(), 0);
await back({ odd: 100, crit: 60 });
await p.locator('.chance.on').first().click();
await p.getByText('First <i>one').waitFor();
await b('Fold it up').click();
step('a note lies on the way');

await back({ odd: 100, crit: 100, quick: 100 });
for (let i = 0; i < 2; i++) {
  await p.locator('.key .main').first().click();
  await p.locator('.veil').waitFor({ state: 'detached' });
  await p.waitForTimeout(500);
  if (await b('Skip').count()) await b('Skip').click();
}
await p.locator('.after-all').waitFor();
await p.locator('.loot').click();
await p.getByText('CODE-123').last().waitFor();
await p.getByLabel('Used already').last().check();
await p.reload();
await p.locator('.loot').click();
assert.ok(await p.getByLabel('Used already').last().isChecked(), 'the tick stays');
step('everything won is in one place');

const [file] = await Promise.all([p.waitForEvent('download'), b('Save as a page to keep').last().click()]);
await file.saveAs(tmp + 'keepsake.html');
const page = readFileSync(tmp + 'keepsake.html', 'utf8');
assert.ok(
  page.includes('CODE-123') && page.includes('May 4, 2099') && page.includes('First &#60;i&#62;one'),
  'the page holds the reward and the note',
);
assert.ok(!/<b>&|<i>one|<script|https?:\/\/(?!www\.w3)/.test(page), 'nothing runs in it and nothing is loaded');
writeFileSync(tmp + 'keepsake.html', '');
step('the page to keep');

// In a context of its own, because the others skip the short way to make a gift.
const answer = await (await browser.newContext()).newPage();
answer.on('pageerror', (e) => errors.push(e.message));
await answer.goto(new URL(await p.locator('.after-all a').getAttribute('href'), p.url()).href);
await answer.getByText('A new gift in the same look, this time from you.').waitFor();
await answer.getByRole('button', { name: 'Set everything myself' }).waitFor();
const typed = await answer.locator('input').evaluateAll((all) => all.map((e) => e.value));
assert.ok(typed.includes('Ala <b>&'), 'the giver’s name is where the recipient’s goes');
step('giving something back');

// Starting over says what goes, and what was decided stays decided.
await answer.close();
await p.evaluate(() => {
  const k = Object.keys(localStorage).find((k) => /^keyhunt-/.test(k) && localStorage[k].includes('"best"'));
  localStorage[k] = JSON.stringify({ ...JSON.parse(localStorage[k]), picked: { box: 1 }, torn: { coupon: 5 } });
});
await p.reload();
await b('Start over').click();
await p.getByText('The rewards you have won close again').waitFor();
await b('Start over', p.locator('dialog')).click();
await p.locator('.finale').waitFor({ state: 'detached' });
const kept = await p.evaluate(() =>
  JSON.parse(Object.entries(localStorage).find(([k, v]) => /^keyhunt-/.test(k) && v.includes('"best"'))[1]),
);
assert.deepEqual([kept.found, kept.best, kept.picked, kept.torn], [{}, {}, { box: 1 }, { coupon: 5 }]);
step('starting over');

// A link out of the middle of a sentence
const tail = await person();
for (const bad of [link + '.', link + ').', link.replace('#g=', '#g%3D')]) {
  await tail.goto('about:blank');
  await tail.goto(bad);
  await tail.locator('.trail .game').first().waitFor();
  assert.equal(tail.url(), link);
}
assert.equal(await tail.locator('.unkept').count(), 0);
await tail.goto(url);
await tail.getByRole('button', { name: 'Open a gift' }).click();
await tail.getByLabel('Link to the gift').fill(`Look (${link}).`);
await tail.getByLabel('Link to the gift').press('Enter');
await tail.locator('.trail .game').first().waitFor();
step('a link with a full stop behind it');

// Browsers that can't do what a gift needs
const full = await person();
await full.addInitScript(() => {
  Storage.prototype.setItem = () => {
    throw new DOMException('full', 'QuotaExceededError');
  };
});
await full.goto(link);
await full.getByText('This browser can’t keep your points').waitFor();
for (const page of ['', 'create.html']) {
  const old = await person();
  await old.addInitScript(() => {
    window.DecompressionStream = class {
      constructor() {
        throw new TypeError('Unsupported compression format');
      }
    };
  });
  await old.goto(page ? url + page : link);
  await old.getByText(page ? 'a current browser' : 'This browser is too old').waitFor();
}
step('a browser without room, and an old one');
assert.deepEqual(errors, []);
await browser.close();
server.close();
console.log('memories tests passed');
