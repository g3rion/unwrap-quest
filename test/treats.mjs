// What came with 0.13: one of several boxes, a reward for a task and the wheel of fortune.
import assert from 'node:assert/strict';
import { browser } from './open.mjs';
import { maker } from './skip.js';
import { person, url, tmp, errors, step, server } from './people.mjs';
const p = await person({ viewport: { width: 1000, height: 900 } }),
  b = (name, where = p) => where.getByRole('button', { name, exact: true }),
  at = (n) => p.locator('.steps button').nth(n).click(),
  item = (i) => p.locator('.item').nth(i);

// The giver
await p.goto(url + 'create.html');
await maker(p);
assert.equal(await p.getByLabel('Opens for').count(), 0, 'one reward always opens for points');
await b('Add a reward').click();
await b('Add a reward').click();
await item(0).getByLabel('What’s inside').fill('FOR-POINTS');
await item(1).getByLabel('Kind of reward').selectOption({ label: 'One of several boxes' });
assert.equal(await item(1).locator('.crate').count(), 3);
await b('Add a box').click();
await b('Remove: Box 4').click();
await item(1).getByLabel('On the box').nth(0).fill('Cinema');
await item(1).getByLabel('What’s inside').nth(0).fill('TICKET-1');
// Only one box is full, and the task asks for more games than there are.
await item(2).getByLabel('What’s inside').fill('FOR-A-TASK');
await item(2).getByLabel('Opens for').selectOption({ label: 'Different games played' });
await item(2).getByLabel('How many').fill('99');
await at(5);
await b('Make the link').click();
await p.locator('.fix').first().waitFor();
assert.deepEqual(await p.locator('.fix').allInnerTexts(), [
  'Reward 2: fill in at least two boxes.',
  'Reward 3: the task needs more games than there are.',
]);
await p.locator('.fix').first().click();
await item(1).getByLabel('What’s inside').nth(1).fill('https://example.com/spa');
await item(1).getByLabel('What’s inside').nth(2).fill('A dinner');
await item(2).getByLabel('How many').fill('3');
await item(0).locator('.need').fill('100');
await item(1).locator('.need').fill('400');
await at(2);
assert.ok(await p.getByLabel(/^A wheel of fortune/).isChecked());
await p.getByLabel(/^A final challenge/).uncheck();
await at(5);
await b('Make the link').click();
const link = await p.getByLabel('Link to send').inputValue();
step('the giver sets up boxes and a task');

await p.goto('about:blank');
await p.goto(link);
await p.locator('.trail .game').first().waitFor();
const state = (change) =>
  p.evaluate((change) => {
    const k = Object.keys(localStorage).find((k) => /^keyhunt-/.test(k) && localStorage[k].includes('"best"')),
      s = { ...JSON.parse(localStorage[k]), ...change };
    localStorage[k] = JSON.stringify(s);
    return s;
  }, change);
const back = async (change) => {
  await state(change);
  await p.reload();
  await p.locator('.trail .game').first().waitFor();
};
// The task stands beside the points: neither on the bar nor on the map.
const task = p.locator('.key', { hasText: 'Reward 3' }),
  shelf = p.locator('.key', { hasText: 'Reward 2' });
assert.equal(await p.locator('.road i').count(), 2);
assert.equal(await p.locator('.stop').count(), 2);
await back({ best: { odd: 10, crit: 10 } });
assert.equal(await task.locator('.stamps .on').count(), 2);
assert.equal(await b('Open Reward 3').count(), 0);
await back({ best: { odd: 10, crit: 10, quick: 10 } });
await b('Open Reward 3').click();
await task.getByText('FOR-A-TASK').waitFor();
assert.equal(await b('Open Reward 1').count(), 0, 'thirty points open nothing else');
step('a reward for a task, with stamps');

// The wheel: no turn yet, then one for the fifth game. It gives what it says, once.
await p.getByText('score points in 2 more games to spin it').waitFor();
await back({ best: { odd: 10, crit: 10, quick: 10, code: 10, pairs: 10 }, wait: { odd: Date.now() + 200000 } });
await b('Spin the wheel of fortune').click();
await b('Spin').click();
// It counts at once.
const had = await state({});
assert.equal(had.spun, 1);
await p.locator('.won').waitFor();
await p.screenshot({ path: tmp + '/wheel.png' });
assert.ok(had.extra > 0 || had.hints === 1 || had.awake > 0, JSON.stringify(had));
assert.equal(await b('Spin again').count(), 0);
await b('Back to the games').click();
await p.getByText('score points in 5 more games to spin it').waitFor();
// A free hint is used up by the first hint.
await back({
  hints: 1,
  hinted: 0,
  extra: 0,
  awake: Date.now() + 1e6,
  best: { odd: 100, crit: 100, quick: 100, code: 100, pairs: 100 },
});
await p.locator('.trail [data-game=wordle]').click();
await b('Hint (free this time)').click();
assert.equal((await state({})).hinted, 1);
await b('Give up').click();
await b('Back to the games').click();
await p.locator('.trail .game').first().waitFor();
step('the wheel of fortune');

// One box, and the others stay closed, also after a reload
await b('Open Reward 1').click();
await p.getByText('FOR-POINTS').waitFor();
await b('Open Reward 2').click();
await p.locator('.veil').waitFor({ state: 'detached' });
await b('Cinema', shelf).click();
await b('Box 2', shelf).click();
await p.screenshot({ path: tmp + '/boxes.png' });
await b('Open: Box 2', shelf).click();
await shelf.getByRole('link', { name: 'https://example.com/spa' }).waitFor();
await p.reload();
await shelf.getByRole('link', { name: 'https://example.com/spa' }).waitFor();
assert.equal(await shelf.getByRole('button', { name: /Cinema|Box/ }).count(), 0);
await shelf.getByText('Cinema stays closed').waitFor();
await p.getByRole('heading', { name: /That’s everything/ }).waitFor();
step('one of several boxes');

// With the points all in and a task still open, the last words of the gift wait.
const { found } = await state({}),
  third = await task.getAttribute('data-id');
await back({ found: { ...found, [third]: false } });
assert.equal(await p.locator('.finale').count(), 0);
await p.getByRole('heading', { name: 'Pick a game', exact: true }).waitFor();
await b('Open Reward 3').click();
await p.getByRole('heading', { name: /That’s everything/ }).waitFor();
step('a task that is left for the end');
assert.deepEqual(errors, []);
console.log('treats tests passed');
await browser.close();
server.close();
