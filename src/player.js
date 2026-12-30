// The page for the person who gets the gift. They arrive with a link and start playing.
import { tr, setLang, keptLang, keepLang } from './shared/i18n.js';
import { version } from '../package.json';
import './style.css';
import { h, btn, save } from './shared/dom.js';
import { calendar } from './shared/calendar.js';
import { screen, fade } from './shared/screen.js';
import { watch, tell, toggle } from './shared/unfold.js';
import { sure } from './shared/dialog.js';
import { icon } from './shared/icons.js';
import { flags } from './shared/flags.js';
import { able } from './shared/bytes.js';
import { every, leave } from './player/loop.js';
import { openHash, openFile, tidy } from './shared/gift.js';
import { STORE } from './shared/online.js';
import { vault } from './shared/vault.js';
import { setTheme } from './shared/theme.js';
import { sizeBtn, textSize } from './shared/size.js';
import './shared/lively.js';
import { get, put, del, keys } from './shared/store.js';
import { enter } from './shared/nav.js';
import { report } from './shared/report.js';
import { refresh, outdated } from './shared/newest.js';
const app = document.getElementById('app');
const load = async (path, headers) => {
  const r = await fetch(path, { cache: 'no-cache', headers });
  if (!r.ok) throw Object.assign(Error(String(r.status)), { body: await r.text() });
  return r.text();
};

// The lock in front of a gift: a password, a question or a PIN. The word that worked is kept in this browser, so a reload
// doesn't ask again.
const passwords = (hash) => {
  let tried = false,
    lock,
    word,
    ok;
  return {
    async done() {
      if (!lock) return;
      put('pass:' + hash, word);
      await lock.win();
    },
    async ask(wrong, about) {
      if (!tried) {
        tried = true;
        const kept = await get('pass:' + hash);
        if (kept) return kept;
      } else if (lock) lock.fail(about?.left);
      // The word from last time doesn't fit any more, and trying it again would only use up tries.
      else del('pass:' + hash);
      if (!lock) {
        setLang(about?.lang || keptLang());
        setTheme('neutral');
        lock = vault(about, (w) => ok((word = w)));
        screen(app, 'password', 1, lock);
        lock.inp.focus();
      }
      return new Promise((f) => (ok = f));
    },
  };
};
// The opening date for their calendar. The link goes in too, so the reminder leads straight to the gift.
const remember = (gift) =>
  btn(
    tr('Add to my calendar'),
    () =>
      save(
        'unwrap-quest.ics',
        calendar({
          id: gift.id,
          title: tr`Open ${gift.title}`,
          at: gift.openAt,
          url: /^https?:$/.test(location.protocol) && location.hash ? location.href : '',
        }),
        'text/calendar',
      ),
    { style: 'margin-top:14px' },
  );
