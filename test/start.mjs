// The way in: the start page, both manuals, a gift as a file, passwords on the gift and on the giver's copy, the name and the end.
import assert from 'node:assert/strict';
import { browser } from './open.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
const tmp = process.env.OUT || '/tmp/unwrap-quest-test',
  file = 'file://' + process.cwd() + '/unwrap-quest-try.html',
  errors = [];
mkdirSync(tmp, { recursive: true });
const open = async () => {
  const p = await (
    await browser.newContext({ locale: 'pl-PL', acceptDownloads: true, viewport: { width: 1000, height: 850 } })
  ).newPage();
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('dialog', (d) => d.accept());
  await p.goto(file);
  return p;
};
const step = (t) => console.log('ok:', t),
  shot = (p, n) => p.screenshot({ path: `${tmp}/start-${n}.png` });
const save = async (p, name) => {
  const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name, exact: true }).click()]);
  const f = `${tmp}/${d.suggestedFilename()}`;
  await d.saveAs(f);
  return f;
};
const pick = async (p, f, click) => {
  const [c] = await Promise.all([p.waitForEvent('filechooser'), click()]);
  await c.setFiles(f);
};
const p = await open(),
  b = (name, q = p) => q.getByRole('button', { name, exact: true }),
  at = (i) => p.locator('.steps button').nth(i).click();

const { version } = JSON.parse(readFileSync('package.json'));
// The start page and its language
// English first, whatever the browser speaks. The flags change it, and the choice is kept.
await p.getByRole('heading', { name: 'Welcome' }).waitFor();
await b('Polski').click();
await p.reload();
await p.getByRole('heading', { name: 'Witaj' }).waitFor();
await p.getByText(`Wersja ${version.replace(/\.0$/, '')}`, { exact: true }).waitFor();
await shot(p, 'home');
await p.setViewportSize({ width: 360, height: 740 });
assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= 360));
await shot(p, 'home-phone');
await p.setViewportSize({ width: 1000, height: 850 });
await b('English').click();
await p.getByRole('heading', { name: 'Welcome' }).waitFor();
// The two ways to open a gift unfold under the tiles and fold back, instead of popping up.
const heights = () =>
  p.evaluate(async () => {
    const e = document.querySelector('.ways'),
      seen = new Set([e.offsetHeight]);
    document.querySelectorAll('.door')[1].click();
    for (const end = performance.now() + 600; performance.now() < end;)
      await new Promise((r) => requestAnimationFrame(() => r(seen.add(e.offsetHeight))));
    return { open: !e.hidden, steps: seen.size };
  });
for (const open of [true, false]) {
  const now = await heights();
  assert.equal(now.open, open);
  assert.ok(now.steps > 2, `${now.steps} heights on the way`);
}
// The living picture behind the page: every scene in every season can be touched all over, and it goes with the page.
{
  const q = await open(),
    base = q.url().split('#')[0];
  for (const [i, season] of [
    'winter',
    'christmas',
    'newyear',
    'valentine',
    'spring',
    'easter',
    'summer',
    'autumn',
    'halloween',
  ].entries()) {
    const time = ['night', 'dawn', 'day', 'dusk'][i % 4];
    for (const scene of ['valley', 'heap', 'stars', 'city', 'sea', 'room', 'factory', 'pond']) {
      await q.goto(`${base}?look=${season},${time},${scene}`);
      await q.locator('#live').waitFor({ state: 'attached' });
      for (const [x, y] of [
        [60, 300],
        [30, 760],
        [300, 790],
        [340, 745],
        [500, 830],
        [780, 760],
        [960, 740],
        [960, 400],
        [700, 40],
      ]) {
        await q.mouse.move(x, y);
        await q.mouse.down();
        await q.mouse.move(x + 25, y - 20, { steps: 2 });
        await q.mouse.up();
        await q.mouse.click(x, y);
      }
    }
  }
  assert.equal(await q.locator('.doors').count(), 1);
  await q.locator('.door').first().click();
  await q.locator('.doors').waitFor({ state: 'detached' });
  assert.equal(await q.locator('#live').count(), 0);
  await q.close();
}
step('the living start page in all seasons');
await b('Polski').click();
await p.locator('.door').first().click();
await p.getByRole('heading', { name: 'Zanim zaczniesz' }).waitFor();
await p.screenshot({ path: `${tmp}/start-giver.png`, fullPage: true });
// Its parts come one at a time: with the button, the arrow keys and the dots.
const part = (n) => p.locator('.slide.on h2', { hasText: n }).waitFor();
await part('Co to jest');
await b('Dalej').click();
await part('1. Nagrody');
await p.keyboard.press('ArrowRight');
await part('2. Wygląd');
await p.keyboard.press('ArrowLeft');
await part('1. Nagrody');
await p.locator('.dots button').last().click();
await part('Warto wiedzieć');
await b('Do kreatora').click();
await p.getByRole('heading', { name: 'Prezent w minutę' }).waitFor();
step('start page, language, the manual before the creator');
await b('Prezent gotowy').click();
await p.getByText('Tu jest jeszcze pusto. Wpisz, co ta osoba dostanie.').first().waitFor();
await b('Ustawię wszystko po swojemu').click();
await p.locator('.steps').waitFor();
await p.locator('.ghost').waitFor({ state: 'detached' });

