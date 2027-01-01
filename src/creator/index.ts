import type { Painted, Typed } from './form.ts';
import type { Person } from './people.ts';
import type { Draft, DraftReward, Flaw } from './draft.ts';
import type { Block, GameId, Gift, Lang, Reward } from '../shared/types.ts';
import { levels } from './levels.ts';
import { tr, setLang, keepLang, getLang } from '../shared/i18n.ts';
import { screen, slide, fade } from '../shared/screen.ts';
import { flags } from '../shared/flags.ts';
import { type Child, h, btn, save } from '../shared/dom.ts';
import { b64 } from '../shared/bytes.ts';
import { GAMES, GROUPS, face, restOf, clock } from '../shared/games.ts';
import { gameIcon, topicIcon } from '../shared/icons.ts';
import { scene } from '../shared/scene.ts';
import { FMT, HINTED } from '../shared/questions.ts';
import { THEMES, setTheme, behind, paint } from '../shared/theme.ts';
import { sizeBtn } from '../shared/size.ts';
import { listsIn, ready as load, TOPICS, SUBS } from '../shared/content.ts';
import { manual, GIVER } from '../shared/manual.ts';
import { STORE, sendUp, takeBack, again, news as newsOf } from '../shared/online.ts';
import { get, put, del, keys } from '../shared/store.ts';
import { toHash, toFile, newKey, lockCopy } from '../shared/gift.ts';
import * as gifts from './gifts.ts';
import { SETS } from './sets.ts';
import { FORMS } from './forms.ts';
import { drop, forget } from './undo.ts';
import { history } from './history.ts';
import { MOST, newPerson, fromList, givable, theirs, giftOf, twice } from './people.ts';
import { field, bind, check, tile, chooser } from './form.ts';
import { art } from '../shared/art.ts';
import { door } from './door.ts';
import { taskName } from '../shared/tasks.ts';
import { TRIES } from '../shared/guard.ts';
import {
  fresh,
  newReward,
  newWord,
  picked,
  ready,
  advice,
  tune,
  toGift,
  waitOnly,
  readDraft,
  basics,
  extras,
  short,
  askOf,
  restored,
  forChild,
  PASSWORD,
  wordOf,
  guardOf,
  inLine,
  boxesOf,
  filled,
} from './draft.ts';
import { watch, held, unfold, toggle, trade, empty, refit, tell } from '../shared/unfold.ts';
import { dialog, sure } from '../shared/dialog.ts';
import { checks, spot } from './checks.ts';
import { withWishes } from './suggest.ts';
import { timer as playtime, inWords } from './time.ts';
import { overview } from './overview.ts';
import { ownQuestions, hasForm } from './own.ts';
import { share, FITS } from './card.ts';
import { report } from '../shared/report.ts';
import { minute } from './minute.ts';
import { speak, letGo } from './voice.ts';
import { songs, hush, carry } from './songs.ts';
import { samples, sample as finished, like } from './samples.ts';
const app = document.getElementById('app')!;
const BIG = 15e6;
// Shows a gift to try out, or only the countdown
type Preview = (gift: Gift, waiting?: boolean) => void;
let st: Draft,
  preview: Preview,
  timer: ReturnType<typeof setTimeout> | 0 | undefined,
  step = 0,
  // The short way (minute.ts) or the whole creator
  brief = false,
  // Back from a finished gift: the page it was started from
  back: string | false = false;
const past = history(carry);
const mark = h('span', { className: 'mut small mark', role: 'status' });

// Every change is kept in this browser a moment later, so closing the tab loses nothing.
const keep = async () => {
  clearTimeout(timer);
  timer = 0;
  const kept = await gifts.store(st);
  if (!timer) mark.classList.remove('due');
  mark.classList.toggle('bad', !kept);
  mark.textContent = kept ? tr('Kept in this browser') : tr('This browser won’t keep your work. Save your copy.');
};
const TEXT = 'textarea, input:not([type=checkbox], [type=radio], [type=file])';
const touch = () => {
  const field = document.activeElement;
  past.note(st, brief ? -1 : step, field?.matches(TEXT) ? field : null);
  changed();
};
const changed = () => {
  arrows();
  clearTimeout(timer);
  // Short, because a browser may not finish saving once the page is closing.
  timer = setTimeout(keep, 200);
  mark.classList.add('due');
  // A link made before this change would still bring the old gift.
  const link = document.getElementById('link');
  const all = document.getElementById('links');
  if (link?.firstChild || all?.firstChild) {
    if (link!.firstChild) empty(link!);
    if (all?.firstChild) empty(all);
    say(tr('You changed something, so make the link again.'));
  }
  demo();
  flaws.later();
  app.querySelector<Painted>('.overview')?.paint();
};
// The points follow the games until the giver types their own.
const automatic = () => tr`Automatic, now ${clock(restOf(picked(st).length))}`;
const tally = () => {
  tune(st);
  const n = picked(st).length,
    best = advice(st),
    text = tr`${n} ${n === 1 ? 'game gives' : 'games give'} up to ${n * 100} points. Recommended: ${best.length > 6 ? [best[0], best[1], '…', best.at(-1)].join(', ') : best.join(', ')}.`;
  app.querySelectorAll('.tally').forEach((e) => (e.textContent = text));
  app
    .querySelectorAll<HTMLInputElement>('.need')
    .forEach((e, i) => e !== document.activeElement && (e.value = inLine(st)[i].need as unknown as string));
  const songless = app.querySelector<HTMLElement>('.songless'),
    askless = app.querySelector<HTMLElement>('.askless');
  if (songless) toggle(songless, !st.kids && !st.off.includes('tunes') && !ready(st).length);
  if (askless) toggle(askless, !st.off.includes('know') && !st.more.know?.length);
  app.querySelectorAll<Painted>('.item.slim').forEach((e) => e.paint());
  app.querySelector<Painted>('.levels')?.paint();
  const auto = app.querySelector('select.rest option');
  if (auto) auto.textContent = automatic();
  app.querySelectorAll<Painted>('.takes').forEach((e) => e.paint());
  const sum = app.querySelector('.sum');
  if (sum)
    sum.textContent = tr`${n} ${n === 1 ? 'game' : 'games'}, ${st.rewards.length} ${st.rewards.length === 1 ? 'reward' : 'rewards'}. ${inWords(st)} of play.`;
  const retune = document.getElementById('retune');
  if (retune) retune.hidden = !st.rewards.some((r) => r.own) && !st.minutes;
};
for (const e of ['pagehide', 'blur', 'visibilitychange']) addEventListener(e, () => timer && keep());
const leave = async () => {
  hush();
  if (timer) await keep();
};
const say = (t: string, c = '') => {
  const o = document.getElementById('out')!;
  o.className = 'msg ' + c;
  tell(o, t);
};
// The same line with buttons in it
const news = (parts: Child[], c: string) => {
  const o = document.getElementById('out')!,
    was = o.textContent;
  o.className = 'msg ' + c;
  const text = parts.map((x) => (x as Node).textContent ?? x).join('');
  if (text === was) return;
  o.replaceChildren(...(parts as Node[]));
  if (!was) unfold(o);
};
// The password for the giver's own copy isn't part of the gift, so it is looked at apart.
let secret: HTMLInputElement,
  rest: Flaw[] = [];
const TOO_SHORT = () => tr('The password needs at least six characters.');
const enough = (word: string) =>
  word.length >= PASSWORD &&
  (word.length < 12 ? tr('✓ Long enough. Twelve characters are much safer.') : tr('✓ Long enough'));
const flaws = checks(app, {
  find(quick) {
    if (!st) return [];
    if (!quick) rest = extras(st);
    const word = secret?.value.trim(),
      copy = word && word.length < PASSWORD;
    return [
      ...basics(st),
      ...rest,
      ...(copy ? [{ at: 'secret', aside: true, text: TOO_SHORT(), soon: short(word, PASSWORD) }] : []),
    ];
  },
  // Undefined for fields that don't count letters
  praise: (key) =>
    key === 'password'
      ? enough(st.password.trim())
      : key === 'secret'
        ? enough(secret.value.trim())
        : key === 'word'
          ? ''
          : undefined,
  go: (i: number) => i !== step && go(i),
  news,
});
const size = (n: number) => (n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.ceil(n / 1000) + ' KB');
const fileName = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/ł/g, 'l')
    .replace(/[^\w ]/g, '')
    .trim()
    .replace(/ +/g, '-')
    .toLowerCase()
    .slice(0, 40) || 'gift';

export async function creator(play: Preview, shape?: string | Partial<Draft>) {
  preview = play;
  const kept = await gifts.load();
  st = kept ? restored(kept) : fresh();
  past.start(st);
  await loaded(askOf(st));
  if ((shape as Partial<Draft>)?.theme) return reply(shape as Partial<Draft>);
  if (shape) return take(shape as string);
  // The manual comes first, once. A button brings it back.
  brief = !kept || back === 'brief';
  if ((kept && !back) || back === 'brief' || (await get('manual'))) render();
  else read();
  if (back) app.querySelector('.sample.seen')?.scrollIntoView({ block: 'center' });
  back = false;
}
// Finished gifts to play first. The draft waits, and afterwards it can get the same shape.
const trying = () =>
  h(
    'section',
    { className: 'step0 try' },
    h('h2', { textContent: tr('See what a gift can be') }),
    h('p', { className: 'mut', textContent: tr('Play a finished one first. You don’t have to fill in anything.') }),
    samples(async (s) => {
      back = app.querySelector('.minute') ? 'brief' : 'manual';
      await leave();
      await loaded(askOf(s));
      tune(s);
      preview(toGift(s));
    }, take),
  );