// Puts an opened gift on screen and remembers how to find it again without the message it came in.
const games = () => import('./player/all.js');
async function begin(gift, found) {
  const { ready, open, before, countdown } = await games();
  await ready(gift.ask);
  put('gift:' + gift.id, { title: gift.title, at: Date.now(), ...found });
  setLang(gift.lang);
  open(gift);
  setTheme(gift.theme, gift);
  textSize(gift.text);
  document.title = gift.title;
  // A soft lock: it goes by this computer's clock.
  if (gift.openAt > Date.now()) countdown(app, () => gift.openAt - Date.now(), before, remember(gift));
  else before();
  scrollTo(0, 0);
}
let looking;
async function start(from = load) {
  const link = tidy(location.hash);
  if (!link) return home();
  // Everything after this reads the link from the address.
  if (link !== location.hash) history.replaceState(history.state, '', link);
  clearInterval(looking);
  games().catch(() => {});
  // Most gifts open at once. Only a longer wait gets a line of its own.
  const slow = setTimeout(
    () => screen(app, 'opening', 0, h('p', { className: 'mut', textContent: tr('Opening…') })),
    300,
  );
  try {
    const pass = passwords(location.hash),
      gift = await openHash(location.hash, from, (...a) => (clearTimeout(slow), pass.ask(...a)));
    clearTimeout(slow);
    await pass.done();
    await begin(gift, { hash: location.hash });
  } catch (e) {
    clearTimeout(slow);
    e.missing ? notYet(e.missing, e.stored) : home(e.message);
  }
}
// The link is right, but its file isn't on the site. The page keeps looking for it, so there is nothing to press.
async function notYet(name, stored) {
  setLang(keptLang());
  setTheme('neutral');
  const made = await get('made:' + name),
    path = stored ? `${STORE}/${name}` : `gifts/${name}.keyhunt`,
    look = async () => {
      if (document.hidden) return;
      try {
        // An address of its own each time, or the site would repeat its old answer.
        await load(`${path}?${Date.now()}`);
        location.reload();
      } catch (e) {
        // It is there, with a question in front of it.
        if (e.message === '401') location.reload();
      }
    };
  screen(
    app,
    'notyet',
    1,
    h(
      'div',
      { className: 'welcome' },
      h('h1', { textContent: stored ? tr('This gift isn’t here') : tr('This gift isn’t online yet') }),
      h('p', {
        className: 'intro',
        textContent: stored
          ? tr(
              'If it was sent just now, give it a minute. Otherwise it was taken back, or its time online is over. Ask the person who sent it for a new link.',
            )
          : made
            ? tr`You made it in this browser, but its file ${name + '.keyhunt'} hasn’t been uploaded to the site. Until it is there, nobody else can open the link.`
            : tr('The link is fine, but the person who sent it hasn’t put the gift on the site yet. Let them know.'),
      }),
      h(
        'p',
        { className: 'looking', role: 'status' },
        h('i', { ariaHidden: 'true' }),
        tr('This page looks for it every 20 seconds and opens it by itself.'),
      ),
      h(
        'div',
        { className: 'row', style: 'justify-content:center' },
        made ? btn(tr('Open it here now'), () => start(async () => made), { className: 'main' }) : null,
        btn(tr('To the start page'), () => (location.href = location.pathname)),
      ),
    ),
  );
  clearInterval(looking);
  looking = setInterval(look, 20000);
}
async function fromFile(text) {
  try {
    const pass = passwords('file:' + text.slice(-60)),
      gift = await openFile(text, pass.ask);
    await pass.done();
    enter(() => home());
    await begin(gift, { file: text });
  } catch (e) {
    home(e.message);
  }
}
const keyed = (key, ...parts) => {
  const e = h(...parts);
  e.dataset.key = key;
  return e;
};
// The start page: make a gift, or play one that came as a file. A link goes straight to the game instead.
async function home(problem) {
  setLang(keptLang());
  setTheme('neutral');
  document.title = 'Unwrap Quest';
  const old = [];
  for (const k of (await keys()).filter((k) => k.startsWith('gift:'))) old.push([k, await get(k)]);
  old.sort((a, b) => b[1].at - a[1].at);
  const moved = watch(app);
  const file = h('input', {
      type: 'file',
      hidden: true,
      onchange: async () => file.files[0] && fromFile(await file.files[0].text()),
    }),
    language = flags((l) => {
      keepLang(l);
      home().then(() => fade(app));
    });
  const create = document.body.dataset.create,
    msg = h('p', { className: 'msg bad', role: 'status' }),
    link = h('input', {
      ariaLabel: tr('Link to the gift'),
      placeholder: tr('Paste the link here'),
      autocomplete: 'off',
      spellcheck: false,
      onkeydown: (e) => e.key === 'Enter' && go(),
    }),
    go = () => {
      const hash = tidy(link.value);
      if (hash) location.hash = hash;
      else tell(msg, tr('That isn’t a link to a gift.'));
    };
  // Whoever has a gift has it as a link or as a file. Both ways in open under the tiles.
  const ways = h(
      'div',
      { className: 'ways', id: 'ways', hidden: true },
      h('div', { className: 'row' }, link, btn(tr('Open'), go, { className: 'main' })),
      h('div', { className: 'or', textContent: tr('or') }),
      btn(tr('Choose the file with the gift'), () => file.click()),
      file,
    ),
    play = h(
      'button',
      {
        type: 'button',
        className: 'door',
        onclick() {
          const on = play.getAttribute('aria-expanded') !== 'true';
          play.setAttribute('aria-expanded', on);
          toggle(ways, on);
          if (on && matchMedia('(hover:hover)').matches) link.focus({ preventScroll: true });
          if (on) setTimeout(() => ways.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 310);
        },
      },
      h('b', { textContent: tr('Open a gift') }),
      icon('pad'),
    );
  play.setAttribute('aria-expanded', 'false');
  play.setAttribute('aria-controls', 'ways');
  screen(
    app,
    'home',
    0,
    h('div', { className: 'row', style: 'justify-content:flex-end' }, sizeBtn(), language),
    h(
      'div',
      { className: 'welcome' },
      h('p', { className: 'brand', textContent: 'Unwrap Quest' }),
      h('h1', { textContent: tr('Welcome') }),
      h('p', {
        className: 'intro',
        textContent: tr('Hide something digital behind small games, or play for what somebody hid for you.'),
      }),
      msg,
      h(
        'div',
        { className: 'doors' },
        h(
          'div',
          { className: 'entry' },
          h('a', { className: 'door', href: create }, h('b', { textContent: tr('Make a gift') }), icon('plus')),
          // One file for everything has its pages behind #, and there the hash is already taken.
          h('a', {
            className: 'tryit',
            href: create + (create[0] === '#' ? '-try' : '#try'),
            textContent: tr('Try it'),
          }),
        ),
        play,
      ),
      ways,
      ...(old.length
        ? [
            h('h2', { textContent: tr('Carry on'), style: 'margin:28px 0 12px' }),
            ...old.map(([k, g]) =>
              keyed(
                k,
                'div',
                { className: 'row', style: 'margin-bottom:8px' },
                btn(g.title, () => (g.file ? fromFile(g.file) : (location.hash = g.hash))),
                btn(
                  tr('Forget'),
                  async () => {
                    if (
                      !(await sure(
                        tr`Remove “${g.title}” from this list? The link or file will still work.`,
                        tr('Forget'),
                      ))
                    )
                      return;
                    await del(k);
                    home();
                  },
                  { className: 'quiet' },
                ),
              ),
            ),
          ]
        : []),
      h(
        'p',
        { className: 'small mut', style: 'margin-top:28px' },
        h('span', { textContent: tr`Version ${version.replace(/\.0$/, '')}` }),
        ' · ',
        report(),
      ),
    ),
  );
  moved();
  tell(msg, problem || '');
  import('./start/index.js').then((m) => document.querySelector('#app .doors') && m.show());
}
// A gift file can also be dropped on the start page.
const drops = (e) =>
  document.querySelector('.welcome') && e.dataTransfer?.types.includes('Files') && (e.preventDefault(), true);
addEventListener('dragover', drops);
addEventListener(
  'drop',
  async (e) => drops(e) && e.dataTransfer.files[0] && fromFile(await e.dataTransfer.files[0].text()),
);
addEventListener('hashchange', () => location.reload());
refresh();
outdated(() => document.querySelector('.welcome') && refresh());
if (crypto.subtle && able()) start();
else {
  setLang(keptLang());
  app.textContent = crypto.subtle
    ? tr('This browser is too old to open a gift. Update it, or open the same link in another browser.')
    : tr('This page needs a secure address (https) and a current browser.');
}
