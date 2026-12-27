import { tr, getLang } from '../shared/i18n.js';
import { h, btn, rnd, shuffle } from '../shared/dom.js';
import { screen } from '../shared/screen.js';
import { watch } from '../shared/unfold.js';
import { sure } from '../shared/dialog.js';
import { un } from '../shared/bytes.js';
import { norm } from '../shared/text.js';
import { face, clock, grouped } from '../shared/games.js';
import { gameIcon } from '../shared/icons.js';
import { safeUrl } from '../shared/gift.js';
import { D, S, save, sync, reset, total, next, needs, opened, rest, resting } from './state.js';
import { leave, every, later } from './loop.js';
import { fx, move, calm, confetti, soundBtn } from './fx.js';
import { manual, PLAYER } from '../shared/manual.js';
import { steam } from '../shared/steam.js';
import { voice } from '../shared/voice.js';
import { coupon } from './coupon.js';
import { notice, hello, thanks } from './answer.js';
import { report } from '../shared/report.js';
import { opening } from './opening.js';
import { play } from './play.js';
const app = document.getElementById('app');

// An arrow that drops into a tray, and a tick once it was pressed
const saveIcon = () => {
  const e = h('i', { ariaHidden: 'true' });
  e.innerHTML =
    '<svg viewBox="0 0 24 24"><path class="arrow" d="M12 3v11m-5-5 5 5 5-5"/><path class="tray" d="M4 15v5h16v-5"/><path class="check" d="m7 11 4 4 7-9"/></svg>';
  return e;
};
// A reward is { id, name, need, type, ... }: text (a key, code or message), link (url) or file (file, mime, data).
function contents(r) {
  if (r.type === 'voice') return voice(r.voice, r.secs);
  if (r.type === 'coupon') return coupon(r);
  if (r.type === 'link') {
    const url = safeUrl(r.url);
    return url
      ? h('p', {}, h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', textContent: url }))
      : h('div', { className: 'big', textContent: r.url });
  }
  if (r.type === 'file') {
    const url = URL.createObjectURL(new Blob([un(r.data)], { type: r.mime }));
    const picture = /^image\/(png|jpeg|gif|webp)$/.test(r.mime);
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
              const a = e.currentTarget;
              a.classList.remove('done');
              void a.offsetWidth;
              a.classList.add('done');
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
      await navigator.clipboard.writeText(r.text);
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

// Scratch it off, or knock on the box. Either way there is a plain button too, for keyboards and shaky hands.
function wrapped(r) {
  const done = () => {
    S.seen = { ...S.seen, [r.id]: true };
    save();
    fx('win');
    board();
    confetti(90, app.querySelector(`[data-id="${CSS.escape(r.id)}"]`));
  };
  if (r.wrap === 'box') {
    let knocks = 0;
    const b = h('button', {
      type: 'button',
      className: 'box',
      textContent: '🎁',
      ariaLabel: tr('Unwrap ') + r.name,
      onclick: () => {
        fx('tick');
        if (++knocks >= 4) return done();
        b.style.fontSize = 74 + knocks * 14 + 'px';
        move(
          b,
          [0, -9, 8, -6, 4, 0].map((d) => ({ transform: `rotate(${d}deg)` })),
          300,
        );
      },
    });
    return h(
      'div',
      { className: 'center' },
      b,
      h('p', { className: 'mut small', textContent: tr('Knock on it a few times.') }),
    );
  }
  const under = h('div', { inert: true }, contents(r)),
    c = h('canvas', { ariaHidden: 'true' }),
    x = c.getContext('2d', { willReadFrequently: true });
  let begun = false,
    last = null;
  const cover = new ResizeObserver(() => {
    if (begun || !under.offsetWidth) return;
    c.width = under.offsetWidth;
    c.height = under.offsetHeight;
    x.fillStyle = '#9aa3b2';
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = '#c3cad6';
    x.font = '600 18px sans-serif';
    for (let y = 22; y < c.height + 20; y += 34)
      for (let k = (y % 68) - 60; k < c.width; k += 130) x.fillText(tr('scratch me'), k, y);
  });
  cover.observe(under);
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    begun = true;
    last = null;
    c.onpointermove(e);
  };
  c.onpointermove = (e) => {
    if (!e.buttons) return;
    const at = [e.offsetX, e.offsetY];
    x.globalCompositeOperation = 'destination-out';
    x.lineWidth = 38;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(...(last || at));
    x.lineTo(at[0] + 0.1, at[1]);
    x.stroke();
    last = at;
  };
  c.onpointerup = () => {
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let clear = 0,
      n = 0;
    for (let i = 3; i < d.length; i += 40) {
      n++;
      if (!d[i]) clear++;
    }
    if (clear > n * 0.5) {
      cover.disconnect();
      done();
    }
  };
  return h(
    'div',
    {},
    h('div', { className: 'scratch' }, under, c),
    h(
      'p',
      {},
      btn(
        tr('Just show me'),
        () => {
          cover.disconnect();
          done();
        },
        { className: 'quiet' },
      ),
    ),
  );
}

function unlock(rewards) {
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

// Everything is open: the giver's last words, and how the whole thing went.
function finale() {
  const played = D.games.filter((id) => S.plays[id]),
    tries = Object.values(S.plays).reduce((a, b) => a + b, 0),
    full = D.games.filter((id) => S.best[id] >= 100).length,
    top = [...played].sort((a, b) => S.plays[b] - S.plays[a])[0],
    fact = (n, t) => h('div', {}, h('span', { textContent: t }), h('b', { textContent: n }));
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
    top
      ? h('p', {
          className: 'mut',
          textContent: tr`Played most often: ${tr(face(top, D)[0])}.`,
        })
      : null,
    thanks(),
  );
}

// The points on their way from the game to the bar.
function fly(from, bar, n) {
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
let box = null,
  tap = { t: 0 };
addEventListener('pointerup', (e) => {
  const blank =
    [document.documentElement, document.body, app].includes(e.target) || e.target.matches?.('.games, .band, .gamegrid');
  if (box || !blank || !D?.word || !next() || !app.querySelector('.games')) return;
  const twice = e.timeStamp - tap.t < 450 && Math.hypot(e.pageX - tap.x, e.pageY - tap.y) < 30;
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
    const hit = norm(box.value) === norm(D.word);
    shut();
    if (hit) unlock(D.rewards);
  };
  document.body.append(box);
  // After the tap has finished, or the page takes the focus back.
  setTimeout(() => box?.focus(), 0);
});

// The player's manual comes once before the games, and a button on the page with the games brings it back.
export function before() {
  if (S.read) return board();
  leave();
  screen(
    app,
    'manual',
    1,
    manual(D.who ? tr`Hi ${D.who}!` : tr('How it works'), PLAYER, tr('To the games'), () => {
      S.read = true;
      save();
      board();
      scrollTo(0, 0);
    }),
  );
  scrollTo(0, 0);
}
// A light runs over the tiles, slows down and stops on a game. New games come before the ones they have played.
let rolling = 0;
function anyGame(g) {
  if (rolling && g.contains(rolling)) return;
  const open = [...g.querySelectorAll('.game:not(:disabled)')],
    fresh = open.filter((e) => !S.plays[e.dataset.game]),
    all = fresh.length ? fresh : open.length > 1 ? open.filter((e) => e.dataset.game !== S.any) : open;
  if (!all.length) return;
  const it = all[rnd(all.length)];
  S.any = it.dataset.game;
  if (calm) return it.click();
  rolling = it;
  const way = [...shuffle(open.filter((e) => e !== it)).slice(0, 9), it];
  it.scrollIntoView({ block: 'center', behavior: 'smooth' });
  let on,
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
      if (g.isConnected && !on.disabled) on.click();
    }, 620);
  };
  hop();
}
let back, trying, gift, was, last;
export function board(goBack = back, preview = trying) {
  back = goBack;
  trying = preview;
  leave();
  const pts = total(),
    now = next(),
    // The bar runs to the last reward, with a mark where each one opens.
    most = Math.max(...D.rewards.map(needs)),
    bar = h('div', { className: 'bar' }, h('div')),
    road = h(
      'div',
      { className: 'road' },
      bar,
      ...D.rewards.map((r) => {
        const m = h('i', {
          textContent: S.found[r.id] ? '✓' : '🎁',
          title: `${r.name}: ${needs(r)}`,
        });
        m.className = S.found[r.id] ? 'got' : pts >= needs(r) ? 'ready' : '';
        m.style.left = (needs(r) / most) * 100 + '%';
        return m;
      }),
    ),
    fill = (p) => (bar.firstChild.style.transform = `scaleX(${now ? Math.min(1, p / most) : 1})`);
  const fresh = gift !== D;
  if (fresh) {
    was = pts;
    hello();
  }
  gift = D;
  const gain = pts - was,
    game = last;
  fill(was);
  was = pts;
  last = null;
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
        soundBtn(),
        back ? btn(tr('Back to the creator'), () => back(), { className: 'quiet' }) : null,
      ),
      h('h1', { textContent: D.title }),
    ),
    D.who && now ? h('p', { className: 'hello', textContent: tr`Hi ${D.who}!` }) : '',
    h('p', { className: 'intro', textContent: D.intro || '' }),
    road,
    ...D.rewards.map((r) => {
      const got = S.found[r.id],
        ready = !got && pts >= needs(r),
        closed = got && r.wrap && !S.seen?.[r.id];
      const inside = h(
        'div',
        {},
        got
          ? closed
            ? wrapped(r)
            : h('div', {}, contents(r), r.note ? h('p', { className: 'note', textContent: r.note }) : null)
          : ready
            ? h(
                'p',
                { style: 'margin:10px 0 0' },
                btn(tr('Open ') + r.name, () => unlock([r]), { className: 'main' }),
              )
            : null,
      );
      inside.dataset.key = `in-${r.id}-${got ? (closed ? 'closed' : 'got') : ready ? 'ready' : ''}`;
      const e = h(
        'div',
        { className: 'key' + (got ? ' got' : r === now ? ' now' : '') + (ready ? ' ready' : '') },
        h('b', { textContent: r.name }),
        h('small', { textContent: got ? tr(' Opened') : tr` ${pts} of ${needs(r)} points` }),
        inside,
      );
      e.dataset.key = 'reward-' + r.id;
      return e;
    }),
    now ? '' : finale(),
    notice(),
  );
  if (trying && now)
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
  {
    const g = h('div', { className: 'games' + (fresh ? '' : ' calm') });
    let i = 0;
    const tile = (id) => {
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
      e.dataset.game = id;
      const tick = () => {
        const w = resting(id);
        if (e.disabled && !w)
          move(e, [{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], { duration: 380, easing: 'ease-out' });
        e.disabled = w > 0;
        pt.textContent = w > 0 ? clock(w) : (best ?? '');
        e.style.setProperty('--w', Math.max(0, Math.min(1, w / rest())));
      };
      tick();
      every(tick, 500);
      return e;
    };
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
    app.append(
      h('h2', { textContent: now ? tr('Pick a game') : tr('Play on, just for fun'), style: 'margin:26px 0 6px' }),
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
      D.games.length > 2
        ? h(
            'p',
            { className: 'center any' },
            btn(tr('🎲 Pick one for me'), () => anyGame(g)),
          )
        : '',
      g,
    );
  }
  app.querySelectorAll('.key').forEach((e, i) => (e.dataset.id = D.rewards[i].id));
  if (gain > 0) {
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
  app.append(
    btn(
      tr('Start over'),
      async () => {
        if (await sure(tr('Erase your points and start over?'), tr('Start over'))) {
          reset();
          board();
        }
      },
      { className: 'reset' },
    ),
    h('p', { className: 'center' }, report()),
  );
  moved?.();
}

// Another tab earned something: show it here too.
addEventListener('storage', () => {
  if (!D || !app.querySelector('.games')) return;
  sync();
  board();
});