// The draft gets the shape of a finished gift, and the short way opens to fill it in.
function take(id: string) {
  like(st, id);
  put('manual', 1);
  brief = true;
  touch();
  render();
  scrollTo(0, 0);
  say(tr('Your gift has the same shape now. Put your own things inside.'), 'ok');
  app.querySelector('.minute .ask:not(.try)')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
// "Give something back" at the end of a gift: a new one in the same look, from the one who got it. What they were working on
// stays on the shelf.
async function reply({ theme, tint, lang, who, from }: Partial<Draft>) {
  setLang(lang!);
  st = fresh();
  Object.assign(st, {
    theme: Object.hasOwn(THEMES, theme!) ? theme : 'neutral',
    tint: /^#[\da-f]{6}$/i.test(tint!) ? tint : '',
    who: String(who || '').slice(0, 80),
    from: String(from || '').slice(0, 80),
  });
  st.title = tr(THEMES[st.theme].title);
  st.intro = tr(THEMES[st.theme].intro);
  past.start(st);
  await loaded(askOf(st));
  brief = true;
  touch();
  render();
  scrollTo(0, 0);
  say(tr('A new gift in the same look, this time from you.'), 'ok');
}
// "Try it" on the start page leads here: one short game with a present behind it. Afterwards `play` comes back with the
// gift to make, or goes to the start page.
export async function first(play: (gift: Gift) => void) {
  const s = await finished('first');
  setLang(s.lang);
  await loaded(askOf(s));
  tune(s);
  play(toGift(s));
}
function read() {
  setLang(st.lang);
  setTheme(st.theme, ownOf());
  document.title = tr('Make a gift') + ' · Unwrap Quest';
  screen(
    app,
    'manual',
    0,
    manual(
      tr('Before you start'),
      GIVER,
      tr('To the creator'),
      () => {
        put('manual', 1);
        render();
        scrollTo(0, 0);
      },
      trying(),
    ),
  );
  scrollTo(0, 0);
}
// Asks for the password of a locked copy, again after a wrong one.
const askPass = (wrong: boolean): Promise<string> =>
  new Promise((ok, no) => {
    const inp = h('input', {
        type: 'password',
        autocomplete: 'off',
        ariaLabel: tr('Password'),
      }),
      shut = dialog(
        () => no(Error(tr('The copy stays closed.'))),
        h(
          'form',
          {
            onsubmit: (e: Event) => {
              e.preventDefault();
              if (inp.value.trim()) ok(inp.value);
              shut();
            },
          },
          h('h3', { textContent: tr('This copy has a password') }),
          h('p', { className: 'msg bad', textContent: wrong ? tr('That isn’t the password.') : '' }),
          inp,
          h('p', { style: 'margin:14px 0 0' }, h('button', { className: 'main', textContent: tr('Open') })),
        ),
      );
    inp.focus();
  });
// Puts another gift on screen, after the one there is safe.
async function open(next: Draft, quickly = false) {
  if (timer) await keep();
  await loaded(askOf(next));
  forget();
  flaws.forget();
  st = next;
  past.start(st);
  brief = quickly;
  step = 0;
  render();
  scrollTo(0, 0);
}

// Undo and redo for everything in the gift
const arrow = (label: string, path: string, f: () => void) =>
  btn('', f, {
    className: 'snd turn',
    title: label,
    ariaLabel: label,
    innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`,
  });
const turns = () => {
  const box = h(
    'span',
    { className: 'turns' },
    arrow(tr('Undo the last change'), 'M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3', () => turn('undo')),
    arrow(tr('Redo'), 'm15 5 5 5-5 5M20 10H10a5 5 0 0 0 0 10h3', () => turn('redo')),
  );
  arrows(box);
  return box;
};
function arrows(box: Element | null = app.querySelector('.turns')) {
  const can = past.can();
  box?.querySelectorAll('button').forEach((b, i) => (b.disabled = !can[i]));
}
const values = () =>
  [...app.querySelectorAll<HTMLInputElement>('input:not([type=file]), textarea, select')]
    .filter((e) => !e.closest('[inert]'))
    .map((e) => [e, e.type === 'checkbox' || e.type === 'radio' ? e.checked : e.value] as const);
async function turn(way: 'undo' | 'redo') {
  const one = past[way](st);
  if (!one) return arrows();
  tune(st);
  hush();
  letGo();
  forget();
  keepLang(st.lang);
  await loaded(askOf(st));
  changed();
  // The place where the change was made comes on screen, and what is different lights up for a moment.
  if (!brief && one.step >= 0 && one.step !== step) {
    step = one.step;
    show();
  }
  const was = values().map(([, v]) => v);
  render();
  const now = values(),
    at =
      now.length === was.length
        ? now.find(([e, v], i) => v !== was[i] && (e.offsetParent || e.closest('.slim')))?.[0]
        : null,
    e = at && (at.closest('.tile, .ck') || at);
  if (!e) return;
  const slim = e.closest<HTMLDetailsElement>('.slim');
  if (slim) slim.open = true;
  e.scrollIntoView({ block: 'nearest' });
  e.classList.add('flash');
  setTimeout(() => e.classList.remove('flash'), 1400);
}
addEventListener('keydown', (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || !app.querySelector('.turns') || document.querySelector('dialog')) return;
  const k = e.key.toLowerCase(),
    way = k === 'z' ? (e.shiftKey ? 'redo' : 'undo') : k === 'y' && !e.shiftKey ? 'redo' : '';
  // The password for the giver's own copy and a pasted list aren't in the gift, so the browser looks after them.
  if (!way || e.target === secret || (e.target as Element).matches?.('[data-loose]')) return;
  e.preventDefault();
  turn(way as 'undo' | 'redo');
});

// What the other person will see, in small. It follows everything as it is typed. On a wide screen it stands beside the
// steps, otherwise in the step Look.
const wide = matchMedia('(min-width:1240px)');
let sight = 'start', // which part of the gift it shows: the start, a reward (by its id) or the end
  inFrame = '';
const ownOf = () => ({ tint: st.tint, back: st.back });
const previewBox = () =>
  h('div', { className: 'preview' }, h('div', { className: 'row' }), h('div', { id: 'demo', inert: true }));
const beside = () => h('aside', { className: 'beside', ariaLabel: tr('Preview') }, wide.matches ? previewBox() : '');
wide.addEventListener('change', () => app.querySelector('.beside') && render());
const see = (what: string) => {
  if (sight === what) return;
  sight = what;
  demo();
};
app.addEventListener('focusin', (e) => {
  const at = (e.target as Element).closest?.<HTMLElement>('[data-see]')?.dataset.see;
  if (at) see(at);
});
const seen = <E extends HTMLElement>(what: string, e: E) => {
  e.dataset.see = what;
  return e;
};
function demo() {
  const box = document.getElementById('demo');
  if (!box) return;
  const fill = (s: string) =>
      s.replace(/,? *\{(name|imi[eę])\}/gi, (m) => (st.who.trim() ? m.replace(/\{.*\}/, st.who.trim()) : '')),
    r = st.rewards.find((x) => x.id === sight) || (sight === 'reward' ? st.rewards[0] : null);
  if (sight !== 'start' && sight !== 'end' && !r) sight = 'start';
  const bar = h('div', { className: 'bar' }, h('div'));
  (bar.firstChild as HTMLElement).style.transform = 'scaleX(.35)';
  const start = () => [
      h('h1', { textContent: fill(st.title).trim() || 'Unwrap Quest' }),
      st.who.trim() ? h('p', { className: 'hello', textContent: tr`Hi ${st.who.trim()}!` }) : '',
      h('p', { className: 'intro', textContent: fill(st.intro) }),
      bar,
      ...st.rewards.slice(0, 3).map((r, i) =>
        h(
          'div',
          { className: 'key' + (i ? '' : ' now') },
          h('b', { textContent: r.name.trim() || tr`Reward ${i + 1}` }),
          h('small', {
            textContent: r.task
              ? ' ' + taskName({ task: { what: r.task, n: r.times } } as Reward)
              : tr` ${0} of ${r.need} points`,
          }),
        ),
      ),
      h(
        'div',
        { className: 'games' },
        h(
          'div',
          { className: 'gamegrid' },
          ...picked(st)
            .slice(0, 3)
            .map((id) =>
              h('div', { className: 'game' }, gameIcon(id, st), h('b', { textContent: tr(face(id, st)[0]) })),
            ),
        ),
      ),
    ],
    opened = () => [
      h(
        'div',
        { className: 'key got' },
        h('b', { textContent: r!.name.trim() || tr`Reward ${st.rewards.indexOf(r!) + 1}` }),
        h('small', { textContent: tr(' Opened') }),
        r!.type === 'file' && /^image\/(png|jpe?g|gif|webp)$/.test(r!.mime) && r!.data
          ? h('img', { className: 'gift-pic', src: `data:${r!.mime};base64,${r!.data}`, alt: '' })
          : h('div', {
              className: 'big',
              textContent:
                (r!.type === 'pick'
                  ? boxesOf(r!)[0]?.text
                  : r!.type === 'link'
                    ? r!.url
                    : r!.type === 'file'
                      ? r!.file
                      : r!.type === 'voice'
                        ? ''
                        : r!.text
                )?.trim() || '…',
            }),
        r!.note?.trim() ? h('p', { className: 'note', textContent: fill(r!.note) }) : '',
      ),
    ],
    end = () => [
      h('h2', { textContent: st.who.trim() ? tr`That’s everything, ${st.who.trim()}!` : tr('That’s everything!') }),
      st.finale.trim() ? h('p', { className: 'letter', textContent: fill(st.finale) }) : '',
      st.from.trim() ? h('p', { className: 'letter sign', textContent: st.from }) : '',
    ];
  const key = st.theme + st.tint + st.back.length + st.back.slice(-24);
  let place = box.querySelector<HTMLElement>(':scope > .place');
  if (!place || inFrame !== key) place = behind(st.theme, ownOf());
  inFrame = key;
  box.dataset.theme = st.theme;
  paint(box, ownOf());
  box.replaceChildren(place, ...(sight === 'end' ? end() : r ? opened() : start()));
  const tab = (what: string, label: string, on: boolean) => {
    const b = btn(label, () => see(what));
    b.setAttribute('aria-pressed', on);
    return b;
  };
  box.previousElementSibling!.replaceChildren(
    h('b', { textContent: tr('Preview') }),
    tab('start', tr('The start'), sight === 'start'),
    tab('reward', tr('A reward'), !!r),
    tab('end', tr('The end'), sight === 'end'),
  );
}

// A colour and a picture of the giver's own
const DOTS = ['#ff6b6b', '#ff9f43', '#ffd93d', '#6bcb77', '#4dd0e1', '#74a9ff', '#b388ff', '#ff8fd0'];
function ownLook() {
  const wearing = () => {
      touch();
      setTheme(st.theme, ownOf());
      draw();
    },
    box = h('div'),
    dot = (c: string, name: string) => {
      const b = btn('', () => ((st.tint = c), wearing()), { className: 'dot', ariaLabel: name, title: name });
      b.style.setProperty('--dot', c || 'conic-gradient(var(--ink) 50%, var(--up) 0)');
      b.setAttribute('aria-pressed', st.tint === c);
      return b;
    },
    draw = () =>
      box.replaceChildren(
        h('h3', { textContent: tr('Your own colour'), style: 'margin:22px 0 10px' }),
        h(
          'div',
          { className: 'own-look' },
          dot('', tr('The colour of the look')),
          ...DOTS.map((c, i) => dot(c, tr`Colour ${i + 1}`)),
          h('input', {
            type: 'color',
            value: st.tint || '#ffb950',
            ariaLabel: tr('Another colour'),
            title: tr('Another colour'),
            oninput: (e) => {
              st.tint = (e.target as HTMLInputElement).value;
              touch();
              paint(document.body, ownOf());
            },
            onchange: wearing,
          }),
        ),
        h('h3', { textContent: tr('Your own background'), style: 'margin:22px 0 6px' }),
        h('p', {
          className: 'mut small',
          textContent: tr(
            'A photo in place of the landscape, darkened just enough to keep the texts readable. A gift with a photo is kept online, sealed.',
          ),
        }),
        h(
          'div',
          { className: 'own-look' },
          st.back ? h('figure', {}, h('img', { src: st.back, alt: tr('Your background') })) : '',
          chooser(
            st.back ? tr('Choose another photo') : tr('Choose a photo'),
            '',
            async ([f]) => {
              try {
                st.back = await photo(f, 1600, 0.78);
              } catch (e) {
                return say(tr`Can’t read ${f.name}.`, 'bad');
              }
              wearing();
            },
            { accept: 'image/*' },
          ),
          st.back ? btn(tr('Back to the landscape'), () => ((st.back = ''), wearing()), { className: 'quiet' }) : '',
        ),
      );
  draw();
  return box;
}

// The same gift for many people: a list of names and keys, and a link for each
function crowd() {
  const box = h('div', { className: 'crowd' }),
    out = h('div', { id: 'links' }),
    status = (p: Person) => {
      const e = h('p', { className: 'mut small', role: 'status' });
      e.dataset.of = p.id;
      return e;
    };
  const back = btn(
      tr('Take these gifts back'),
      (e) =>
        run(e.target as HTMLButtonElement, async () => {
          for (const p of st.people)
            if (st.sent[p.id] > Date.now()) {
              await takeBack(p.pen);
              delete st.sent[p.id];
            }
          keep();
          empty(out);
          online();
          say(tr('Taken back. In a minute the links stop working.'), 'ok');
        }),
      { className: 'quiet' },
    ),
    online = () => (back.hidden = !st.people.some((p) => st.sent[p.id] > Date.now()));
  const draw = () => {
    online();
    const doubles = twice(st.people),
      one = theirs(st),
      list = h('textarea', {
        className: 'short',
        ariaLabel: tr('A list to paste'),
        placeholder: tr('Ann; ABCD-1234\nBen; EFGH-5678'),
        spellcheck: false,
      });
    list.dataset.loose = '';
    const add = () => {
      const more = fromList(list.value);
      if (!more.length) return list.focus();
      if (st.people.length + more.length > MOST) return say(tr`The list holds up to ${MOST} people.`, 'bad');
      st.people.push(...more);
      touch();
      refit(box, draw);
    };
    const warn = h('p', { className: 'msg bad', role: 'status' }),
      doubled = () => {
        const n = twice(st.people).size;
        warn.textContent = n ? tr('Two people have the same key. Only one of them can use it.') : '';
      };
    box.replaceChildren(
      ...(givable(st).length > 1 && st.people.length
        ? [
            field(
              tr('Everybody gets their own'),
              '',
              choose(
                {
                  get peopleFor() {
                    return one.id;
                  },
                  set peopleFor(v) {
                    st.peopleFor = v;
                  },
                },
                'peopleFor',
                Object.fromEntries(
                  givable(st).map((r) => [r.id, r.name.trim() || tr`Reward ${st.rewards.indexOf(r) + 1}`]),
                ),
              ),
            ),
          ]
        : []),
      ...st.people.map((p, i) => {
        const e = h(
          'div',
          { className: 'person' },
          bind(p, 'who', touch, { ariaLabel: tr`Name ${i + 1}`, placeholder: tr('Name') }),
          one
            ? bind(p, 'what', () => (touch(), doubled()), {
                ariaLabel: tr`Key or link ${i + 1}`,
                placeholder: tr('Their own key or link, optional'),
                autocomplete: 'off',
                spellcheck: false,
              })
            : h('span'),
          btn('×', () => drop(st.people, i, p.who || tr`Person ${i + 1}`, () => (touch(), refit(box, draw))), {
            ariaLabel: tr`Remove person ${i + 1}`,
          }),
        );
        e.dataset.key = 'person-' + p.id;
        return e;
      }),
      warn,
      h(
        'div',
        { className: 'row' },
        btn(tr('Add a person'), () => {
          if (st.people.length >= MOST) return say(tr`The list holds up to ${MOST} people.`, 'bad');
          st.people.push(newPerson());
          touch();
          refit(box, draw);
          [...box.querySelectorAll('.person')].at(-1)!.querySelector('input')!.focus();
        }),
      ),
      h(
        'details',
        { open: !st.people.length },
        h('summary', { textContent: tr('Paste a whole list') }),
        h('p', {
          className: 'mut small',
          textContent: tr(
            'One person in a line: the name, a semicolon and their key. Cells copied from a spreadsheet work too.',
          ),
        }),
        list,
        h('p', { style: 'margin:8px 0 0' }, btn(tr('Add them to the list'), add)),
      ),
      st.people.length
        ? h(
            'div',
            { className: 'row', style: 'margin-top:14px' },
            btn(
              tr('Make a link for each'),
              (e) => run(e.target as HTMLButtonElement, () => toAll(out, status).finally(online)),
              {
                className: 'main',
              },
            ),
            back,
          )
        : '',
      out,
    );
    if (doubles.size) doubled();
  };
  draw();
  return box;
}
async function toAll(out: HTMLElement, status: (p: Person) => HTMLElement) {
  const web = /^https?:$/.test(location.protocol),
    made: [Person, string][] = [];
  // Everything is looked at before the first gift goes out.
  const all = st.people.map((p, i) => {
    const n = p.who.trim();
    if (!n) throw Error(tr`Person ${i + 1} has no name yet.`);
    try {
      return [p, toGift(giftOf(st, p))] as const;
    } catch (e) {
      // A flaw of the gift itself is shown at its field, one of this person here.
      if (!e.flaws || basics(st).length + extras(st).length) throw e;
      throw Error(`${n}: ${e.message}`);
    }
  });
  out.replaceChildren();
  const guard = guardOf(st);
  const wait = (ms: number) => new Promise((f) => setTimeout(f, ms));
  for (const [i, [p, gift]] of all.entries()) {
    say(tr`Making link ${i + 1} of ${all.length}…`);
    const hash = isBig(gift) || guard ? '' : await toHash(gift, wordOf(st));
    // Whoever has a link to the online store keeps it, and it has to bring what is new.
    if (hash && hash.length <= LONGEST && !st.tell && !(st.sent[p.id] > Date.now())) {
      made.push([p, hash]);
      continue;
    }
    if (!STORE || !web)
      throw Error(
        tr('These gifts are too big for a link, and from here they can’t go online. Use the published page.'),
      );
    const text = await toFile(gift, p.key, wordOf(st));
    for (let k = 0; ; k++)
      try {
        const sent = await sendUp(
          text,
          p.pen,
          (st.openAt && +new Date(st.openAt)) as number,
          () => {},
          guard && { ...guard, key: p.key },
        );
        st.sent[p.id] = sent.until;
        made.push([p, `#c=${sent.id}.${p.key}`]);
        break;
      } catch (e) {
        // The store takes ten gifts a minute, so a long list has to wait now and then.
        if (e.status !== 429 || k > 6) throw (keep(), e);
        say(tr`Making link ${i + 1} of ${all.length}… The online store needs a short break.`);
        await wait(15000);
      }
  }
  st.sentAt = st.openAt;
  keep();
  const base = new URL(document.body.dataset.play!, location.href).href.split('#')[0],
    lines = made.map(([p, hash]) => [p, base + hash] as const);
  const copied = (b: () => HTMLElement, text: string) => async () => {
    try {
      await navigator.clipboard.writeText(text);
      b().textContent = tr('Copied');
    } catch (e) {
      say(tr('Copying isn’t allowed here. Mark the link and press Ctrl+C.'), 'bad');
    }
  };
  let whole: HTMLElement;
  out.replaceChildren(
    h(
      'div',
      { className: 'row', style: 'margin:16px 0 12px' },
      (whole = btn(
        tr('Copy all links'),
        copied(() => whole, lines.map(([p, u]) => `${p.who.trim()}: ${u}`).join('\n')),
      )),
      btn(tr('Save the list as a file'), () =>
        save(
          fileName(st.title) + '-links.txt',
          lines.map(([p, u]) => `${p.who.trim()}: ${u}`).join('\n\n'),
          'text/plain',
        ),
      ),
    ),
    ...lines.map(([p, url]) => {
      const inp = h('input', {
          value: url,
          readOnly: true,
          ariaLabel: tr`Link for ${p.who.trim()}`,
          onfocus: () => inp.select(),
        }),
        b = btn(
          tr('Copy'),
          copied(() => b, url),
        );
      return h(
        'div',
        { className: 'person' },
        h('b', { textContent: p.who.trim() }),
        h('span'),
        h('span'),
        h('div', { className: 'row' }, inp, b),
        st.tell || guard ? status(p) : '',
      );
    }),
  );
  if (st.tell || guard)
    for (const [p] of lines)
      newsOf(p.pen, p.key).then(
        ({ open, thanks, wrong }) => {
          const e = out.querySelector(`[data-of="${CSS.escape(p.id)}"]`);
          if (e)
            e.textContent =
              (!st.tell
                ? ''
                : open
                  ? tr`✓ Opened on ${new Date(open).toLocaleString(getLang(), { dateStyle: 'long', timeStyle: 'short' })}`
                  : tr('Not opened yet.')) +
              (thanks ? ` “${thanks}”` : '') +
              (guard ? ' ' + wrongOf(wrong) : '');
        },
        () => {},
      );
  unfold(out);
  say(tr`Ready. ${lines.length} ${lines.length === 1 ? 'link' : 'links'}, one for each person.`, 'ok');
}

