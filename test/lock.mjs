// A question or a PIN in front of a gift: the store gives it only to somebody who knows the answer, and only ten wrong ones are allowed.
import assert from 'node:assert/strict';
import { browser } from './open.mjs';
import { person, step, errors, server, shelf, url, tmp } from './people.mjs';
import { maker } from './skip.js';
const b = (p, name) => p.getByRole('button', { name, exact: true });
const giver = await person(),
  at = (i) => giver.locator('.steps button').nth(i).click(),
  link = () => giver.getByLabel('Link to send').inputValue();
await giver.goto(url + 'create.html');
await maker(giver);
await giver.getByLabel('What’s inside').fill('AAAA-BBBB');
await at(4);
await giver.getByLabel('Link and question').check();
await giver.getByLabel(/^Your question/).fill('Which boat was Mruczek on?');
await giver.getByLabel(/^The right answer/).fill('mruczek');
await giver.getByText('The question gives the answer away.').waitFor();
await giver.getByLabel(/^The right answer/).fill('Żółta Łódź');
// The giver tries the lock before anybody else does.
await b(giver, 'See what they will see').click();
const sample = giver.locator('.vault-sample');
await sample.getByLabel('Your answer').fill('red');
await b(sample, 'Open').click();
await sample.getByText('9 tries left').waitFor();
await sample.getByLabel('Your answer').fill('zolta lodz');
await b(sample, 'Open').click();
await sample.waitFor({ state: 'detached' });
step('the giver tries the question');
await at(5);
// A file can't count, so there is none.
await b(giver, 'Make a file').click();
await giver.getByText('A file can’t count wrong answers.').waitFor();
await b(giver, 'Make the link').click();
await giver.getByText('No wrong answers so far.').waitFor();
assert.match(await link(), /#c=/);
assert.ok(!shelf.texts().some((t) => /Mruczek|zolta|Żółta|AAAA/.test(t)), 'the store can read it');

const friend = await person({ viewport: { width: 390, height: 800 } });
await friend.goto(await link());
await friend.getByRole('heading', { name: 'Which boat was Mruczek on?' }).waitFor();
assert.equal(await friend.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
const say = async (p, word) => {
  await p.getByLabel('Your answer').fill(word);
  await b(p, 'Open').click();
};
await say(friend, 'the red one');
await friend.getByText('That isn’t the answer.').waitFor();
await friend.getByText('9 tries left').waitFor();
await say(friend, 'ŻÓŁTA łódź');
await friend.locator('.vault.yes').waitFor();
await friend.locator('.game').first().waitFor();
await friend.reload();
await friend.locator('.game').first().waitFor();
assert.equal(await friend.locator('.vault').count(), 0);
step('the right answer opens the gift, and it is asked for once');

// Somebody else got hold of the link.
const thief = await person();
await thief.goto(await link());
for (let left = 8; left > 0; left--) {
  await say(thief, 'guess ' + left);
  await thief.getByText(left === 1 ? 'This is the last try.' : left + ' tries left').waitFor();
}
await say(thief, 'one more');
await thief.getByText('This gift has locked itself').waitFor();
await friend.reload();
await friend.getByText('This gift has locked itself').waitFor();
await b(giver, 'Look again').click();
await giver.getByText('Locked after ten wrong answers.').waitFor();
await b(giver, 'Let them try again').click();
await giver.getByText('No wrong answers so far.').waitFor();
await friend.reload();
await friend.locator('.game').first().waitFor();
step('ten wrong answers lock it, and the giver opens it again');

// A PIN, and the answer from before is of no use any more.
await at(4);
await giver.getByLabel('Link and PIN').check();
const pin = giver.getByLabel('PIN to open it'),
  first = await pin.inputValue();
assert.match(first, /^\d{6}$/);
await b(giver, 'Another PIN').click();
await giver.waitForFunction((was) => document.querySelector('.digits input').value !== was, first);
await giver.waitForTimeout(1200);
await pin.fill('12 ab');
await giver.getByText('At least 4 characters, 2 more.').waitFor({ state: 'hidden' });
assert.equal(await pin.inputValue(), '12');
await at(5);
await b(giver, 'Make the link').click();
await giver.getByText('The PIN needs at least four digits.').filter({ visible: true }).first().waitFor();
await pin.fill('2468');
await at(5);
await b(giver, 'Make the link').click();
await giver.getByText('Tell them the PIN some other way than the link.').waitFor();
await friend.goto('about:blank');
await friend.goto(await link());
await friend.getByRole('heading', { name: 'Type the PIN' }).waitFor();
assert.equal(await friend.locator('.digits i').count(), 4);
await friend.getByLabel('PIN').pressSequentially('1111');
await friend.getByText('That isn’t the PIN.').waitFor();
await friend.screenshot({ path: tmp + '/pin.png' });
await friend.getByLabel('PIN').pressSequentially('2468');
await friend.locator('.vault.yes').waitFor();
// The moon behind the page is a lock too and opens with it.
await friend.waitForFunction(() => getComputedStyle(document.querySelector('.place .latch')).rotate === '90deg');
await friend.locator('.game').first().waitFor();
step('a PIN, digit by digit');
assert.deepEqual(errors, []);
console.log('lock tests passed');
await browser.close();
server.close();
