// The page for the person who gets the gift. They arrive with a link and start playing.
import { tr, getLang, setLang, browserLang, keepLang, LANGS } from './shared/i18n.js';
import './style.css';
import { h, btn } from './shared/dom.js';
import { every, leave } from './player/loop.js';
import { openHash, openFile } from './shared/gift.js';
import { setTheme } from './shared/theme.js';
import { get, put, del, keys } from './shared/store.js';
import { enter } from './shared/nav.js';
import { open } from './player/state.js';
import { board, before } from './player/board.js';
const app = document.getElementById('app');
const load = async (path) => {
  const r = await fetch(path, { cache: 'no-cache' });
  if (!r.ok) throw Error(String(r.status));
  return r.text();
};

// The password screen. The word that worked is kept in this browser, so a reload doesn't ask again.
const passwords = (hash) => {
  let tried = false,
    word;
  return {
    done: () => word && put('pass:' + hash, word),
    ask: async (wrong) => {
      if (!tried) {
        tried = true;
        const kept = await get('pass:' + hash);
        if (kept) return kept;
        wrong = false;
      }
      return new Promise((ok) => {
        const inp = h('input', { type: 'password', autocomplete: 'off', ariaLabel: tr('Password') }),
          go = btn(
            tr('Open'),
            () => {
              if (!inp.value.trim()) return;
              go.disabled = true;
              go.textContent = tr('Checking…');
              ok((word = inp.value));
            },
            { className: 'main' },
          );
        inp.onkeydown = (e) => e.key === 'Enter' && go.click();
        app.replaceChildren(
          h('h1', { textContent: tr('This gift has a password') }),
          h('p', { className: 'intro', textContent: tr('The person who sent it knows it.') }),
          h('div', { className: 'row', style: 'margin-top:20px' }, h('div', { style: 'flex:0 1 260px' }, inp), go),
          h('p', { className: 'msg bad', role: 'status', textContent: wrong ? tr('That isn’t the password.') : '' }),
        );
        inp.focus();
      });
    },
  };
};
// A soft lock: it goes by this computer's clock.
function wait(gift) {
  const left = h('div', { className: 'big' }),
    tick = () => {
      const s = Math.ceil((gift.openAt - Date.now()) / 1000);
      if (s <= 0) {
        leave();
        return before();
      }
      const d = Math.floor(s / 86400),
        two = (n) => String(n).padStart(2, '0');
      left.textContent = `${d ? tr`${d} ${d === 1 ? 'day' : 'days'} ` : ''}${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
    };
  app.replaceChildren(
    h('h1', { textContent: gift.title }),
    h('p', {
      className: 'intro',
      style: 'margin-bottom:24px',
      textContent: tr`Not yet. This opens on ${new Date(gift.openAt).toLocaleString(getLang(), { dateStyle: 'full', timeStyle: 'short' })}.`,
    }),
    left,
  );
  tick();
  if (gift.openAt > Date.now()) every(tick, 500);
}

// Puts an opened gift on screen and remembers how to find it again without the message it came in.
function begin(gift, found) {
  put('gift:' + gift.id, { title: gift.title, at: Date.now(), ...found });
  setLang(gift.lang);
  open(gift);
  setTheme(gift.theme);
  document.title = gift.title;
  if (gift.openAt > Date.now()) wait(gift);
  else before();
  scrollTo(0, 0);
}
async function start() {
  if (!/^#[gpf]=/.test(location.hash)) return home();
  app.replaceChildren(h('p', { className: 'mut', textContent: tr('Opening…') }));
  try {
    const pass = passwords(location.hash),
      gift = await openHash(location.hash, load, pass.ask);
    pass.done();
    begin(gift, { hash: location.hash });
  } catch (e) {
    home(e.message);
  }
}
async function fromFile(text) {
  try {
    const pass = passwords('file:' + text.slice(-60)),
      gift = await openFile(text, pass.ask);
    pass.done();
    enter(() => home());
    begin(gift, { file: text });
  } catch (e) {
    home(e.message);
  }
}
const ICON = {
  plus: '<path d="M26 8h12v18h18v12H38v18H26V38H8V26h18z"/>',
  pad: '<path d="M20 15h24c9 0 13 7 15 18 2 10 1 18-5 18-5 0-7-4-10-9-1-2-3-3-5-3H25c-2 0-4 1-5 3-3 5-5 9-10 9-6 0-7-8-5-18 2-11 6-18 15-18z"/><path class="cut" d="M20 22v10M15 27h10"/><g class="dots"><circle cx="44" cy="22.500" r="2.200"/><circle cx="44" cy="31.500" r="2.200"/><circle cx="39.500" cy="27" r="2.200"/><circle cx="48.500" cy="27" r="2.200"/></g>',
};
const icon = (k) => {
  const e = h('span', { className: 'ico' });
  e.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${ICON[k]}</svg>`;
  return e;
};
// The start page: make a gift, or play one that came as a file. A link goes straight to the game instead.
async function home(problem) {
  setLang(browserLang());
  setTheme('neutral');
  document.title = 'Key Hunt';
  const old = [];
  for (const k of (await keys()).filter((k) => k.startsWith('gift:'))) old.push([k, await get(k)]);
  old.sort((a, b) => b[1].at - a[1].at);
  const file = h('input', {
      type: 'file',
      hidden: true,
      onchange: async () => file.files[0] && fromFile(await file.files[0].text()),
    }),
    language = h(
      'select',
      {
        className: 'lang',
        ariaLabel: 'Language / Język',
        onchange: () => {
          keepLang(language.value);
          home();
        },
      },
      ...Object.entries(LANGS).map(([value, textContent]) => h('option', { value, textContent, lang: value })),
    );
  language.value = getLang();
  const msg = h('p', { className: 'msg bad', role: 'status', textContent: problem || '' }),
    link = h('input', {
      ariaLabel: tr('Link to the gift'),
      placeholder: tr('Paste the link here'),
      autocomplete: 'off',
      spellcheck: false,
      onkeydown: (e) => e.key === 'Enter' && go(),
    }),
    go = () => {
      const m = /#[gpf]=[\w.-]+/.exec(link.value);
      if (m) location.hash = m[0];
      else msg.textContent = tr('That isn’t a link to a gift.');
    };
  app.replaceChildren(
    h('div', { className: 'row', style: 'justify-content:flex-end' }, language),
    h(
      'div',
      { className: 'welcome' },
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
          'a',
          { className: 'door', href: document.body.dataset.create },
          h('b', { textContent: tr('Creator') }),
          icon('plus'),
          h('span', { textContent: tr('make a file') }),
        ),
        h(
          'button',
          { type: 'button', className: 'door', onclick: () => file.click() },
          h('b', { textContent: tr('Play') }),
          icon('pad'),
          h('span', { textContent: tr('I already have a file') }),
        ),
        file,
      ),
      h(
        'details',
        { open: !!link.value },
        h('summary', { textContent: tr('I have a link') }),
        h(
          'div',
          { className: 'row' },
          h('div', { style: 'flex:1 1 240px' }, link),
          btn(tr('Open'), go, { className: 'main' }),
        ),
      ),
      ...(old.length
        ? [
            h('h2', { textContent: tr('Carry on'), style: 'margin:28px 0 12px' }),
            ...old.map(([k, g]) =>
              h(
                'div',
                { className: 'row', style: 'margin-bottom:8px' },
                btn(g.title, () => (g.file ? fromFile(g.file) : (location.hash = g.hash))),
                btn(
                  tr('Forget'),
                  async () => {
                    if (!confirm(tr`Remove “${g.title}” from this list? The link or file will still work.`)) return;
                    await del(k);
                    home();
                  },
                  { className: 'quiet' },
                ),
              ),
            ),
          ]
        : []),
    ),
  );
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
if (crypto.subtle) start();
else app.textContent = tr('This page needs a secure address (https) and a current browser.');