// The kind of a reward and the field for what is in it
function inside(r: DraftReward) {
  const KIND = {
    text: tr('Code or message'),
    link: tr('Link'),
    file: tr('File'),
    voice: tr('Voice message'),
    coupon: tr('Coupon from you'),
    pick: tr('One of several boxes'),
  };
  const kind = h(
    'select',
    {
      ariaLabel: tr('Kind of reward'),
      onchange: () => {
        r.type = kind.value as Reward['type'];
        show();
      },
    },
    ...Object.entries(KIND).map(([value, textContent]) => h('option', { value, textContent })),
  );
  kind.value = r.type;
  const slot = h(
      'div',
      { className: 'what' },
      content(r, () => show()),
    ),
    // Only this field changes, and everything around it stays where it is.
    show = () => {
      letGo();
      trade(slot, content(r, show));
      touch();
    };
  return [kind, slot];
}
function content(r: DraftReward, show: () => void) {
  let what: HTMLElement;
  if (r.type === 'text')
    what = h(
      'div',
      {},
      field(
        tr('What’s inside'),
        tr('a game key, voucher code, password, letter…'),
        bind(r, 'text', touch, { autocomplete: 'off', spellcheck: false, className: 'short' }, 'textarea'),
      ),
      check(tr('Show a code sign by sign while they collect points, the last one at the end'), r.slow, (v) => {
        r.slow = v;
        touch();
      }),
    );
  else if (r.type === 'voice') what = speak(r, show);
  else if (r.type === 'pick') what = several(r);
  else if (r.type === 'coupon')
    what = h(
      'div',
      { className: 'two' },
      field(
        tr('What is it good for?'),
        tr('something you do for them'),
        bind(r, 'text', touch, { placeholder: tr('One dinner, cooked by me'), maxLength: 160 }),
      ),
      field(tr('Good until'), tr('optional'), bind(r, 'until', touch, { type: 'date' })),
    );
  else if (r.type === 'link')
    what = field(
      tr('Link'),
      tr('an e-ticket, album, video, gift page…'),
      bind(r, 'url', touch, {
        type: 'url',
        placeholder: 'https://',
        // www.example.com is as good as the whole address.
        onblur: (e) => {
          const v = r.url.trim();
          if (!/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(v)) return;
          (e.target as HTMLInputElement).value = r.url = 'https://' + v;
          touch();
        },
      }),
    );
  else {
    const take = async ([x]: File[]) => {
      if (x.size > BIG)
        return say(
          tr`${x.name} is ${size(x.size)}. Files can be up to 15 MB, so put it online and use a link instead.`,
          'bad',
        );
      Object.assign(r, { file: x.name, mime: x.type || 'application/octet-stream', data: b64(await x.arrayBuffer()) });
      show();
    };
    what = h(
      'div',
      { className: 'filed' + (r.data ? ' ready' : '') },
      r.data
        ? h(
            'p',
            {},
            /^image\/(png|jpe?g|gif|webp)$/.test(r.mime)
              ? h('img', { src: `data:${r.mime};base64,${r.data}`, alt: '' })
              : h('i', { textContent: '✓', ariaHidden: 'true' }),
            h('b', { textContent: r.file }),
            h('small', { textContent: size(r.data.length * 0.75) }),
          )
        : h('p', { className: 'mut', textContent: tr('A picture, PDF, recording… up to 15 MB') }),
      chooser(r.data ? tr('Choose another file') : tr('Choose a file'), '', take),
    );
  }
  return spot('what-' + r.id, what);
}
// The boxes of which they open one: two at least, six at most
function several(r: DraftReward) {
  if (!r.boxes?.length) r.boxes = Array.from({ length: 3 }, () => ({ name: '', text: '' }));
  const all = h('div', { className: 'crates' });
  const draw = () => {
    all.replaceChildren(
      ...r.boxes.map((b, i) =>
        h(
          'div',
          { className: 'crate' },
          art('Present'),
          field(
            tr('On the box'),
            tr('or leave it a surprise'),
            bind(b, 'name', touch, { placeholder: tr`Box ${i + 1}`, maxLength: 60 }),
          ),
          field(
            tr('What’s inside'),
            tr('a code, a link or a few words'),
            bind(b, 'text', touch, { autocomplete: 'off', spellcheck: false }),
          ),
          r.boxes.length > 2
            ? btn(
                '×',
                () => {
                  r.boxes.splice(i, 1);
                  touch();
                  draw();
                },
                { className: 'quiet', ariaLabel: tr`Remove: ${tr`Box ${i + 1}`}` },
              )
            : '',
        ),
      ),
      r.boxes.length < 6
        ? btn(tr('Add a box'), () => {
            r.boxes.push({ name: '', text: '' });
            touch();
            draw();
            all.querySelectorAll<HTMLElement>('.crate:last-of-type input')[0]?.focus();
          })
        : '',
    );
  };
  draw();
  return h(
    'div',
    {},
    h('p', { className: 'mut', textContent: tr('They open one of the boxes, and the others stay closed for good.') }),
    all,
  );
}
const FEW = 6,
  unfolded = new Set<string>();
