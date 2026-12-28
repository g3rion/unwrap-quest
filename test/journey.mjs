// What came with 0.9: the map, a code that shows itself sign by sign, the final challenge and the new wrappings.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { browser } from './open.mjs';
import { skip, maker } from './skip.js';
const tmp = process.env.OUT || '/tmp/unwrap-quest-test',
  errors = [],
  step = (t) => console.log('ok:', t);
mkdirSync(tmp, { recursive: true });
const server = createServer((q, r) => {
  const f = 'docs/' + (new URL(q.url, 'http://x').pathname.slice(1) || 'index.html');
  r.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : 'text/html');
  try {
    r.end(readFileSync(f));
  } catch (e) {
    r.writeHead(404).end();
  }
}).listen(0);
const url = `http://localhost:${server.address().port}/`,
  c = await browser.newContext({ viewport: { width: 1000, height: 900 } });
await skip(c);
const p = await c.newPage();
p.setDefaultTimeout(15000);
p.on('pageerror', (e) => errors.push(e.message));
const b = (name, where = p) => where.getByRole('button', { name, exact: true }),
  at = (n) => p.locator('.steps button').nth(n).click();

// The giver: five rewards, each one wrapped in something else. The last one is a code that shows itself.
const WRAPS = ['Sealed envelope', 'Balloon to burst', 'Chest with a lock', 'Block of ice'];
await p.goto(url + 'create.html');
await maker(p);
for (let i = 0; i < 4; i++) await b('Add a reward').click();
for (let i = 0; i < 5; i++)
  await p
    .getByLabel('What’s inside')
    .nth(i)
    .fill(i < 4 ? `INSIDE-${i}` : 'WXYZ-1234-QRST');
for (let i = 0; i < 4; i++) await p.getByLabel('Wrapping').nth(i).selectOption({ label: WRAPS[i] });
await p
  .getByLabel(/^Show a code sign by sign/)
  .nth(4)
  .check();
for (let i = 0; i < 5; i++)
  await p
    .locator('.need')
    .nth(i)
    .fill(String([10, 20, 30, 40, 400][i]));
await at(2);
assert.ok(await p.getByLabel(/^A final challenge/).isChecked());
await at(5);
await b('Make the link').click();
const link = await p.getByLabel('Link to send').inputValue();
step('a gift with the new wrappings');

// The points are put straight into the browser's memory.
await p.goto('about:blank');
await p.goto(link);
await p.locator('.trail .game').first().waitFor();
const points = async (best) => {
  await p.evaluate((best) => {
    const k = Object.keys(localStorage).find((k) => /^keyhunt-/.test(k) && localStorage[k].includes('"best"')),
      s = JSON.parse(localStorage[k]);
    localStorage[k] = JSON.stringify({ ...s, best });
  }, best);
  await p.reload();
  await p.locator('.trail .game').first().waitFor();
};
const signs = () => p.locator('.peek span:not(.sep)').allTextContents();
assert.equal((await signs()).join(''), '');
assert.equal(await p.locator('.trail .stop').count(), 5);
const pin = () => p.locator('.pin').evaluate((e) => [parseFloat(e.style.left), parseFloat(e.style.top)]);
const from = await pin();
await points({ odd: 100, crit: 100 });
const half = (await signs()).filter(Boolean).length;
assert.ok(half > 3 && half < 9, `${half} signs with half of the points`);
assert.notDeepEqual(await pin(), from);
// Nothing on the map lies on something else
const spots = await p
  .locator('.trail :is(.game, .stop)')
  .evaluateAll((all) => all.map((e) => [parseFloat(e.style.left), parseFloat(e.style.top)]));
spots.forEach(([x, y], i) =>
  spots.slice(i + 1).forEach(([u, v]) => assert.ok(Math.hypot(x - u, y - v) > 80, 'too close on the map')),
);
await p.screenshot({ path: tmp + '/map.png' });
step(`the map: the pin moves, and ${half} of 12 signs show`);

await b('Show tiles').click();
await p.locator('.gamegrid .game').first().waitFor();
await p.reload();
await p.locator('.gamegrid .game').first().waitFor();
await b('Show the map').click();
await p.locator('.trail .game').first().waitFor();
step('map and tiles, and the choice stays');

