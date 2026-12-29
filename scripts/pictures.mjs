// Takes the pictures in README.md again, from the built site: npm run build && npm run pictures [name ...]
import { mkdirSync } from 'node:fs';
import { build } from 'esbuild';
import { person, url, server } from '../test/people.mjs';
import { browser } from '../test/open.mjs';
const only = process.argv.slice(2),
  bundled = await build({
    stdin: { contents: `export { toHash } from './src/shared/gift.ts'`, resolveDir: '.' },
    bundle: true,
    write: false,
    format: 'esm',
    loader: { '.txt': 'text' },
  }),
  { toHash } = await import(
    'data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64')
  );
mkdirSync('images', { recursive: true });
const WIDE = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.25 },
  shoot = (p, name, more = {}) => p.screenshot({ path: `images/${name}.jpg`, type: 'jpeg', quality: 82, ...more }),
  reward = (id, name, need, more) => ({ id, name, need, type: 'text', text: 'WXYZ-1234', ...more });
const gift = (more) => ({
  id: 'picture-' + Math.random().toString(36).slice(2),
  title: 'Happy birthday!',
  who: 'Kate',
  intro: 'Your presents are locked. Play for points to open them.',
  theme: 'birthday',
  word: 'sesame',
  level: 'normal',
  hints: 'normal',
  map: true,
  topics: ['general', 'food', 'nature', 'travel'],
  games: 'wordle groups emoji cross pixel place year quick golf pairs parking jigsaw snake bubbles cards'.split(' '),
  rewards: [
    reward('a', 'Breakfast in bed', 150, { wrap: 'envelope' }),
    reward('b', 'Something to play', 400, { slow: true }),
    reward('c', 'The big one', 750, { wrap: 'chest' }),
  ],
  ...more,
});
// A page with the gift open, and with the points somebody would have after a while
async function player(more, best, size = WIDE) {
  const g = gift(more),
    p = await person(size);
  await p.goto(url + '#' + (await toHash(g)).replace(/^#/, ''));
  if (g.openAt) return p;
  await p.locator('.game').first().waitFor();
  if (best) {
    await p.evaluate(
      ([k, best]) => (localStorage[k] = JSON.stringify({ ...JSON.parse(localStorage[k]), best })),
      ['keyhunt-' + g.id, best],
    );
    await p.reload();
    await p.locator('.game').first().waitFor();
  }
  await p.waitForTimeout(1500);
  return p;
}
const start = async (p, id) => {
  await p.locator(`.game[data-game=${id}]`).click();
  await p.locator('.game-card').waitFor();
  await p.waitForTimeout(1600);
};
const BEST = { wordle: 85, emoji: 100, pairs: 90, golf: 60 };
const PICTURES = {
  async start(name, look = 'spring,day,valley') {
    const p = await person(WIDE);
    await p.goto(url + '?look=' + look);
    await p.waitForTimeout(2500);
    await shoot(p, name);
  },
  night: (name) => PICTURES.start(name, 'halloween,night,heap'),
  async creator(name) {
    const p = await person({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.1 });
    await p.goto(url + 'create.html');
    await p.locator('.steps').waitFor();
    await p.getByLabel('What’s inside').first().fill('DEMO7-GAMEK-EY123');
    await p
      .getByLabel('Name', { exact: true })
      .first()
      .fill('Something to play')
      .catch(() => {});
    await p.waitForTimeout(1500);
    await shoot(p, name);
  },
  async looks(name) {
    const p = await person(WIDE);
    await p.goto(url + 'create.html');
    await p.locator('.steps').waitFor();
    await p.getByLabel('What’s inside').first().fill('WXYZ-1234');
    await p.locator('.steps button').nth(1).click();
    await p.waitForTimeout(1500);
    await shoot(p, name);
  },
  async map(name) {
    const p = await player({}, BEST);
    await p.locator('.trail').evaluate((e) => scrollTo(0, e.getBoundingClientRect().top + scrollY - 40));
    await p.waitForTimeout(1200);
    await shoot(p, name);
  },
  async golf(name) {
    const p = await player({ theme: 'spring' });
    await start(p, 'golf');
    await shoot(p, name);
  },
  async cards(name) {
    const p = await player({ theme: 'paper' });
    await start(p, 'cards');
    await shoot(p, name);
  },
  async jigsaw(name) {
    const p = await player({ theme: 'autumn' });
    await start(p, 'jigsaw');
    await shoot(p, name);
  },
  async parking(name) {
    const p = await player({ theme: 'arcade' });
    await start(p, 'parking');
    await shoot(p, name);
  },
  async countdown(name) {
    const p = await player({
      theme: 'christmas',
      title: 'Merry Christmas!',
      openAt: Date.now() + 26 * 3600e3,
      teaser: 'It barks. Or does it?',
    });
    await p.waitForTimeout(3000);
    await shoot(p, name);
  },
  async pin(name) {
    const giver = await person();
    await giver.goto(url + 'create.html');
    await giver.locator('.steps').waitFor();
    await giver.getByLabel('What’s inside').first().fill('WXYZ-1234');
    await giver.locator('.steps button').nth(4).click();
    await giver.getByLabel('Link and PIN').check();
    await giver.getByLabel('PIN to open it').fill('2468');
    await giver.locator('.steps button').nth(5).click();
    await giver.getByRole('button', { name: 'Make the link', exact: true }).click();
    const p = await person(WIDE);
    // The lock stays open long enough for a picture.
    await p.addInitScript(() => {
      const wait = window.setTimeout;
      window.setTimeout = (f, ms, ...a) => wait(f, ms === 1500 ? 9000 : ms, ...a);
    });
    await p.goto(await giver.getByLabel('Link to send').inputValue());
    await p.locator('.vault').waitFor();
    await p.waitForTimeout(900);
    await p.keyboard.type('2468', { delay: 60 });
    await p.locator('.vault.yes').waitFor();
    await p.waitForTimeout(1600);
    await shoot(p, name);
  },
  async reward(name) {
    const p = await player({ theme: 'love', title: 'This one is for you' }, { wordle: 100, emoji: 90 });
    await p
      .getByRole('button', { name: /^Open / })
      .first()
      .click();
    await p
      .locator('.veil')
      .waitFor({ state: 'detached' })
      .catch(() => {});
    await p.waitForTimeout(1200);
    await shoot(p, name);
  },
};
const run = Object.entries(PICTURES).filter(([k]) => !only.length || only.includes(k));
// Three at a time are quick, and nobody's animation stutters.
for (let i = 0; i < run.length; i += 3)
  await Promise.all(
    run.slice(i, i + 3).map(([name, f]) =>
      f(name).then(
        () => console.log(name),
        (e) => console.log(name, 'failed:', e.message.split('\n')[0]),
      ),
    ),
  );
await browser.close();
server.close();