function reward(r: DraftReward, i: number) {
  const [kind, what] = inside(r);
  // With many of them each is one line, and the one to work on opens.
  const slim = st.rewards.length > FEW,
    many = st.rewards.length > 1 || r.task,
    line = slim ? h('summary', {}) : null;
  const item = seen(
    r.id,
    h(
      (slim ? 'details' : 'div') as 'details',
      { className: 'item' + (slim ? ' slim' : '') },
      line,
      h(
        'div',
        { className: 'three' + (many ? ' quad' : '') },
        field(tr('Name'), tr('they see this'), bind(r, 'name', touch, { placeholder: tr`Reward ${i + 1}` })),
        field(tr('Kind'), '', kind),
        many
          ? field(
              tr('Opens for'),
              '',
              choose(
                r,
                'task',
                {
                  '': tr('Points'),
                  games: tr('Different games played'),
                  stars: tr('Games with three stars'),
                  full: tr('Games with all 100 points'),
                },
                (v) => {
                  // As many as suit the games there are
                  if (v && !r.times)
                    r.times = Math.max(1, Math.min(v === 'games' ? 5 : 3, Math.floor(picked(st).length / 2)));
                  setTimeout(render);
                  return v;
                },
              ),
            )
          : '',
        spot(
          'need-' + r.id,
          r.task
            ? field(tr('How many'), '', bind(r, 'times', touch, { type: 'number', min: 1 }))
            : field(
                tr('Points'),
                '',
                h('input', {
                  type: 'number',
                  className: 'need',
                  min: 0,
                  step: r.need < 50 ? 1 : 10,
                  value: r.need,
                  oninput: (e) => {
                    r.need = +(e.target as HTMLInputElement).value;
                    r.own = r.need > 0; // an empty field goes back to the recommended number
                    tally();
                    touch();
                  },
                  onblur: () => setTimeout(tally),
                }),
              ),
        ),
      ),
      what,
      h(
        'div',
        { className: 'two' },
        withWishes(
          field(tr('Your message'), tr('optional, shown with the reward'), bind(r, 'note', touch)),
          r,
          'note',
          () => st.theme,
          touch,
        ),
        field(
          tr('Wrapping'),
          '',
          choose(r, 'wrap', {
            '': tr('None'),
            scratch: tr('Scratch card'),
            box: tr('Box to unwrap'),
            envelope: tr('Sealed envelope'),
            balloon: tr('Balloon to burst'),
            chest: tr('Chest with a lock'),
            ice: tr('Block of ice'),
          }),
        ),
      ),
      st.rewards.length > 1
        ? h(
            'div',
            { className: 'row' },
            btn('↑', () => swap(i, i - 1), { disabled: !i, ariaLabel: tr`Move ${tr`Reward ${i + 1}`} ${'up'}` }),
            btn('↓', () => swap(i, i + 1), {
              disabled: i === st.rewards.length - 1,
              ariaLabel: tr`Move ${tr`Reward ${i + 1}`} ${'down'}`,
            }),
            btn(tr('Remove'), () =>
              drop(st.rewards, i, r.name.trim() || tr`Reward ${i + 1}`, () => {
                touch();
                render();
              }),
            ),
          )
        : null,
    ),
  ) as Painted<HTMLDetailsElement>;
  item.dataset.key = 'reward-' + r.id;
  item.dataset.move = '';
  if (slim) {
    item.open = unfolded.has(r.id);
    item.addEventListener('toggle', () => unfolded[item.open ? 'add' : 'delete'](r.id));
    item.addEventListener('input', () => item.paint());
    item.paint = () => {
      const full = filled(r);
      line!.replaceChildren(
        h('b', { textContent: r.name.trim() || tr`Reward ${i + 1}` }),
        h('small', {
          textContent: ` ${(kind as HTMLSelectElement).selectedOptions[0].textContent}, ${r.task ? taskName({ task: { what: r.task, n: r.times } } as Reward) : tr`${r.need} points`}`,
        }),
        full ? '' : h('small', { className: 'empty', textContent: ' ' + tr('still empty') }),
      );
    };
    item.paint();
  }
  return item;
}

// Rewards change places, but the points belong to the place.
function swap(i: number, j: number) {
  const [a, b] = [st.rewards[i], st.rewards[j]],
    points = ({ need, own }: DraftReward) => ({ need, own }),
    [pa, pb] = [points(a), points(b)];
  // One that opens for a task has no place in the line of points.
  const plain = !a.task && !b.task;
  st.rewards[i] = plain ? Object.assign(b, pa) : b;
  st.rewards[j] = plain ? Object.assign(a, pb) : a;
  touch();
  render();
}