{
  // Finished gifts to play before anything is filled in, a key, a link and a file. The one that was played can be the start.
  const s = await open();
  await b('Polski', s).click();
  await s.locator('.door').first().click();
  await s.getByRole('heading', { name: 'Zanim zaczniesz' }).waitFor();
  assert.equal(await s.locator('.sample').count(), 3);
  for (const [i, n] of [
    [0, 1],
    [1, 2],
    [2, 2],
  ]) {
    await s.locator('.sample').nth(i).locator('button').first().click();
    await s.getByText('To tylko próba.').waitFor();
    assert.equal(await s.locator('.trail .game').count(), 6);
    await b('Daj mi 100 punktów', s).click();
    await b('Daj mi 100 punktów', s).click();
    assert.equal(await s.getByRole('button', { name: /^Otwórz: / }).count(), n);
    await b('Wróć do kreatora', s).click();
    await s.locator('.sample.seen').waitFor();
    assert.equal(await b('Zrób podobny', s).count(), 1);
  }
  await b('Zrób podobny', s).click();
  await s.getByRole('heading', { name: 'Prezent w minutę' }).waitFor();
  assert.equal(await s.locator('.minute [type=file]').count(), 1);
  assert.equal(await s.getByLabel('Co jest w środku').inputValue(), '');
  await s.screenshot({ path: `${tmp}/start-sample.png`, fullPage: true });
  step('finished gifts to play before making one');
  await s.close();
}
{
  // "Try it" under the tile: one game, one present, and then a gift of the same shape
  const s = await open();
  await b('Polski', s).click();
  await s.locator('.tryit').click();
  await s.getByText('Ktoś schował dla Ciebie prezent.').waitFor();
  await b('Gramy', s).click();
  const cards = s.locator('.pairs button'),
    seen = {};
  assert.equal(await cards.count(), 12);
  for (let i = 0; i < 12; i += 2) {
    for (const k of [i, i + 1]) {
      await cards.nth(k).click();
      (seen[await cards.nth(k).getAttribute('data-pic')] ||= []).push(k);
    }
    await s.waitForFunction(() => document.querySelectorAll('.pairs button.up:not(.hit)').length === 0);
  }
  for (const pair of Object.values(seen)) {
    if (await cards.nth(pair[0]).evaluate((e) => e.classList.contains('hit'))) continue;
    for (const k of pair) await cards.nth(k).click();
  }
  await b('Dalej', s).click();
  await b('Wróć do gier', s).click();
  assert.equal(await s.locator('.games').count(), 0);
  await b('Otwórz: Coś ode mnie', s).click();
  await s.getByText('To już wszystko!').waitFor();
  await s.locator('.veil').waitFor({ state: 'detached' });
  await b('Zrób podobny', s).click();
  await s.getByRole('heading', { name: 'Prezent w minutę' }).waitFor();
  await s.goBack();
  await s.locator('.tryit').waitFor();
  step('a present to try from the start page');
  // On a phone the words on that tile are all to see, also when it says it can hover.
  await s.setViewportSize({ width: 390, height: 844 });
  const gap = await s.evaluate(() => {
    const words = document.createRange();
    words.selectNodeContents(document.querySelector('.tryit'));
    return words.getBoundingClientRect().top - document.querySelector('.door').getBoundingClientRect().bottom;
  });
  assert.ok(gap >= 8, `“Try it” begins ${gap} px below the tile`);
  // Out again without winning: from the game, and from the page after giving up
  await s.locator('.tryit').click();
  await b('Na stronę startową', s).click();
  await s.locator('.tryit').click();
  await b('Gramy', s).click();
  // The landscape can be played with here as well, and the clock of the game waits for it.
  await s.locator('canvas.toy').waitFor();
  await s.waitForTimeout(700);
  const at = await s.evaluate(() => {
    for (let y = innerHeight - 20; y > innerHeight / 2; y -= 12)
      for (let x = 20; x < innerWidth; x += 12) {
        const e = document.elementFromPoint(x, y);
        if (e.closest('.card, button')) continue;
        for (const type of ['pointerdown', 'pointerup'])
          e.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, clientX: x, clientY: y }));
        if (document.body.classList.contains('toying')) return [x, y];
      }
  });
  assert.ok(at, 'nothing to wake behind the game');
  assert.match(await s.locator('.toy-bar p').innerText(), /^0 z 10/);
  const left = () => s.locator('.game-card > .bar > div').evaluate((e) => e.style.transform);
  await s.waitForTimeout(300);
  const then = await left();
  await s.waitForTimeout(1500);
  assert.equal(await left(), then, 'the clock runs on');
  await s.keyboard.press('Escape');
  await s.waitForFunction((t) => document.querySelector('.game-card > .bar > div').style.transform !== t, then);
  await b('Poddaj się', s).click();
  await b('Wróć do gier', s).click();
  await b('Na stronę startową', s).click();
  await s.locator('.tryit').waitFor();
  step('out of the present to try without winning');
  await s.close();
}
// A named gift with a password, as a file
await p.getByLabel('Co jest w środku').fill('AAAA-BBBB');
await p.getByLabel('Twoja wiadomość').fill('To dla ciebie, {imię}');
await p.getByLabel('Dla kogo', { exact: true }).fill('Ola');
await p.locator('.need').fill('10');
await at(1);
await p.getByLabel(/^Tytuł/).fill('Niespodzianka, {imię}!');
await p.getByLabel(/^Wiadomość na koniec/).fill('Dobrej zabawy, {imię}.');
await p.getByLabel(/^Podpis/).fill('Marta');
await at(4);
await p.getByLabel('Link i hasło').check();
await p.getByLabel('Hasło do otwarcia').fill('sezamie');
await at(5);
await p.getByText('zamknięte Twoim hasłem').waitFor();
const gift = await save(p, 'Zrób plik');
await b('Wypróbuj').click();
await b('Wróć do kreatora').click();
await p.locator('.steps').waitFor();
await at(5);
// The giver's copy
await p.getByLabel('Hasło do Twojej kopii').fill('tajne haslo');
const copy = await save(p, 'Zapisz moją kopię');
await p.reload();
await p.locator('.steps').waitFor();
step('the manual comes only once');
await at(0);
await p.getByLabel('Co jest w środku').fill('zmienione');
await at(5);
await pick(p, copy, () => b('Wczytaj kopię lub stare piosenki').click());
const word = p.locator('dialog input');
await word.fill('zle haslo');
await b('Otwórz').click();
await p.getByText('To nie to hasło.').waitFor();
await word.last().fill('tajne haslo');
await b('Otwórz').last().click();
await b('Zastąp').click();
await p.getByText('Twoja kopia jest wczytana.').waitFor();
await at(0);
assert.equal(await p.getByLabel('Co jest w środku').inputValue(), 'AAAA-BBBB');
step('a locked copy opens with its password');