// A game from the map and back: the pin walks on.
const before = await pin();
await p.locator('.trail [data-game=quick]').click();
await b('Give up').click();
await b('Back to the games').click();
await p.locator('.trail .game').first().waitFor();
assert.deepEqual(await pin(), before);
step('a game starts from the map');

// The wrappings
const open = async (i) => {
  await b(`Open Reward ${i + 1}`).click();
  const key = p.locator('.key').nth(i);
  await key.locator('.parcel').waitFor();
  await p.locator('.veil').waitFor({ state: 'detached' });
  return key;
};
for (const [i, taps] of [
  [0, 2],
  [1, 5],
]) {
  const key = await open(i);
  for (let n = 0; n < taps; n++) await b(`Unwrap Reward ${i + 1}`, key).click({ force: true });
  await key.getByText(`INSIDE-${i}`).waitFor();
}
{
  const key = await open(2),
    want = (await key.locator('.code').innerText()).trim().split(/\s+/);
  for (let i = 0; i < 3; i++)
    for (let n = 0; n < 4 && (await key.locator('.wheel').nth(i).innerText()) !== want[i]; n++)
      await key.locator('.wheel').nth(i).click();
  await key.getByText('INSIDE-2').waitFor();
}
{
  // From the keyboard
  const key = await open(3);
  await b('Unwrap Reward 4', key).focus();
  for (let n = 0; n < 5; n++) await p.keyboard.press('Enter');
  await key.getByText('INSIDE-3').waitFor();
}
step('envelope, balloon, chest and ice');

// The final challenge. Going back keeps the reward closed, skipping opens it, and so does winning.
await points({ odd: 100, crit: 100, quick: 100, code: 100 });
assert.equal((await signs()).filter((x) => !x).length, 1);
await b('Open Reward 5').click();
await b('Back to the games').click();
await b('Open Reward 5').click();
for (let i = 0; i < 10; i++) await p.locator('.sparks button').last().dispatchEvent('click');
await p.locator('.nine').waitFor();
const nums = (await p.locator('.nine button').allTextContents()).map(Number).sort((x, y) => x - y);
await b(String(nums[8])).click(); // a wrong one changes nothing
for (const n of nums) await b(String(n)).click();
await p.locator('.dial').waitFor();
await p.screenshot({ path: tmp + '/final.png' });
await p.evaluate(
  () =>
    new Promise((ok) => {
      const angle = (x, y) => ((Math.atan2(x - 100, 100 - y) * 180) / Math.PI + 360) % 360;
      (function go() {
        const e = document.querySelector('.dial'),
          stop = document.querySelector('.lockbody .main');
        if (!e || !stop) return ok();
        const [x, y] = e
            .querySelector('.zone')
            .getAttribute('d')
            .match(/[\d.]+/g)
            .map(Number),
          hand = parseFloat(e.querySelector('.hand').getAttribute('transform')?.slice(7) || 0);
        if ((hand - angle(x, y) + 350) % 360 < 25) stop.click();
        requestAnimationFrame(go);
      })();
    }),
);
await p.getByText('WXYZ-1234-QRST').waitFor();
await p.getByText('That’s everything!').waitFor();
// The game they played most often is worth a line only when one of them leads.
const often = p.getByText(/^Played most often/),
  plays = async (plays) => {
    await p.evaluate((plays) => {
      const k = Object.keys(localStorage).find((k) => /^keyhunt-/.test(k) && localStorage[k].includes('"plays"'));
      localStorage[k] = JSON.stringify({ ...JSON.parse(localStorage[k]), plays });
    }, plays);
    await p.reload();
    await p.getByText('That’s everything!').waitFor();
    return often.count();
  };
assert.equal(await plays({ odd: 1, crit: 1, quick: 1 }), 0);
assert.equal(await plays({ odd: 2, crit: 2, quick: 1 }), 0);
assert.equal(await plays({ odd: 1, crit: 3, quick: 1 }), 1);
step('the final challenge, all three locks');

// On a phone nothing sticks out, on the map or in the final
await p.setViewportSize({ width: 360, height: 760 });
await p.waitForTimeout(400);
assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 360));
const right = await p
  .locator('.trail :is(.game, .stop)')
  .evaluateAll((all) => Math.max(...all.map((e) => e.getBoundingClientRect().right)));
assert.ok(right <= 360, `ends at ${right}`);
step('the map on a phone');
assert.deepEqual(errors, []);
await browser.close();
server.close();
console.log('journey tests passed');