// A topic is a tile. Under the row of a picked one lies a strip: how well they know it, and which parts of it to use.
function topic(id: string) {
  const on = st.topics.includes(id),
    e = tile('topic-' + id, tr(TOPICS[id]), topicIcon(id), on, (v) => {
      st.autoTopic = false;
      st.topics = v ? [...st.topics, id] : st.topics.filter((x) => x !== id);
      st.easy = st.easy.filter((x) => x !== id);
      if (v) st.easy.push(id);
      touch();
      render();
    });
  if (!on || id === 'general') return [e];
  // Buttons of which some are pressed. `is` says which, and `f` changes it.
  const chips = <K extends string | boolean>(
    label: string,
    all: [K, string][],
    is: (k: K) => boolean,
    f: (k: K) => void,
  ) => {
    const box = h('div', {
        className: 'chips',
        role: 'group',
        ariaLabel: label,
      }),
      set = () => [...box.children].forEach((b, i) => b.setAttribute('aria-pressed', is(all[i][0])));
    box.append(
      ...all.map(([k, n]) =>
        btn(n, () => {
          f(k);
          set();
          touch();
        }),
      ),
    );
    set();
    return box;
  };
  // A little leaves out the entries for connoisseurs.
  const level = chips(
    tr`How well: ${tr(TOPICS[id])}`,
    [
      [true, tr('a little')],
      [false, tr('very well')],
    ],
    (easy) => st.easy.includes(id) === easy,
    (easy) => (st.easy = [...st.easy.filter((x) => x !== id), ...(easy ? [id] : [])]),
  );
  // Some topics have parts. Nothing picked means the whole topic.
  const now = () => st.subs[id] || [],
    parts =
      SUBS[id] &&
      chips(
        tr`Only some of it: ${tr(TOPICS[id])}`,
        Object.entries(SUBS[id]).map(([k, n]) => [k, tr(n)]),
        (k) => now().includes(k),
        (k) => (st.subs = { ...st.subs, [id]: now().includes(k) ? now().filter((x) => x !== k) : [...now(), k] }),
      );
  const strip = h(
    'div',
    { className: 'strip' },
    h('b', { textContent: tr(TOPICS[id]) }),
    h('span', { className: 'mut small', textContent: tr('They know it') }),
    level,
    parts ? h('span', { className: 'mut small', textContent: tr('All of it, or only:') }) : '',
    parts || '',
  );
  strip.dataset.key = 'parts-' + id;
  return [e, strip];
}
// A look is a small picture of its place, in its own colours.
function letters() {
  const box = h('div', { className: 'crates' });
  const draw = () =>
    box.replaceChildren(
      ...st.notes.map((text, i) =>
        h(
          'div',
          { className: 'crate one' },
          art('Letter'),
          h('input', {
            value: text,
            maxLength: 200,
            ariaLabel: tr`Note ${i + 1}`,
            placeholder: [tr('You’re doing great!'), tr('Remember our trip?'), tr('Almost there…')][i % 3],
            oninput: (e) => {
              st.notes[i] = (e.target as HTMLInputElement).value;
              touch();
            },
          }),
          btn(
            '×',
            () => {
              st.notes.splice(i, 1);
              touch();
              draw();
            },
            { className: 'quiet', ariaLabel: tr`Remove: ${tr`Note ${i + 1}`}` },
          ),
        ),
      ),
      st.notes.length < 5
        ? btn(tr('Add a note'), () => {
            st.notes.push('');
            touch();
            draw();
            box.querySelectorAll('input')[st.notes.length - 1].focus();
          })
        : '',
    );
  draw();
  return box;
}
function look(id: string) {
  const small = h('span', { className: 'mini' }, scene(id));
  small.dataset.theme = id;
  return tile('look-' + id, tr(THEMES[id].name), small, st.theme === id, () => wear(id), 'look');
}
function wear(id: string) {
  const old = THEMES[st.theme],
    now = THEMES[id];
  if (st.title === tr(old.title)) st.title = tr(now.title);
  if (st.intro === tr(old.intro)) st.intro = tr(now.intro);
  // Christmas brings its questions along, unless the giver has already chosen them.
  if (id === 'christmas' && !st.kids && !st.topics.includes('christmas')) {
    st.topics = [...st.topics, 'christmas'];
    st.autoTopic = true;
  } else if (st.autoTopic && id !== 'christmas') {
    st.topics = st.topics.filter((x) => x !== 'christmas');
    st.autoTopic = false;
  }
  st.theme = id;
  touch();
  render();
}

function choose<T extends object>(
  o: T,
  k: Typed<T> & string,
  options: Record<string, string>,
  as: (v: string) => unknown = String,
) {
  const s = h(
    'select',
    {
      onchange: () => {
        o[k] = as(s.value) as T[typeof k];
        touch();
      },
    },
    // The empty one is the usual choice, so it comes first, also before numbers.
    ...Object.entries(options)
      .sort(([a], [b]) => (!!a as unknown as number) - (!!b as unknown as number))
      .map(([value, textContent]) => h('option', { value, textContent })),
  );
  s.className = k;
  s.value = (o[k] ?? '') as string;
  return s;
}
async function picture(f: File) {
  const u = URL.createObjectURL(f),
    i = new Image();
  i.src = u;
  await i.decode();
  const s = Math.min(i.naturalWidth, i.naturalHeight),
    c = h('canvas', { width: 480, height: 480 });
  c.getContext('2d')!.drawImage(i, (i.naturalWidth - s) / 2, (i.naturalHeight - s) / 2, s, s, 0, 0, 480, 480);
  URL.revokeObjectURL(u);
  return c.toDataURL('image/jpeg', 0.85);
}
function pictures() {
  const box = h('div'),
    draw = () =>
      refit(box, () =>
        box.replaceChildren(
          h('h3', { textContent: tr('Your own pictures'), style: 'margin:16px 0 6px' }),
          h('p', {
            className: 'mut small',
            textContent: tr('The middle square is used. The name is the answer.'),
          }),
          ...st.pics.map((p, i) =>
            h(
              'div',
              { className: 'row', style: 'margin-bottom:8px' },
              h('img', { src: p.img, alt: '', width: 44, height: 44 }),
              spot('pic-' + i, h('div', { style: 'flex:1' }, bind(p, 'n', touch, { ariaLabel: tr('Answer') }))),
              btn(tr('Remove'), () => {
                drop(st.pics, i, p.n || tr('Answer'), () => {
                  touch();
                  draw();
                });
              }),
            ),
          ),
          chooser(
            tr('Add pictures'),
            '',
            async (files) => {
              for (const f of files)
                try {
                  st.pics.push({ n: f.name.replace(/\.[^.]+$/, ''), img: await picture(f) });
                } catch (x) {
                  say(tr`Can’t read ${f.name}.`, 'bad');
                }
              touch();
              draw();
            },
            { accept: 'image/*', multiple: true },
          ),
          check(tr('Use only my pictures'), st.ownPics, (v) => {
            st.ownPics = v;
            touch();
          }),
        ),
      );
  draw();
  return box;
}
// The game about the giver has a place of its own, because it has no ready questions.
function aboutUs() {
  const box = ownQuestions('know', st, () => {
      tally();
      touch();
    }),
    first = box.querySelector<HTMLInputElement>('.ownform input')!,
    ideas = h(
      'div',
      { className: 'chips ideas', role: 'group', ariaLabel: tr('Ideas for questions') },
      ...FORMS.know.ideas!.map((t) =>
        btn(tr(t), () => {
          first.value = tr(t);
          box.querySelectorAll<HTMLInputElement>('.ownform input')[1].focus();
        }),
      ),
    );
  box
    .querySelector('.ownform')!
    .before(
      h('p', { className: 'mut small', style: 'margin:0 0 6px', textContent: tr('Ideas, press one to use it:') }),
      ideas,
    );
  return box;
}
// Whole photos, small enough to travel
async function photo(f: File, longest = 1100, quality = 0.82) {
  const u = URL.createObjectURL(f),
    i = new Image();
  try {
    i.src = u;
    await i.decode();
    const k = Math.min(1, longest / Math.max(i.naturalWidth, i.naturalHeight)),
      c = h('canvas', { width: Math.round(i.naturalWidth * k), height: Math.round(i.naturalHeight * k) });
    c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(u);
  }
}
function photos() {
  const box = h('div'),
    draw = () =>
      refit(box, () =>
        box.replaceChildren(
          h(
            'div',
            { className: 'photos' },
            ...st.photos.map((src, i) =>
              h(
                'figure',
                {},
                h('img', { src, alt: tr`Photo ${i + 1}` }),
                btn(
                  '×',
                  () =>
                    drop(st.photos, i, tr`Photo ${i + 1}`, () => {
                      touch();
                      draw();
                    }),
                  { ariaLabel: tr`Remove photo ${i + 1}` },
                ),
              ),
            ),
          ),
          chooser(
            tr('Add photos'),
            '',
            async (files) => {
              for (const f of files)
                try {
                  st.photos.push(await photo(f));
                } catch (x) {
                  say(tr`Can’t read ${f.name}.`, 'bad');
                }
              touch();
              draw();
            },
            { accept: 'image/*', multiple: true },
          ),
        ),
      );
  draw();
  return box;
}
// One tick that sets the games, the topics, the pace and the hints for somebody small
const child = () =>
  h(
    'div',
    { className: 'child' },
    check(tr('It’s for a child, about 6 to 10 years old'), st.kids, (v) => {
      forChild(st, v);
      touch();
      render();
    }),
    h('p', {
      className: 'mut small',
      textContent: tr(
        'Easy games and questions, more time, free hints and bigger buttons. You can still change it all.',
      ),
    }),
  );
