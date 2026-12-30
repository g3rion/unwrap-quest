import type { Probe } from './play.ts';
import type { GameId, Gift, Reward } from '../shared/types.ts';
import { art } from '../shared/art.ts';
import { tr, getLang } from '../shared/i18n.ts';
import { h, btn, rnd, shuffle } from '../shared/dom.ts';
import { screen } from '../shared/screen.ts';
import { watch } from '../shared/unfold.ts';
import { sure } from '../shared/dialog.ts';
import { un, enc, toUrl } from '../shared/bytes.ts';
import { norm } from '../shared/text.ts';
import { face, clock, grouped } from '../shared/games.ts';
import { gameIcon } from '../shared/icons.ts';
import { safeUrl } from '../shared/gift.ts';
import {
  D,
  S,
  save,
  sync,
  reset,
  total,
  next,
  needs,
  opened,
  rest,
  resting,
  line,
  ready,
  goal,
  left,
} from './state.ts';
import { leave, every, later } from './loop.ts';
import { fx, move, calm, confetti, soundBtn } from './fx.ts';
import { type Part, manual, PLAYER } from '../shared/manual.ts';
import { steam } from '../shared/steam.ts';
import { voice } from '../shared/voice.ts';
import { coupon } from './coupon.ts';
import { choice } from './choice.ts';
import { stamps } from './task.ts';
import { spots, found } from './notes.ts';
import { won, haul, keepsake, passing } from './won.ts';
import { wheel } from './fortune.ts';
import { taskName } from '../shared/tasks.ts';
import { notice, hello, thanks } from './answer.ts';
import { sizeBtn } from '../shared/size.ts';
import { report } from '../shared/report.ts';
import { opening } from './opening.ts';
import { play } from './play.ts';
import { trail } from './trail.ts';
import { toys } from './toys/index.ts';
import { challenge } from './final.ts';
import { slow, peek } from './peek.ts';
import { wrapped } from './wraps.ts';
const app = document.getElementById('app')!;
// The creator, while somebody tries the gift out there
type Trying = { short?: boolean; use?: () => void; home?: () => void };

