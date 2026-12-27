// The Polish side in a real browser, on a phone-sized page: the switch, the gift in Polish, and no English left in between.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { skip } from './skip.js';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const tmp = process.env.OUT || '/tmp/unwrap-quest-test',
  file = 'file://' + process.cwd() + '/unwrap-quest-try.html',
  errors = [];
mkdirSync(tmp, { recursive: true });
const browser = await chromium.launch(),
  open = async (locale) => {
    const ctx = await browser.newContext({
      locale,
      viewport: { width: 380, height: 800 },
    });
    await skip(ctx);
    const p = await ctx.newPage();
    p.setDefaultTimeout(8000);
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('dialog', (d) => d.accept());
    await p.goto(file + '#create');
    return p;
  };
// Common English words in anything a person or a screen reader gets. Questions, answers and formats stay English for now.
const english = (p) =>
  p.evaluate(() => {
    const out = [],
      word =
        /\b(the|you|your|of|is|are|and|with|this|that|add|remove|points?|right|left|row|tile|card|hint|skip|optional|reward|null|undefined)\b/i;
    const see = (s, e) => {
      // This line is made of two names from the questions.
      if (
        word.test(s) &&
        !s.includes('w porównaniu z:') &&
        !e.closest('textarea,.typing,h3,.opts,.tiles,.term,.sort,.vs,.search,.names,.q,option[lang]')
      )
        out.push(s);
    };
    const walk = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) see(walk.currentNode.textContent, walk.currentNode.parentElement);
    for (const e of document.querySelectorAll('#app *'))
      for (const k of ['aria-label', 'placeholder', 'alt', 'title']) if (e.hasAttribute(k)) see(e.getAttribute(k), e);
    return out;
  });
const fits = async (p, what) =>
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 380), what + ' is too wide');

// The page starts in English. Switching keeps the giver's own texts and turns the untouched ones.
const at = (p, i) => p.locator('.steps button').nth(i).click();
const e = await open('en-US');
await e.getByRole('heading', { name: 'Make a gift' }).waitFor();
await at(e, 1);
await e.getByLabel('Opening message').fill('My own words');
await e.getByRole('button', { name: 'Polski' }).click();
await e.getByRole('heading', { name: 'Zrób prezent' }).waitFor();
assert.equal(await e.getByLabel('Tytuł').inputValue(), 'Coś się tu ukrywa');
assert.equal(await e.getByLabel('Wiadomość na start').inputValue(), 'My own words');
assert.equal(await e.locator('html').getAttribute('lang'), 'pl');
await at(e, 0);
await e.getByLabel('Co jest w środku').fill('AAAA-BBBB');
await e.getByLabel('Opakowanie').selectOption('scratch');
await e.getByText('Zapisane w tej przeglądarce').waitFor();
await e.reload();
await e.getByRole('heading', { name: 'Zrób prezent' }).waitFor();
await at(e, 5);
await e.getByRole('button', { name: 'Zrób link' }).click();
await e.locator('#out.ok').waitFor();
const link = await e.getByLabel('Link do wysłania').inputValue();
assert.deepEqual(await english(e), []);
for (let i = 0; i < 6; i++) {
  await at(e, i);
  await fits(e, 'creator step ' + i);
  await e.screenshot({ path: `${tmp}/pl-step${i}.png`, fullPage: true });
}
// The person who gets it has an English browser, and still sees Polish
await e.goto('about:blank');
await e.goto(link);
await e.getByRole('heading', { name: 'Wybierz grę' }).waitFor();
assert.deepEqual(await english(e), []);
await fits(e, 'the list of games');
await e.screenshot({ path: tmp + '/pl-player.png', fullPage: true });
const n = await e.locator('.game').count();
assert.equal(n, 33);
for (let i = 0; i < n; i++) {
  const name = await e.locator('.game b').nth(i).innerText();
  await e.locator('.game').nth(i).click();
  await e.locator('.card').waitFor();
  const hint = e.getByRole('button', { name: /^Podpowiedź/ });
  if (await hint.count()) await hint.click();
  assert.deepEqual(
    (await english(e)).filter((s) => !s.startsWith('💡')),
    [],
    name,
  );
  await fits(e, name);
  await e.waitForTimeout(450);
  await e.screenshot({ path: `${tmp}/pl-${String(i).padStart(2, '0')}.png` });
  await e.getByRole('button', { name: 'Poddaj się' }).click();
  assert.deepEqual(await english(e), [], name);
  await e.getByRole('button', { name: 'Wróć do gier' }).click();
}
// A Polish browser starts in Polish, and an English gift stays English there
const p = await open('pl-PL');
await p.getByRole('button', { name: 'Polski' }).click();
await p.getByRole('heading', { name: 'Zrób prezent' }).waitFor();
await p.getByRole('button', { name: 'English' }).click();
await at(p, 0);
await p.getByLabel('What’s inside').fill('X');
await at(p, 5);
await p.getByRole('button', { name: 'Make the link' }).click();
await p.locator('#out.ok').waitFor();
const other = await p.getByLabel('Link to send').inputValue();
await p.goto('about:blank');
await p.goto(other);
await p.getByRole('heading', { name: 'Pick a game' }).waitFor();
assert.deepEqual(errors, []);
await browser.close();
console.log('Polish tests passed');