function questions(id: Block) {
  const [label, how] = FMT[id].slice(0, 2).map((x) => tr(x as string)),
    d = h('details'),
    t = h('textarea', {
      className: 'q',
      spellcheck: false,
      ariaLabel: label,
      value: st.packs[id] ?? listsIn(askOf(st))[id],
      oninput: () => {
        st.packs[id] = t.value;
        tally();
        touch();
      },
    });
  const lines = h(
    'div',
    {},
    h('p', {
      className: 'mut small',
      textContent: how + (HINTED.includes(id) ? tr(' End a line with ?? and a hint.') : ''),
    }),
    t,
    h(
      'p',
      { style: 'margin:8px 0 0' },
      btn(tr('Restore the original'), async () => {
        if (await sure(tr`Restore the original “${label}”?`, tr('Restore the original'))) {
          delete st.packs[id];
          tally();
          t.value = listsIn(askOf(st))[id];
          touch();
        }
      }),
    ),
  );
  if (!hasForm(id)) {
    d.append(h('summary', { textContent: label }), lines);
    return spot('pack-' + id, d);
  }
  // Fields for the giver's own questions first, and the whole list as text for those who want it.
  d.append(
    h('summary', { textContent: label }),
    h(
      'div',
      {},
      ownQuestions(id, st, () => {
        tally();
        touch();
      }),
      id === 'pixel' ? pictures() : null,
      spot(
        'pack-' + id,
        h('details', { className: 'lines' }, h('summary', { textContent: tr('The whole list as text') }), lines),
      ),
    ),
  );
  return d;
}
// The gift as they will get it, without keeping the points
async function attempt() {
  const g = toGift(st);
  st.tried = true;
  await keep();
  await leave();
  preview(g);
}
async function run(b: HTMLButtonElement | HTMLInputElement, f: () => unknown) {
  b.disabled = true;
  try {
    await f();
  } catch (e) {
    if (e.flaws) flaws.refuse();
    else say(e.message, 'bad');
  }
  b.disabled = false;
}

// Links up to this long are used on their own. Longer ones break in many chats, so the gift goes into a file instead.
const LONGEST = 8000;
// The whole gift as one file. They open it on the start page, under Open a gift.
async function asFile() {
  if (guardOf(st))
    throw Error(tr('A file can’t count wrong answers. Send the link, or choose a password in the step Safety.'));
  const gift = toGift(st),
    file = fileName(st.title) + '.gift',
    text = await toFile(gift, newKey(), wordOf(st), true);
  save(file, text, 'application/octet-stream');
  empty(document.getElementById('link')!);
  st.sentAt = st.openAt;
  keep();
  say(
    tr`Saved ${file}, ${size(text.length)}. Send it to them. They open the start page, choose Open a gift and pick this file. Don’t put it online: it opens without a link.`,
    'ok',
  );
}
// What to do with a big gift when the online store can't take it. Most people send a file; somebody with their own copy of
// the site can put it there and get a link.
function tooBig(box: HTMLElement, why = '') {
  say(why, 'bad');
  if (guardOf(st))
    return say(
      `${why} ${tr('A question or a PIN needs the online store. You can also choose a password in the step Safety.')}`.trim(),
      'bad',
    );
  box.replaceChildren(
    h(
      'div',
      { className: 'ways' },
      h('p', {
        textContent: tr('You can still send this gift as one file. They open it on the start page, under Open a gift.'),
      }),
      btn(tr('Make the file to send'), (e) => run(e.target as HTMLButtonElement, asFile), { className: 'main' }),
      h(
        'details',
        {},
        h('summary', { textContent: tr('I run my own copy of this site') }),
        h('p', {
          className: 'mut small',
          textContent: tr(
            'You get a sealed file and a link. The link works only after you upload the file to the folder docs/gifts in your repository.',
          ),
        }),
        btn(tr('Make a link and a file to upload'), (e) => run(e.target as HTMLButtonElement, () => deliver(true))),
      ),
    ),
  );
  unfold(box);
}
// How long the gift stays in the online store, and the way to take it back
const online = () =>
  st.online > Date.now()
    ? [
        // Up to 0.14 the store took gifts with any date.
        st.openAt && (new Date(st.openAt) as unknown as number) > st.online
          ? h('p', {
              className: 'msg bad',
              textContent: tr(
                'It will be deleted before it opens. Choose an earlier opening date in the step Safety and make the link again.',
              ),
            })
          : '',
        h('p', {
          className: 'mut small',
          textContent: tr`This gift is online until ${new Date(st.online).toLocaleDateString(getLang(), { dateStyle: 'long' })}. Then it is deleted and the link stops working.`,
        }),
        btn(tr('Take the gift back'), (e) =>
          run(e.target as HTMLButtonElement, async () => {
            await takeBack(st.pen);
            st.online = 0;
            keep();
            empty(document.getElementById('link')!);
            empty(document.getElementById('online')!);
            say(tr('Taken back. In a minute the link stops working. To send it again, make the link again.'), 'ok');
          }),
        ),
      ]
    : [];
// How many wrong answers there were. If they aren't theirs, somebody else has the link.
const wrongOf = (n: number) =>
  !n
    ? tr('No wrong answers so far.')
    : n >= TRIES
      ? tr('Locked after ten wrong answers. If they weren’t theirs, somebody else has the link.')
      : tr`Wrong answers so far: ${n}. If they weren’t theirs, somebody else has the link.`;
// What came back from the person who got the gift
function heard() {
  const box = h('div', { className: 'heard' }),
    guard = guardOf(st);
  const look = async () => {
    try {
      const { open, thanks, wrong } = await newsOf(st.pen, st.key);
      box.replaceChildren(
        guard ? h('p', { className: wrong ? 'warn' : 'mut', textContent: wrongOf(wrong) }) : '',
        guard && wrong >= TRIES
          ? btn(tr('Let them try again'), (e) =>
              run(e.target as HTMLButtonElement, async () => {
                await again(st.pen);
                await look();
              }),
            )
          : '',
        !st.tell
          ? ''
          : h('p', {
              className: open ? 'ok' : 'mut',
              textContent: open
                ? tr`✓ Opened on ${new Date(open).toLocaleString(getLang(), { dateStyle: 'long', timeStyle: 'short' })}`
                : tr('Not opened yet.'),
            }),
        thanks ? h('blockquote', { textContent: thanks }) : '',
        btn(tr('Look again'), (e) => run(e.target as HTMLButtonElement, look), { className: 'quiet' }),
      );
    } catch (e) {
      box.replaceChildren(h('p', { className: 'mut small', textContent: e.message }));
    }
  };
  if (STORE && (st.tell || guard) && st.online > Date.now()) look();
  return box;
}
const isBig = (gift: Gift) =>
  gift.songs ||
  gift.pics ||
  gift.photos ||
  gift.back ||
  gift.rewards.some((r) => r.type === 'file' || r.type === 'voice');
// `tiny` puts a gift online that would also fit into the link, so that the link gets short. One that is online already goes
// there again, or the link they have would still bring the old gift.
async function deliver(own?: boolean, tiny = st.tell || st.online > Date.now()) {
  const guard = guardOf(st);
  const gift = toGift(st),
    box = document.getElementById('link')!,
    web = /^https?:$/.test(location.protocol);
  box.replaceChildren();
  let hash = isBig(gift) || guard ? '' : await toHash(gift, wordOf(st)),
    file = '';
  const small = hash;
  const big = !hash || hash.length > LONGEST || (tiny && STORE && web);
  if (big && !own) {
    if (!STORE || !web) return tooBig(box);
    const again = st.online > Date.now();
    try {
      const text = await toFile(gift, st.key, wordOf(st)),
        sent = await sendUp(
          text,
          st.pen,
          (st.openAt && +new Date(st.openAt)) as number,
          (part) => say(tr`Sending ${size(text.length)}… ${Math.round(part * 100)}%`),
          guard,
        );
      hash = `#c=${sent.id}.${st.key}`;
      st.online = sent.until;
    } catch (e) {
      if (!small || small.length > LONGEST) return tooBig(box, e.message);
      await deliver(false, false);
      return say(
        e.message +
          ' ' +
          (st.tell
            ? tr('The long link works, but it doesn’t tell you anything.')
            : tr('The long link works all the same.')) +
          (again ? ' ' + tr('The link you made before still brings the old gift.') : ''),
        'bad',
      );
    }
    say(
      again
        ? tr('Ready. The link is the same as before, and now it brings the changed gift.')
        : tr('Ready. The gift is online, sealed, and this link opens it.'),
      'ok',
    );
  } else if (big) {
    const name = `${fileName(st.title)}-${st.id.replace(/\W/g, '').slice(0, 5)}`,
      text = await toFile(gift, st.key, wordOf(st));
    file = name + '.keyhunt';
    hash = `#f=${name}.${st.key}`;
    save(file, text, 'application/octet-stream');
    // Kept here too, so that the giver can open the link before the file is online.
    for (const k of (await keys()).filter((k) => String(k).startsWith('made:'))) await del(k);
    await put('made:' + name, text);
    say(
      tr`Saved ${file}, ${size(text.length)}. Upload it to the folder docs/gifts in your repository. The link works a minute or two later.`,
      'ok',
    );
  } else say(tr('Ready. The whole gift is in this link.'), 'ok');
  st.sentAt = st.openAt;
  keep();
  const url = new URL(document.body.dataset.play!, location.href).href.split('#')[0] + hash,
    inp = h('input', { value: url, readOnly: true, ariaLabel: tr('Link to send'), onfocus: () => inp.select() });
  const copy = btn(
    tr('Copy the link'),
    async () => {
      try {
        await navigator.clipboard.writeText(url);
        copy.textContent = tr('Copied');
      } catch (e) {
        inp.focus();
        copy.textContent = tr('Press Ctrl+C');
      }
    },
    { className: 'main' },
  );
  box.append(h('div', { className: 'row' }, h('div', { style: 'flex:1 1 260px' }, inp), copy));
  if (url.length <= FITS) box.append(share(url, gift));
  else if (web && STORE && !file)
    box.append(
      h(
        'div',
        { className: 'share' },
        h(
          'div',
          {},
          h('b', { textContent: tr('Shorter link and QR code') }),
          h('p', {
            className: 'mut small',
            textContent: tr(
              'The gift goes online, sealed, and the link gets short enough for any chat and for a card to print. It stays there until 90 days after it can be opened.',
            ),
          }),
          btn(tr('Make it short'), (e) => run(e.target as HTMLButtonElement, () => deliver(false, true))),
        ),
      ),
    );
  const notes: string[] = [];
  if (!web)
    notes.push(
      tr(
        'This page is open from your disk, so the link only works on this computer. Use the published page to make the link you send.',
      ),
    );
  if (!file && url.length > 1900)
    notes.push(
      tr`The link has ${url.length} characters. Some chats cut messages at 2000, so send it by e-mail or shorten your texts.`,
    );
  notes.push(
    st.door === 'password'
      ? tr('Tell them the password some other way than the link.')
      : st.door === 'pin'
        ? tr('Tell them the PIN some other way than the link.')
        : guard
          ? tr('Before anything else the page asks your question.')
          : tr('Anyone with the link can open the gift, so send it only to them.'),
  );
  box.append(
    h('p', {
      className: 'mut small',
      style: 'margin-top:10px',
      textContent: notes.join('\n'),
    }),
  );
  document.getElementById('online')!.replaceChildren(...online());
  app.querySelector('.heard')?.replaceWith(heard());
  unfold(box);
}