// The player opens the file
const q = await open();
await b('Polski', q).click();
await q.getByRole('heading', { name: 'Witaj' }).waitFor();
const choose = async () => {
  if (!(await q.locator('.ways').isVisible())) await q.locator('.door').nth(1).click();
  await b('Wybierz plik z prezentem', q).click();
};
await pick(q, copy, choose);
await q.getByText('To kopia dla autora prezentu').waitFor();
await pick(q, gift, choose);
await q.getByLabel('Hasło').fill('zle');
await b('Otwórz', q).click();
await q.getByText('To nie to hasło.').waitFor();
await q.getByLabel('Hasło').fill('sezamie');
await b('Otwórz', q).click();
await q.getByRole('heading', { name: 'Cześć, Ola!' }).waitFor();
await q.screenshot({ path: `${tmp}/start-player.png`, fullPage: true });
assert.ok(!/dwa razy|słowo|wyjście/i.test(await q.locator('.manual').textContent()));
await q.locator('.dots button').last().click();
await b('Do gier', q).click();
await q.getByRole('heading', { name: 'Niespodzianka, Ola!' }).waitFor();
step('a gift file with a password, the name, the manual before the games');
await b('Jak to działa', q).click();
await q.locator('.dots button').last().click();
await b('Do gier', q).click();
const game = (n) => q.locator('.game', { has: q.locator('b', { hasText: n }) }).click();
await game('Szybkie działania').catch(() => {});
if (!(await q.locator('.how').count())) await q.locator('[data-game=sums]').click();
await b('Gramy', q).click();
for (let i = 0; i < 4; i++) {
  const [x, o, y] = (await q.locator('.big').innerText()).split(' ');
  await q.locator('.card input').fill(String({ '+': +x + +y, '−': x - y, '×': x * y, '÷': x / y }[o]));
  await q.keyboard.press('Enter');
}
await b('Poddaj się', q).click();
await b('Wróć do gier', q).click();
await q.locator('.fly').waitFor();
await q.waitForTimeout(300);
await shot(q, 'fly');
await q.getByRole('button', { name: /^Otwórz: / }).click();
// The final challenge can be passed by
await b('Pomiń i otwórz', q).click();
await q.locator('.veil').waitFor();
await q.waitForTimeout(2300);
await shot(q, 'opening');
await q.locator('.finale').waitFor();
await q.waitForTimeout(700);
await shot(q, 'finale');
const end = await q.locator('.finale').innerText();
assert.match(end, /To już wszystko, Ola!/);
assert.match(end, /Dobrej zabawy, Ola\.\s+Marta/);
assert.match(end, /Punkty\s*25/);
await q.getByText('To dla ciebie, Ola').waitFor();
step('flying points, the opening, the last page');
// The start page remembers the file
await q.goto('about:blank');
await q.goto(file);
await b('Niespodzianka, Ola!', q).click();
await q.locator('.finale').waitFor();
step('carrying on without the file');
assert.deepEqual(errors, []);
await browser.close();
console.log('start tests passed');