// An arrow that drops into a tray, and a tick once it was pressed
const saveIcon = () => {
  const e = h('i', { ariaHidden: 'true' });
  e.innerHTML =
    '<svg viewBox="0 0 24 24"><path class="arrow" d="M12 3v11m-5-5 5 5 5-5"/><path class="tray" d="M4 15v5h16v-5"/><path class="check" d="m7 11 4 4 7-9"/></svg>';
  return e;
};
// A reward is { id, name, need, type, ... }: text (a key, code or message), link (url) or file (file, mime, data).
function contents(r: Reward): HTMLElement {
  if (r.type === 'voice') return voice(r.voice!, r.secs!);
  if (r.type === 'coupon') return coupon(r);
  if (r.type === 'pick') return choice(r, contents);
  if (r.type === 'link') {
    const url = safeUrl(r.url!);
    return url
      ? h('p', {}, h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', textContent: url }))
      : h('div', { className: 'big', textContent: r.url });
  }
  if (r.type === 'file') {
    const picture = /^image\/(png|jpeg|gif|webp)$/.test(r.mime!),
      // Anything but a picture can only be saved. A page inside a gift must never open as if it belonged to this site.
      type = picture ? r.mime : 'application/octet-stream',
      url = URL.createObjectURL(new Blob([un(r.data!)], { type }));
    return h(
      'div',
      {},
      picture ? h('img', { src: url, alt: r.name, className: 'gift-pic' }) : null,
      h(
        'p',
        {},
        h(
          'a',
          {
            href: url,
            download: r.file,
            className: 'save',
            onclick: (e) => {
              const a = e.currentTarget as HTMLElement;
              a!.classList.remove('done');
              void a!.offsetWidth;
              a!.classList.add('done');
            },
          },
          saveIcon(),
          h('span', { textContent: tr('Save ') + r.file }),
        ),
      ),
    );
  }
  const shop = steam(r);
  const copy = btn(tr('Copy'), async () => {
    try {
      await navigator.clipboard.writeText(r.text!);
      copy.textContent = tr('Copied');
    } catch (e) {
      copy.textContent = tr('Select it and press Ctrl+C');
    }
  });
  return h(
    'div',
    {},
    h('div', { className: 'big', textContent: r.text }),
    h(
      'p',
      { className: 'row', style: 'justify-content:center' },
      copy,
      shop &&
        h(
          'a',
          { href: shop, target: '_blank', rel: 'noopener noreferrer', className: 'save' },
          h('span', { textContent: tr('Add it on Steam') }),
        ),
    ),
  );
}

const wrapping = (r: Reward) =>
  wrapped(r, contents, () => {
    S.seen = { ...S.seen, [r.id]: true };
    save();
    fx('win');
    board();
    confetti(90, app.querySelector(`[data-id="${CSS.escape(r.id)}"]`));
  });

// A code that shows itself while the points come in. `was` are the points from before, so that new signs can turn over.
function showing(r: Reward, was: number, pts: number) {
  if (!r.slow || r.type !== 'text' || !slow(r.text!)) return null;
  const [old, now] = [was, pts].map((p) => peek(r.text!, r.id, p / needs(r))),
    e = h('p', { className: 'peek', role: 'img' }, h('u'));
  // The line breaks after a dash, not inside a group.
  now.forEach((c, i) => {
    const gap = c && !/[\p{L}\p{N}]/u.test(c);
    (e.lastChild as Element).append(
      h('span', {
        textContent: c ?? '',
        className: c === null ? 'hid' : gap ? 'sep' : old[i] === null ? 'new' : '',
      }),
    );
    if (gap) e.append(h('u'));
  });
  e.setAttribute('aria-label', now.map((c) => c ?? '_').join(' '));
  return e;
}

// The last reward can have three locks of its own, see final.ts.
const opens = (r: Reward) =>
  D.final && r === line().at(-1)
    ? challenge(
        r.name,
        () => unlock([r]),
        () => board(),
      )
    : unlock([r]);

function unlock(rewards: Reward[]) {
  const from = rewards[0],
    fresh = rewards.filter((r) => !S.found[r.id]);
  opened(rewards);
  opening(
    fresh.map((r) => r.name),
    () => {
      board();
      const at = app.querySelector(`[data-id="${CSS.escape(from.id)}"]`);
      at?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    },
  );
}

// The creator, already in the same look and with the two names the other way round
const inReturn = () => {
  const { theme, tint, lang, from, who } = D,
    create = document.body.dataset.create || 'create.html';
  return `${create}${create[0] === '#' ? '-back=' : '#back='}${toUrl(enc.encode(JSON.stringify({ theme, tint, lang, who: from, from: who })))}`;
};
// Everything is open: the giver's last words, and how the whole thing went.
function finale() {
  const played = D.games.filter((id) => S.plays[id]),
    tries = Object.values(S.plays).reduce((a, b) => a + b, 0),
    full = D.games.filter((id) => S.best[id]! >= 100).length,
    [top, second] = [...played].sort((a, b) => S.plays[b]! - S.plays[a]!),
    fact = (n: string | number, t: string) => h('div', {}, h('span', { textContent: t }), h('b', { textContent: n }));
  return h(
    'section',
    { className: 'finale card in' },
    h('h2', { textContent: D.who ? tr`That’s everything, ${D.who}!` : tr('That’s everything!') }),
    D.finale ? h('p', { className: 'letter', textContent: D.finale }) : null,
    D.from ? h('p', { className: 'letter sign', textContent: D.from }) : null,
    h(
      'div',
      { className: 'facts' },
      fact(total(), tr('Points')),
      fact(`${played.length}/${D.games.length}`, tr('Games played')),
      fact(tries, tr('Tries')),
      fact(full, tr('Full hundreds')),
    ),
    // Only when one game really leads
    second && S.plays[top]! > S.plays[second]!
      ? h('p', {
          className: 'mut',
          textContent: tr`Played most often: ${tr(face(top, D)[0])}.`,
        })
      : null,
    trying?.use
      ? h(
          'p',
          { className: 'row', style: 'justify-content:center' },
          btn(tr('Make one like it'), trying.use, { className: 'main' }),
          btn(tr('To the start page'), trying.home!),
        )
      : thanks(),
    trying
      ? null
      : h(
          'div',
          { className: 'row after-all' },
          btn(tr('Save as a page to keep'), keepsake),
          h(
            'a',
            { className: 'save', href: inReturn() },
            D.from ? tr`Make a gift for ${D.from}` : tr('Give something back'),
          ),
        ),
  );
}

// The points on their way from the game to the bar.
function fly(from: Element, bar: Element, n: number) {
  const a = from.getBoundingClientRect(),
    b = bar.getBoundingClientRect(),
    e = h('div', { className: 'fly', textContent: '+' + n });
  e.style.left = a.left + a.width / 2 + 'px';
  e.style.top = Math.min(a.top + a.height / 2, innerHeight - 40) + 'px';
  document.body.append(e);
  const to = {
    x: b.left + b.width / 2 - (a.left + a.width / 2),
    y: b.top - Math.min(a.top + a.height / 2, innerHeight - 40),
  };
  const run = move(
    e,
    [
      { transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 1, offset: 0.25 },
      { transform: `translate(calc(-50% + ${to.x}px), calc(-50% + ${to.y}px)) scale(.7)`, opacity: 0.9 },
    ],
    { duration: 850, easing: 'ease-in-out' },
  );
  if (run) run.onfinish = () => e.remove();
  else e.remove();
}

// The hidden way out: a double click or double tap on empty space on this page opens a blank box for the giver's word.
// Taps are counted here because phones don't all send dblclick. A wrong word just closes the box.
let box: HTMLInputElement | null = null,
  tap: { t: number; x?: number; y?: number } = { t: 0 };
addEventListener('pointerup', (e) => {
  const blank =
    [document.documentElement, document.body, app].includes(e.target as HTMLElement) ||
    (e.target as Element).matches?.('.games, .band, .gamegrid, .trail');
  if (box || !blank || !D?.word || !left() || !app.querySelector('.games')) return;
  const twice = e.timeStamp - tap.t < 450 && Math.hypot(e.pageX - tap.x!, e.pageY - tap.y!) < 30;
  tap = { t: twice ? 0 : e.timeStamp, x: e.pageX, y: e.pageY };
  if (!twice) return;
  const shut = () => {
    const b = box;
    box = null;
    if (!b) return;
    const run = move(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
    b.inert = true;
    if (run) run.onfinish = () => b.remove();
    else b.remove();
  };
  box = h('input', { className: 'aux', autocomplete: 'off', spellcheck: false, onblur: shut });
  box.style.left = Math.max(8, Math.min(e.pageX - 80, innerWidth - 190)) + 'px';
  box.style.top = e.pageY - 20 + 'px';
  box.onkeydown = (k) => {
    if (k.key === 'Escape') return shut();
    if (k.key !== 'Enter') return;
    const hit = norm(box!.value) === norm(D.word!);
    shut();
    if (hit) unlock(D.rewards);
  };
  document.body.append(box);
  // After the tap has finished, or the page takes the focus back.
  setTimeout(() => box?.focus(), 0);
});

// The first thing they see: who it's from, and what will never be asked of them. A link out of nowhere could be anything.
const trust = (): Part => [
  D.from ? tr`A gift from ${D.from}` : tr('A gift for you'),
  'Somebody hid something here for you. Play small games, collect points and open it.',
  'gift',
  h(
    'ul',
    { className: 'promise' },
    ...[
      D.from ? tr`${D.from} made it for you` : tr('Somebody made it for you. Ask them if you aren’t sure'),
      tr('No account, no payment, nothing to install'),
      tr('What you type in the games stays on this device'),
    ].map((textContent) => h('li', { textContent })),
  ),
];
// The player's manual comes once before the games, and a button on the page with the games brings it back.
export function before() {
  if (S.read) return board();
  leave();
  screen(
    app,
    'manual',
    1,
    manual(D.who ? tr`Hi ${D.who}!` : tr('How it works'), [trust(), ...PLAYER.slice(1)], tr('To the games'), () => {
      S.read = true;
      save();
      board();
      scrollTo(0, 0);
    }),
  );
  scrollTo(0, 0);
}
// A light runs over the tiles, slows down and stops on a game. New games come before the ones they have played.
let rolling: HTMLElement | 0 = 0;
function anyGame(g: HTMLElement) {
  if (rolling && g.contains(rolling)) return;
  const open = [...g.querySelectorAll<HTMLButtonElement>('.game:not(:disabled)')],
    fresh = open.filter((e) => !S.plays[e.dataset.game as GameId]),
    all = fresh.length ? fresh : open.length > 1 ? open.filter((e) => e.dataset.game !== S.any) : open;
  if (!all.length) return;
  const it = all[rnd(all.length)];
  S.any = it.dataset.game as GameId;
  if (calm) return it.click();
  rolling = it;
  const way = [...shuffle(open.filter((e) => e !== it)).slice(0, 9), it];
  it.scrollIntoView({ block: 'center', behavior: 'smooth' });
  let on: HTMLButtonElement | undefined,
    i = 0;
  const hop = () => {
    on?.classList.remove('lit');
    if (!g.isConnected) return (rolling = 0);
    on = way[i++];
    on.classList.add('lit');
    fx('tick');
    if (i < way.length) return later(hop, 60 + i * i * 3.5);
    move(on, [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 420, easing: 'ease-out' });
    later(() => {
      rolling = 0;
      // Somebody may have started another tab or game meanwhile.
      if (g.isConnected && !on!.disabled) on!.click();
    }, 620);
  };
  hop();
}
let back: (() => void) | null | undefined,
  trying: Trying | undefined,
  gift: Gift,
  was: number,
  last: GameId | null | undefined;
// With many rewards only the ones that matter now stand there: the last one opened, the ones to open and the next two.
// The rest folds up, so that the games stay close. `cards` are in the order of the rewards.
let spread: Record<string, boolean> = {};
function folded(cards: HTMLElement[], pts: number) {
  const all = line(),
    done = (r: Reward) => S.found[r.id] && (!r.wrap || S.seen?.[r.id]),
    wait = (r: Reward) => !S.found[r.id] && pts < needs(r);
  if (all.length <= 6) return cards;
  // At the end the last one stays in sight, and the words of the giver come right after it.
  const first = all.findIndex((r) => !done(r));
  let from = (first < 0 ? all.length : first) - 1,
    to = all.length;
  while (to && wait(all[to - 1])) to--;
  to += 2;
  if (from < 2) from = 0;
  if (all.length - to < 2) to = all.length;
  const fold = (key: string, name: string, list: HTMLElement[]) => {
    if (!list.length) return [];
    const e = h(
      'details',
      { className: 'more-keys', open: !!spread[key] },
      h('summary', { textContent: name }),
      ...list,
    );
    e.dataset.key = 'fold-' + key;
    e.addEventListener('toggle', () => (spread[key] = e.open));
    return [e];
  };
  return [
    ...fold('old', tr`Opened already: ${from}`, cards.slice(0, from)),
    ...cards.slice(from, to),
    ...fold('later', tr`More rewards: ${all.length - to}`, cards.slice(to)),
  ];
}
export function board(goBack: (() => void) | null | undefined = back, preview = trying) {
  back = goBack;
  trying = preview;
  leave();
  const pts = total(),
    now = next(),
    // The bar runs to the last reward, with a mark where each one opens.
    most = Math.max(...line().map(needs)),
    bar = h('div', { className: 'bar' }, h('div')),
    road = h(
      'div',
      { className: 'road' + (line().length > 10 ? ' many' : '') },
      bar,
      ...line().map((r) => {
        const m = h('i', { title: `${r.name}: ${needs(r)}` }, S.found[r.id] ? '✓' : art('Present'));
        m.className = S.found[r.id] ? 'got' : pts >= needs(r) ? 'ready' : '';
        m.style.left = (needs(r) / most) * 100 + '%';
        return m;
      }),
    ),
    fill = (p: number) =>
      ((bar.firstChild as HTMLElement).style.transform = `scaleX(${now ? Math.min(1, p / most) : 1})`);
  const fresh = gift !== D;
  if (fresh) {
    spread = {};
    was = pts;
    hello();
  }
  gift = D;
  const gain = pts - was,
    game = last;
  fill(was);
  was = pts;
  last = null;
  // The card of one reward
  const card = (r: Reward) => {
    const got = S.found[r.id],
      open = ready(r),
      closed = got && r.wrap && !S.seen?.[r.id];
    const inside = h(
      'div',
      {},
      got ? null : r.task ? stamps(r, (gain > 0 && game) as GameId) : showing(r, pts - gain, pts),
      got
        ? closed
          ? wrapping(r)
          : h('div', {}, contents(r), r.note ? h('p', { className: 'note', textContent: r.note }) : null)
        : open
          ? h(
              'p',
              { style: 'margin:10px 0 0' },
              btn(tr('Open ') + r.name, () => opens(r), { className: 'main' }),
            )
          : null,
    );
    inside.dataset.key = `in-${r.id}-${got ? (closed ? 'closed' : 'got') : open ? 'ready' : ''}`;
    const e = h(
      'div',
      {
        className:
          'key' + (got ? ' got' : r === now ? ' now' : '') + (open ? ' ready' : '') + (r.task ? ' errand' : ''),
      },
      h('b', { textContent: r.name }),
      h('small', {
        textContent: got ? tr(' Opened') : r.task ? ' ' + taskName(r, goal(r)) : tr` ${pts} of ${needs(r)} points`,
      }),
      inside,
    );
    e.dataset.key = 'reward-' + r.id;
    e.dataset.id = r.id;
    return e;
  };
  // Drawn again in place, for example after a reward has been unwrapped: only what is new unfolds.
  const moved = app.querySelector('.games') ? watch(app) : null;
  screen(
    app,
    'board',
    2,
    h(
      'div',
      { className: 'hud' },
      h(
        'div',
        { className: 'row' },
        btn(
          tr('How it works'),
          () => {
            S.read = false;
            before();
          },
          { className: 'quiet' },
        ),
        won().length
          ? btn(tr`Won: ${won().length}`, () => haul(contents, () => board()), {
              className: 'quiet loot',
              ariaLabel: tr('What you have won'),
            })
          : '',
        sizeBtn(),
        soundBtn(),
        back ? btn(tr('Back to the creator'), () => back!(), { className: 'quiet' }) : null,
      ),
      h('h1', { textContent: D.title }),
    ),
    D.who && left() ? h('p', { className: 'hello', textContent: tr`Hi ${D.who}!` }) : '',
    h('p', { className: 'intro', textContent: D.intro || '' }),
    road,
    ...folded(line().map(card), pts),
    ...D.rewards.filter((r) => r.task).map(card),
    left() ? '' : finale(),
    trying ? '' : passing(left()),
    notice(),
  );
  if (trying && !trying.short && left())
    app.append(
      h(
        'p',
        { className: 'tip' },
        tr('You’re trying it out. Points aren’t kept. '),
        btn(tr('Give me 100 points'), () => {
          const g = D.games.find((x) => !S.best[x]);
          if (g) {
            S.best[g] = 100;
            S.plays[g] = S.plays[g] || 1;
          }
          board();
        }),
      ),
    );
  let map: ReturnType<typeof trail> | undefined;
  // With the one present in sight, nothing else is left to do on the page that "Try it" leads to.
  if (!trying?.short || (now && pts < needs(now))) {
    const g = h('div', { className: 'games' + (fresh ? '' : ' calm') });
    let i = 0;
    const tile = (id: GameId) => {
      const [n, d] = face(id, D),
        best = S.best[id],
        pt = h('span', { className: 'pt' });
      const e = h(
        'button',
        {
          type: 'button',
          className: 'game',
          style: `--i:${i++}`,
          onclick: () => {
            fx('tick');
            last = id;
            play(id, () => board());
          },
        },
        gameIcon(id, D),
        h('b', { textContent: tr(n) }),
        pt,
        h('span', { className: 'd', textContent: tr(d) }),
      );
      e.style.setProperty('--b', (best || 0) / 100);
      e.style.setProperty('--p', (best || 0) / 100);
      e.dataset.game = id;
      const tick = () => {
        const w = resting(id);
        if (e.disabled && !w)
          move(e, [{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { duration: 380, easing: 'ease-out' });
        e.disabled = w > 0;
        pt.textContent = w > 0 ? clock(w) : ((best ?? '') as string);
        e.style.setProperty('--w', Math.max(0, Math.min(1, w / rest())));
      };
      tick();
      every(tick, 500);
      return e;
    };
    const mapped = (S.view || (D.map ? 'map' : '')) === 'map';
    if (mapped) {
      const all = grouped(D.games).flatMap((x) => x[2]);
      map = trail(
        all.map(tile),
        line().map((r) => ({
          name: r.name,
          need: needs(r),
          got: S.found[r.id],
          ready: pts >= needs(r),
          go: () => {
            const e = app.querySelector(`[data-id="${CSS.escape(r.id)}"]`),
              fold = e!.closest('details');
            if (fold) fold.open = true;
            e!.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
          },
        })),
        D.who,
        pts - gain,
        pts,
        spots(() => board()),
      );
      g.append(map);
    } else
      for (const [, name, ids] of grouped(D.games))
        g.append(
          h(
            'section',
            { className: 'band' },
            name
              ? h(
                  'h3',
                  {},
                  tr(name),
                  h('small', { textContent: `${ids.filter((id) => S.plays[id]).length}/${ids.length}` }),
                )
              : '',
            h('div', { className: 'gamegrid' }, ...ids.map(tile)),
          ),
        );
    if (!trying?.short)
      app.append(
        found(() => board()),
        wheel(() => board()),
      );
    app.append(
      h('h2', { textContent: left() ? tr('Pick a game') : tr('Play on, just for fun'), style: 'margin:26px 0 6px' }),
      h('p', {
        className: 'mut center',
        textContent: [
          tr(
            'Each game gives up to 100 points, and only your best score counts. Points carry over to the next reward.',
          ),
          (D.ask || 'en') !== getLang() &&
            (D.ask ? tr('The questions and answers are in Polish.') : tr('The questions and answers are in English.')),
        ]
          .filter(Boolean)
          .join(' '),
      }),
      h(
        'p',
        { className: 'center any' },
        D.games.length > 2
          ? h('button', { type: 'button', onclick: () => anyGame(g) }, art('Dice'), ' ' + tr('Pick one for me'))
          : '',
        btn(
          mapped ? tr('Show tiles') : tr('Show the map'),
          (e) => {
            S.view = mapped ? 'tiles' : 'map';
            save();
            const y = (e.target as Element).getBoundingClientRect().top;
            board();
            // The button stays under the finger.
            const b = app.querySelector<HTMLElement>('.any .view');
            scrollBy(0, b!.getBoundingClientRect().top - y);
            b!.focus({ preventScroll: true });
            move(app.querySelector('.games')!, [{ opacity: 0 }, { opacity: 1 }], 260);
          },
          { className: 'view' },
        ),
      ),
      g,
    );
  }
  if (gain > 0 && map && !D.rewards.some(ready)) {
    // On the map the points move the pin, so it has to be in sight. With enough for a reward, the page goes up to it below.
    setTimeout(
      () => {
        if (!map.isConnected) return;
        map.pin.scrollIntoView({ block: 'center' });
        const tile = app.querySelector(`[data-game="${game}"]`);
        if (tile) fly(tile, map.pin, gain);
        setTimeout(map.walk, calm ? 0 : 700);
      },
      calm ? 0 : 340,
    );
    setTimeout(() => fill(pts), 340);
  } else if (gain > 0) {
    setTimeout(() => map?.walk(), 1090);
    // Up to the bar, to see the points arrive.
    scrollTo(0, 0);
    const tile = app.querySelector(`[data-game="${game}"]`);
    // Once the page has slid in.
    if (tile) setTimeout(() => fly(tile, bar, gain), calm ? 0 : 340);
    setTimeout(() => fill(pts), calm ? 0 : 1090);
  } else {
    fill(pts);
    if (game) app.querySelector(`[data-game="${game}"]`)?.scrollIntoView({ block: 'center' });
  }
  if (trying?.short) return moved?.();
  app.append(
    btn(
      tr('Start over'),
      async () => {
        if (
          await sure(
            [
              tr('Erase your points and start over?'),
              won().length
                ? tr(
                    'The rewards you have won close again, and you have to win them once more. A box you chose and a coupon you used stay as they are.',
                  )
                : '',
            ]
              .filter(Boolean)
              .join(' '),
            tr('Start over'),
          )
        ) {
          reset();
          board();
        }
      },
      { className: 'reset' },
    ),
    h('p', { className: 'center' }, report()),
  );
  moved?.();
  // The points from the landscape have already flown to the bar, so they don't do it twice.
  toys(() => {
    const due = next(),
      enough = due && was < needs(due) && ready(due);
    was = total();
    board();
    if (enough) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  }).catch(() => {});
}

// Another tab earned something: show it here too. Never between pressing a game and letting go, or the click would be lost.
let pressed = false,
  late = false;
const catchUp = () => {
  late = false;
  if (!D || !app.querySelector('.games')) return;
  const before = JSON.stringify(S);
  sync();
  if (JSON.stringify(S) !== before) board();
};
addEventListener('storage', () => (pressed ? (late = true) : catchUp()));
addEventListener('pointerdown', () => (pressed = true), true);
for (const up of ['pointerup', 'pointercancel', 'dragend'])
  addEventListener(
    up,
    () => {
      pressed = false;
      setTimeout(() => late && !pressed && catchUp());
    },
    true,
  );