// The questions can be in another language than the page. Without them the English ones stay in the fields.
const loaded = (ask: Lang) => load(ask).catch((e) => document.getElementById('out') && say(e.message, 'bad'));
const asking = () => {
  const e = choose(st, 'ask', { '': tr('Like the rest of the gift'), en: tr('English'), pl: tr('Polish') });
  e.addEventListener('change', () => loaded(askOf(st)).then(render));
  return e;
};
// The player sees the same language. Texts the giver hasn't touched switch along.
const language = () =>
  flags(async (l) => {
    await loaded(st.ask || l);
    const t = THEMES[st.theme],
      same = { title: st.title === tr(t.title), intro: st.intro === tr(t.intro) };
    st.lang = l;
    keepLang(l);
    for (const k in same) if (same[k as 'title']) st[k as 'title'] = tr(t[k as 'title']);
    mark.textContent = '';
    touch();
    render();
    fade(app);
  });
const time = () =>
  playtime(st, () => {
    tally();
    touch();
  });
// The short way. The same draft, only with four questions on it.
function quick() {
  const moved = watch(app),
    focus = held(app),
    y = scrollY;
  hush();
  letGo();
  setLang(st.lang);
  setTheme(st.theme, ownOf());
  tune(st);
  document.title = tr('Make a gift') + ' · Unwrap Quest';
  const on = (at: number) => {
    brief = false;
    step = at;
    touch();
    render();
    scrollTo(0, 0);
  };
  screen(
    app,
    'minute',
    0.5,
    ...minute({
      tools: [mark, turns(), sizeBtn()],
      beside: beside(),
      samples: trying(),
      inside: st.rewards.flatMap((r, i) =>
        st.rewards.length > 1 ? [h('h3', { textContent: r.name || tr`Reward ${i + 1}` }), ...inside(r)] : inside(r),
      ),
      name: bind(st, 'who', touch, {
        ariaLabel: tr('Who is it for'),
        placeholder: tr('Their name, shown in the gift'),
      }),
      child: child(),
      looks: h(
        'div',
        { className: 'pick looks', role: 'radiogroup', ariaLabel: tr('Look') },
        ...Object.keys(THEMES).map(look),
      ),
      time: time(),
      language: language(),
      manual: () => leave().then(read),
      make: () => (basics(st).length ? flaws.refuse() : on(5)),
      all: () => {
        flaws.forget();
        on(0);
      },
    }),
  );
  demo();
  scrollTo(0, y);
  focus();
  flaws.paint();
  moved();
}
function render() {
  if (brief) return quick();
  const moved = watch(app),
    focus = held(app);
  hush();
  setLang(st.lang);
  document.title = tr('Make a gift') + ' · Unwrap Quest';
  const y = scrollY,
    load = h('input', {
      type: 'file',
      accept: '.json',
      hidden: true,
      onchange: () =>
        load.files![0] &&
        run(load, async () => {
          say(tr('Reading…'));
          const r = await readDraft(await load.files![0].text(), st, say, askPass);
          // A copy of a gift that is already here replaces it, so ask first. Any other copy becomes one more gift.
          if (r.st !== st) {
            const same = (await gifts.all()).some((g) => g.id === r.st.id);
            if (same && !(await sure(tr('This gift is already here. Replace it with the copy?'), tr('Replace it'))))
              return say('');
            await open(r.st);
          }
          touch();
          render();
          step = STEPS.length - 1;
          show();
          say(r.text, 'ok');
        }),
    });
  secret = h('input', {
    autocomplete: 'off',
    spellcheck: false,
    ariaLabel: tr('Password for your copy'),
    placeholder: tr('Password, optional'),
  });
  setTheme(st.theme, ownOf());
  const section = (at: number, title: string, text: string, ...c: Child[]) =>
    h(
      'section',
      { className: 'step' + at },
      h('h2', { textContent: title }),
      text ? h('p', { className: 'mut', textContent: text }) : null,
      ...c,
    );
  // One gift at a time is on screen, the others wait here.
  const list = h('select', {
      ariaLabel: tr('Your gifts'),
      onchange: async () => open(restored((await gifts.load(list.value))!)),
    }),
    label = (g: gifts.Kept) => (g.who ? g.who + ': ' : '') + (g.title || 'Unwrap Quest'),
    fill = async () => {
      const saved = (await gifts.all()).filter((g) => g.id !== st.id);
      list.replaceChildren(...[st, ...saved].map((g) => h('option', { value: g.id, textContent: label(g) })));
    };
  fill();
  // On a phone the buttons for whole gifts wait behind three dots.
  const more = btn(
    '⋯',
    () => {
      const on = shelf.classList.toggle('all');
      more.setAttribute('aria-expanded', on);
    },
    { className: 'dots3', ariaLabel: tr('More') },
  );
  more.setAttribute('aria-expanded', false);
  const shelf = h(
    'div',
    { className: 'shelf row' },
    h('div', { className: 'which' }, list),
    more,
    h(
      'div',
      { className: 'whose' },
      bind(st, 'who', () => (touch(), (list.firstChild!.textContent = label(st))), {
        ariaLabel: tr('Who is it for'),
        placeholder: tr('Their name, shown in the gift'),
      }),
    ),
    btn(tr('New'), () => open(fresh(), true)),
    btn(tr('Duplicate'), () => open(gifts.copyOf(st)).then(touch)),
    btn(tr('Delete gift'), async () => {
      if (
        !(await sure(
          tr`Delete “${st.who || st.title}” from this browser? Links you already sent keep working.`,
          tr('Delete gift'),
        ))
      )
        return;
      clearTimeout(timer);
      timer = 0;
      mark.classList.remove('due');
      await gifts.drop(st.id);
      const next = await gifts.load();
      open(next ? restored(next) : fresh());
    }),
  );
  const nav = h(
    'nav',
    { className: 'steps' },
    ...STEPS.map((n, i) => {
      const b = btn(i + 1, () => go(i));
      b.append(h('span', { textContent: '. ' + tr(n) }));
      return b;
    }),
  );
  nav.setAttribute('aria-label', tr('Steps'));
  screen(
    app,
    'creator',
    1,
    beside(),
    h(
      'div',
      { className: 'top maker' },
      h('h1', { textContent: tr('Make a gift') }),
      h(
        'div',
        { className: 'row' },
        mark,
        turns(),
        sizeBtn(),
        btn(tr('Manual'), () => leave().then(read), { className: 'quiet' }),
        language(),
        h('a', { className: 'small', href: document.body.dataset.play || '#', textContent: tr('Start page') }),
      ),
    ),
    h('p', {
      className: 'intro',
      textContent: tr(
        'Hide something digital behind small games. You get a link or a file to send. Nothing leaves this page before you press “Make the link”.',
      ),
    }),
    shelf,
    nav,
    section(
      0,
      tr('Rewards'),
      tr(
        'They open in this order. Each game gives up to 100 points for the best try, and the score carries over. The points adjust to the games you pick below, and you can type your own.',
      ),
      h('p', { className: 'tip tally', role: 'status' }),
      h('h3', { textContent: tr('How long should they play?'), style: 'margin:18px 0 6px' }),
      time(),
      ...st.rewards.map(reward),
      btn(tr('Add a reward'), () => {
        const r = newReward();
        st.rewards.push(r);
        unfolded.clear();
        unfolded.add(r.id);
        touch();
        render();
      }),
      ' ',
      btn(
        tr('Use the recommended points'),
        () => {
          st.rewards.forEach((r) => (r.own = false));
          st.minutes = 0;
          tally();
          touch();
        },
        { id: 'retune', className: 'quiet' },
      ),
    ),
    section(
      1,
      tr('Theme'),
      '',
      h(
        'div',
        { className: 'pick looks', role: 'radiogroup', ariaLabel: tr('Look') },
        ...Object.keys(THEMES).map(look),
      ),
      ownLook(),
      seen(
        'start',
        field(tr('Title'), tr('{name} turns into their name, here and in every message'), bind(st, 'title', touch)),
      ),
      withWishes(
        seen(
          'start',
          field(tr('Opening message'), tr('optional'), bind(st, 'intro', touch, { className: 'short' }, 'textarea')),
        ),
        st,
        'intro',
        () => st.theme,
        touch,
      ),
      withWishes(
        seen(
          'end',
          field(
            tr('Last message'),
            tr('optional, shown when everything is open'),
            bind(st, 'finale', touch, { className: 'short' }, 'textarea'),
          ),
        ),
        st,
        'finale',
        () => st.theme,
        touch,
      ),
      seen('end', field(tr('Signed'), tr('optional, under the last message'), bind(st, 'from', touch))),
      wide.matches ? '' : h('div', { style: 'margin-top:18px' }, previewBox()),
    ),
    section(
      1,
      tr('Notes on the way'),
      tr('A few words that lie between the games. They find one after another as the points come in, up to five.'),
      letters(),
    ),
    section(
      4,
      tr('The hidden way out'),
      tr(
        'A gift shouldn’t be a chore. When they’ve had enough, tell them how: double-click or double-tap an empty spot on the page with the games, type this word and press Enter. Everything opens at once. The game never mentions it. Leave it empty to switch it off.',
      ),
      h(
        'div',
        { className: 'row' },
        spot('word', h('div', { style: 'flex:1 1 240px' }, bind(st, 'word', touch, { ariaLabel: tr('Way-out word') }))),
        btn(tr('Another word'), () => {
          st.word = newWord();
          touch();
          render();
        }),
      ),
      check(
        tr('Quiet help: after 20 tries without a reward, the points they need slowly drop, down to 70%'),
        st.mercy,
        (v) => {
          st.mercy = v;
          touch();
        },
      ),
    ),
    section(
      4,
      tr('What opens the gift'),
      tr('Here you choose whether the link is enough, or they also need to know something.'),
      door(st, touch, render),
    ),
    section(
      4,
      tr('Opening date'),
      tr(
        'For a surprise you send early: until that day and time they only see a countdown and can’t play, then the games open by themselves. It goes by the clock on their device.',
      ),
      spot(
        'openAt',
        field(
          tr('Opening date'),
          tr('leave it empty and they can play at once'),
          bind(st, 'openAt', touch, { type: 'datetime-local' }),
        ),
      ),
      field(
        tr('Teaser for the countdown'),
        tr('optional, it shows behind the glass bit by bit, so don’t give the reward away'),
        bind(st, 'teaser', touch, { maxLength: 120 }),
      ),
      h(
        'p',
        { className: 'row', style: 'margin-top:14px' },
        btn(tr('See the countdown'), async () => {
          await leave();
          preview(waitOnly(st), true);
        }),
        h('span', {
          className: 'small mut',
          textContent: tr(
            'A wall of glass cracks and falls apart as the date comes closer. Here you can look at every stage.',
          ),
        }),
      ),
    ),
    section(
      2,
      tr('Games'),
      '',
      child(),
      h(
        'div',
        { className: 'row sets' },
        ...Object.entries(SETS).map(([n, on]) =>
          btn(tr(n), () => {
            st.off = (Object.keys(GAMES) as GameId[]).filter((id) => !on.includes(id));
            touch();
            render();
          }),
        ),
      ),
      h('p', { className: 'tip tally' }),
      spot('games', h('div')),
      h(
        'p',
        { className: 'tip songless' },
        tr('Name that tune joins in once you add songs.') + ' ',
        btn(tr('Add songs'), () => go(3)),
      ),
      h(
        'p',
        { className: 'tip askless' },
        tr('How well do you know me? joins in once you write questions about the two of you.') + ' ',
        btn(tr('Write questions'), () => go(3)),
      ),
      ...(Object.values(GROUPS) as [string, GameId[]][]).map(([name, ids]) =>
        h(
          'div',
          { className: 'pick-games' },
          h('h3', { textContent: tr(name) }),
          h(
            'div',
            { className: 'pick', role: 'group', ariaLabel: tr(name) },
            ...ids.map((id) =>
              tile('game-' + id, tr(face(id, st)[0]), gameIcon(id, st), !st.off.includes(id), (v) => {
                st.off = v ? st.off.filter((x) => x !== id) : [...st.off, id];
                tally();
                touch();
              }),
            ),
          ),
        ),
      ),
    ),
    section(
      2,
      tr('Difficulty'),
      '',
      levels(st, () => {
        tally();
        touch();
      }),
      h(
        'div',
        { className: 'two' },
        field(tr('Hints'), '', choose(st, 'hints', { free: tr('Free'), normal: tr('Cost points'), off: tr('None') })),
        field(
          tr('Break before the same game again'),
          tr('a few other games are always open'),
          choose(st, 'rest', {
            '': automatic(),
            0: tr('None'),
            60: tr('1 minute'),
            180: tr('3 minutes'),
            300: tr('5 minutes'),
            600: tr('10 minutes'),
            900: tr('15 minutes'),
          }),
        ),
        field(
          tr('How to play'),
          tr('a few short steps for each game'),
          choose(st, 'guide', { '': tr('Before the first try'), ask: tr('Only behind the question mark') }),
        ),
        field(
          tr('The games lie'),
          tr('they can switch it'),
          choose(st, 'view', { map: tr('On a map'), '': tr('In tiles') }),
        ),
        field(
          tr('Size of the text'),
          tr('they can switch it'),
          choose(st, 'text', { 0: tr('Normal text'), 1: tr('Larger'), 2: tr('Largest') }, Number),
        ),
      ),
      check(
        tr('A final challenge before the last reward: three locks, about a minute, can be skipped'),
        st.final,
        (v) => {
          st.final = v;
          touch();
        },
      ),
      check(
        tr('A wheel of fortune: a spin for every few games, with a few extra points, a free hint or no waiting'),
        st.wheel,
        (v) => {
          st.wheel = v;
          touch();
        },
      ),
    ),
    section(
      2,
      tr('Topics'),
      tr(
        'Pick what they like and how well they know it. Questions, words and the look of some games follow. If a topic runs short for a game, a bit of everything fills in. Shell shock needs computers.',
      ),
      spot('topics', h('div')),
      h('div', { className: 'pick topics' }, ...Object.keys(TOPICS).flatMap(topic)),
    ),
    section(
      3,
      tr('How well do you know me?'),
      tr(
        'A game about the two of you. Write three questions or more, with the right answer and one to three wrong ones. After the answer they can read a few words from you.',
      ),
      aboutUs(),
    ),
    section(
      3,
      tr('Photos for the jigsaw'),
      tr(
        'Add photos of the two of you, or any other pictures. Without them the jigsaw shows a place that suits the look.',
      ),
      photos(),
    ),
    section(
      3,
      tr('Songs for Name that tune'),
      tr(
        'Record a song from another tab or add music files. The app suggests clips: the start, the chorus and the biggest moment. The chorus is a guess, so give it a listen.',
      ),
      songs(st, () => {
        tally();
        touch();
      }),
    ),
    section(
      3,
      tr('Questions'),
      tr('Everything is filled in already. Open a block to add questions of your own.'),
      field(tr('Language of the questions'), tr('the page itself follows the flags at the top'), asking()),
      ...(Object.keys(FMT) as Block[]).filter((id) => id !== 'tunes').map(questions),
    ),
    section(
      5,
      tr('Finish'),
      tr(
        'Send a link, and they start playing right away, or send a file they open on the start page. A small gift is in the link itself. One with songs, pictures or files is sealed first and kept online until 90 days after it can be opened. After a change, make the link again: the points they already have stay.',
      ),
      h('p', { className: 'tip sum' }),
      overview(st, { go, fix: () => flaws.refuse(), play: (e) => run(e.target as HTMLButtonElement, attempt) }),
      h(
        'div',
        { className: 'row', style: 'margin-top:14px' },
        btn(tr('Make the link'), (e) => run(e.target as HTMLButtonElement, () => deliver()), { className: 'main' }),
        btn(tr('Make a file'), (e) => run(e.target as HTMLButtonElement, asFile), { className: 'main' }),
        btn(tr('Try it'), (e) => run(e.target as HTMLButtonElement, attempt)),
      ),
      h('p', {
        className: 'mut small',
        style: 'margin:12px 0 0',
        id: 'locked',
      }),
      STORE
        ? check(tr('Tell me when it’s opened, and let them write back'), st.tell, (v) => {
            st.tell = v;
            touch();
          })
        : '',
      STORE
        ? h('p', {
            className: 'mut small',
            textContent: tr(
              'You find both here. They are told that you can see it. The gift then goes online, sealed, and so does their answer.',
            ),
          })
        : '',
      heard(),
      h('div', { id: 'online' }, ...online()),
    ),
    section(
      5,
      tr('One gift for many people'),
      tr(
        'For a team, a class or wedding guests. Write down the names, and everybody gets a link of their own, with their name in the gift. Each person can have their own key or link in it, too.',
      ),
      crowd(),
    ),
    section(
      5,
      tr('Your own copy'),
      tr(
        'It holds everything, so you can change the gift later or on another computer. It shows the rewards, so keep it to yourself or lock it with a password.',
      ),
      h(
        'div',
        { className: 'row' },
        spot('secret', h('div', { style: 'flex:0 1 260px' }, secret)),
        btn(tr('Save my copy'), (e) =>
          run(e.target as HTMLButtonElement, async () => {
            const word = secret.value.trim();
            if (word && word.length < PASSWORD) return flaws.refuse('secret');
            save(fileName(st.title) + '-MY-COPY.json', await lockCopy(st, word), 'application/json');
            say(
              word
                ? tr('Saved and locked. Without the password nobody can open it, not even you.')
                : tr('Saved. Keep it to yourself: it shows the rewards.'),
              'ok',
            );
          }),
        ),
        btn(tr('Load a copy or old songs'), () => load.click()),
        load,
      ),
    ),
    h('p', { id: 'out', className: 'msg', role: 'status' }),
    h('div', { id: 'link', className: 'step5' }),
    h(
      'div',
      { className: 'row walk' },
      btn(tr('Previous'), () => go(step - 1), { id: 'prev' }),
      btn(tr('Next'), () => go(step + 1), { id: 'next', className: 'main' }),
    ),
    h('p', { className: 'center' }, report()),
  );
  tally();
  show();
  demo();
  scrollTo(0, y);
  focus();
  flaws.paint();
  moved();
}

