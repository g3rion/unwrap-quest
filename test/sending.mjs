// What came with 0.8: coupons, voice messages, the short link with its QR code and card, the calendar, and word back to the giver.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { browser } from './open.mjs';
import { person, step, errors, server, shelf, url, tmp } from './people.mjs';
const b = (p, name) => p.getByRole('button', { name, exact: true });

const giver = await person();
await giver.goto(url + 'create.html');
await giver.getByLabel('Kind of reward').first().selectOption('coupon');
await giver.getByLabel('What is it good for?').fill('One dinner, cooked by me, and a film you pick');
await giver.getByLabel('Good until').fill('2099-02-14');
await giver.getByLabel('Points').first().fill('10');
const at = (i) => giver.locator('.steps button').nth(i).click();
await at(5);
await b(giver, 'Make the link').click();
const link = () => giver.getByLabel('Link to send').inputValue();
assert.match(await link(), /#g=/);
await b(giver, 'Make it short').click();
await giver.getByRole('img', { name: 'QR code of the link' }).waitFor();
assert.match(await link(), /#c=/);
assert.ok((await link()).length < 200);
assert.ok(!shelf.texts().some((v) => v.includes('dinner')), 'the store can read the gift');
const [qr] = await Promise.all([giver.waitForEvent('download'), b(giver, 'Save the code as a picture').click()]);
assert.equal(
  readFileSync(await qr.path())
    .subarray(1, 4)
    .toString(),
  'PNG',
);
step('a small gift gets a short link and a QR code');

// A gift that is corrected later comes with the link they have already.
const sent = await link();
await at(0);
await giver.getByLabel('What is it good for?').fill('Two dinners');
await at(5);
await b(giver, 'Make the link').click();
await giver.getByText('Ready. The link is the same as before').waitFor();
assert.equal(await link(), sent);
assert.equal(shelf.ids().length, 1);
await at(0);
await giver.getByLabel('What is it good for?').fill('One dinner, cooked by me, and a film you pick');
await at(5);
await b(giver, 'Make the link').click();
await giver.getByText('Ready. The link is the same as before').waitFor();
step('a corrected gift keeps its short link');
await giver.evaluate(() => (window.print = () => (window.printed = document.querySelector('.paper-card').innerText)));
await b(giver, 'Print a card').click();
await giver.emulateMedia({ media: 'print' });
assert.ok(await giver.locator('.paper-card').isVisible());
assert.ok(!(await giver.locator('#app').isVisible()), 'only the card gets on paper');
assert.ok(!(await giver.locator('.paper-card').innerText()).includes('dinner'), 'the card gives the reward away');
await giver.evaluate(() => dispatchEvent(new Event('afterprint')));
await giver.emulateMedia({ media: 'screen' });
assert.equal(await giver.locator('.paper-card').count(), 0);
step('a card to print');

// Without the tick nothing goes back
const quietly = await person();
await quietly.goto(await link());
await quietly.getByText('Pick a game').waitFor();
assert.equal(await quietly.getByText('can see when you opened').count(), 0);
assert.ok(!shelf.opened());
await giver.getByLabel('Tell me when it’s opened').check();
await b(giver, 'Make the link').click();
await giver.getByText('Not opened yet.').waitFor();
const friend = await person();
await friend.goto(await link());
await friend.getByText('can see when you opened it').waitFor();
// The player reads it while the word is still on its way to the giver.
for (let k = 0; k < 100 && !shelf.opened(); k++) await giver.waitForTimeout(100);
await b(giver, 'Look again').click();
await giver.getByText('✓ Opened on').waitFor();
step('the giver sees when it was opened, and the player is told');
await friend.evaluate(() => {
  for (const k of Object.keys(localStorage)) {
    const o = /^\{/.test(localStorage[k]) && JSON.parse(localStorage[k]);
    if (o?.best) localStorage[k] = JSON.stringify({ ...o, best: { odd: 100 } });
  }
});
await friend.reload();
await b(friend, 'Open Reward 1').click();
// Past the final challenge
await b(friend, 'Skip and open it').click();
await friend.locator('.coupon').waitFor();
await friend.getByText('This gift won’t stay online forever.').waitFor();
await friend.getByText('Good until February 14, 2099').waitFor();
await friend.locator('.coupon').screenshot({ path: tmp + '/coupon.png' });
const [pic] = await Promise.all([friend.waitForEvent('download'), b(friend, 'Save as a picture').click()]);
assert.equal(pic.suggestedFilename(), 'coupon.png');
await b(friend, 'Use the coupon').click();
await b(friend, 'Use it').click();
await friend.locator('.stamp').waitFor();
await friend.reload();
await friend.locator('.stamp').waitFor();
assert.equal(await b(friend, 'Use the coupon').count(), 0);
step('a coupon is used once');
await friend.getByLabel('Your answer').fill('Thank you! Żółw & <b>you</b>');
await b(friend, 'Send it back').click();
await friend.getByText('✓ Your answer is on its way.').waitFor();
assert.ok(!shelf.texts().some((v) => v.includes('Thank')), 'the store can read the answer');
await b(giver, 'Look again').click();
await giver.getByText('Thank you! Żółw & <b>you</b>').waitFor();
step('they write back, sealed');

// The opening date goes into a calendar
await at(4);
// The store can't keep a gift that opens years from now, so nothing is sent.
await giver.locator('input[type=datetime-local]').fill('2099-01-02T18:00');
await at(5);
await b(giver, 'Make the link').click();
await giver.getByText('can’t keep a gift that long').waitFor();
await giver.getByText('still brings the old gift').waitFor();
await at(4);
// 400 days still fit.
const open = new Date(Date.now() + 400 * 864e5).toISOString().slice(0, 10);
await giver.locator('input[type=datetime-local]').fill(open + 'T18:00');
await at(0);
await giver.getByLabel('Kind of reward').first().selectOption('voice');
await b(giver, 'Start recording').click();
const done = b(giver, 'Done'),
  cannot = giver.getByText('This browser can’t record your voice.');
await done.or(cannot).waitFor();
// WebKit on the test computers has no recorder, so there it's the message that counts. Safari itself can record.
if (await cannot.isVisible()) {
  assert.equal(browser.browserType().name(), 'webkit');
  await giver.getByLabel('Kind of reward').first().selectOption('coupon');
} else {
  await giver.waitForTimeout(2200);
  await b(giver, 'Done').click();
  await b(giver, 'Play the message').click();
  await b(giver, 'Stop').click();
  await b(giver, 'Play the message').waitFor();
  // To its end only in Chromium: without a sound card the clock of the sound stands still in the other two.
  if (browser.browserType().name() === 'chromium') {
    await b(giver, 'Play the message').click();
    await b(giver, 'Stop').waitFor();
    await b(giver, 'Play the message').waitFor();
  }
}
step('a voice message');
await at(5);
await b(giver, 'Make the link').click();
await giver.waitForTimeout(1500);
const later = await person();
await later.goto(await link());
const [cal] = await Promise.all([later.waitForEvent('download'), b(later, 'Add to my calendar').click()]);
const text = readFileSync(await cal.path(), 'utf8');
assert.match(text, /DTSTART:\d{8}T\d{6}Z/);
assert.ok(shelf.until() * 1000 > +new Date(open) + 89 * 864e5, 'the store keeps it for 90 days after it opens');
assert.ok(text.replace(/\r\n /g, '').includes('URL:' + (await link())));
await later.screenshot({ path: tmp + '/wait.png' });
step('the opening date for a calendar');
await giver.locator('.step5').first().waitFor();
await b(giver, 'Take the gift back').click();
await giver.getByText('Taken back.').waitFor();
assert.equal(shelf.ids().length, 0, 'the gift and all answers are gone');
step('taking it back removes everything');
assert.deepEqual(errors, []);
await browser.close();
server.close();
console.log('sending tests passed');