const STEPS = ['Rewards', 'Look', 'Games', 'Questions and music', 'Safety', 'Send'];
// Every step stays on the page, only one is on show.
function show() {
  app.querySelectorAll<HTMLElement>('[class*=step]').forEach((e) => {
    const at = /\bstep(\d)/.exec(e.className);
    if (at) e.hidden = +at[1] !== step;
  });
  app.querySelectorAll('.steps button').forEach((b, i) => {
    b.classList.toggle('on', i === step);
    b.setAttribute('aria-current', i === step ? 'step' : 'false');
  });
  document.getElementById('locked')!.textContent = {
    password: tr('The link and the file are locked with your password. Send it some other way.'),
    ask: tr('The link asks your question first. After ten wrong answers the gift locks itself.'),
    pin: tr('The link asks for your PIN first. Send it some other way. After ten wrong tries the gift locks itself.'),
    '': tr(
      'Anybody who gets hold of the link or the file can open the gift. In the step Safety you can add a password, a question or a PIN.',
    ),
  }[st.door];
  document.getElementById('prev')!.hidden = !step;
  document.getElementById('next')!.hidden = step === STEPS.length - 1;
}
function go(i: number) {
  const way = i < step ? -1 : 1,
    same = i === step;
  if (!same) flaws.leave(step);
  step = i;
  hush();
  show();
  if (!same) app.querySelectorAll('.step' + i).forEach((e) => slide(e, way));
  const top = app.querySelector('.steps')!.getBoundingClientRect().top;
  if (top < 0) scrollBy(0, top - 10);
}
