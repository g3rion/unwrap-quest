import type { GameId, Level } from '../shared/types.ts';
import { art } from '../shared/art.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { screen, ghostOf } from '../shared/screen.ts';
import { gameIcon, star } from '../shared/icons.ts';
import { face } from '../shared/games.ts';
import { HOW } from '../shared/how.ts';
import { D, S, save, total, next, needs, rest, load, loaded, levelOf, by, ready } from './state.ts';
import { leave, every, later, setKeys, now, pause, cleanup } from './loop.ts';
import { report } from '../shared/report.ts';
import { enter, back } from '../shared/nav.ts';
import { fx, move, calm, count, confetti, soundBtn, deal, cheer, rise } from './fx.ts';
import { RUN } from './games/index.ts';
// The level changes how long the timers run, and in every game something of its own: see by() in state.ts.
const LEVEL = { easy: { time: 1.5 }, normal: { time: 1 }, hard: { time: 0.75 } };
const app = document.getElementById('app')!;
// A board with what the robots in test/arcade.js read from it and press on it
export type Probe = HTMLElement & Record<string, any>;
// What a game gets to work with
export type Ui = {
  body: HTMLElement;
  level: Level;
  by: <T>(easy: T, normal: T, hard?: T) => T;
  end: (score: number, text?: string, delay?: number) => void;
  over: () => boolean;
  say: (t: string, c?: string) => void;
  set: (v: number, word?: string, quiet?: boolean) => void;
  rounds: (n: number) => void;
  pip: (c: string) => void;
  add: (v: number, max: number) => void;
  turn: () => void;
  slide: () => void;
  timer: (sec: number, done: () => void) => void;
  about: (text?: string, after?: number) => void;
  slip: () => void;
  hint: (cost: number | string, text: Hint | (() => Hint), pay?: () => void) => HTMLElement;
  tried: () => string[];
  ask: (label: string, f: (g: string) => void, list?: string[]) => HTMLElement;
  stop?: () => void;
  raw?: number;
};
type Hint = string | { free: string };

// Stopping early keeps the points already collected. Games that count down from 100 pay only when finished.
export function play(id: GameId, board: () => void) {
  leave();
  const k = id;
  // Back in the middle of a game keeps what a collecting game has earned, like Give up does.
  enter(() => {
    if (!over && kind === 'Score ' && pts > (S.best[k] || 0)) S.best[k] = Math.min(100, pts);
    over = true;
    save();
    board();
    if (again) play(id, board);
  });
  let over = false,
    again = false,
    results: (() => void) | null = null,
    tried: string[] = [];
  const [n] = face(id, D),
    body = h('div'),
    msg = h('p', { className: 'msg' }),
    tip = h('p', { className: 'tip', hidden: true }),
    topic = h('p', { className: 'tip topic', hidden: true }),
    tm = h('div', { className: 'bar', hidden: true }, h('div'));
  msg.setAttribute('role', 'status');
  const num = h('b', { textContent: '0' }),
    lab = h('span', { textContent: tr('Score ') }),
    live = h('div', { className: 'live' }, lab, num),
    pips = h('div', { className: 'pips' });
  let pts = 0,
    at = 0,
    kind = 'Score ';
  // How to play. It comes up by itself before the first try, and later behind the question mark, with the clock stopped.
  const how = h('div', { className: 'how', hidden: true }),
    ask = btn('?', () => (how.hidden ? explain(false) : shut()), { className: 'snd', ariaLabel: tr('How to play') });
  let misses = NaN,
    begun = false,
    dealt = false;
  const shut = () => {
    ghostOf(how);
    how.hidden = true;
    card.classList.remove('asking');
    if (begun) {
      rise(body);
      return pause(false);
    }
    begun = true;
    S.guide = { ...S.guide, [id]: 1 };
    S.plays[k] = (S.plays[k] || 0) + 1;
    S.wait[id] = Date.now() + rest() * 1000;
    save();
    run();
  };
  // The dictionary and the flags may still be on their way
  const run = async () => {
    if (!loaded()) {
      body.replaceChildren(h('p', { className: 'mut', role: 'status', textContent: tr('Getting the game ready…') }));
      try {
        await load();
      } catch (e) {
        if (over) return;
        return body.replaceChildren(
          h('p', { className: 'msg bad', textContent: tr('This game didn’t load. Check your connection.') }),
          btn(tr('Try again'), run, { className: 'main' }),
        );
      }
      if (over) return;
      body.replaceChildren();
    }
    dealt = false;
    RUN[id](ui);
    if (!dealt) deal(body);
  };
  const explain = (first: boolean) => {
    if (over) return;
    if (!first) pause(true);
    const b = btn(first ? tr('Let’s go') : tr('Back to the game'), shut, { className: 'main' });
    how.replaceChildren(
      h('h3', { textContent: tr('How to play') }),
      h('ol', {}, ...HOW[id].map((t) => h('li', { textContent: tr(t) }))),
      b,
    );
    if (!first) ghostOf(body);
    how.hidden = false;
    card.classList.add('asking');
    if (!first) rise(how);
    b.focus({ preventScroll: true });
  };
  const card = h(
    'div',
    { className: 'card game-card' },
    h(
      'div',
      { className: 'top' },
      h('h2', {}, gameIcon(id, D), ' ' + tr(n)),
      h(
        'div',
        { className: 'row' },
        live,
        soundBtn(),
        ask,
        btn(tr('Give up'), () => (begun ? end : back)(kind === 'Score ' ? pts : 0, '')),
      ),
    ),
    how,
    pips,
    tm,
    body,
    topic,
    tip,
    msg,
  );
  // Whatever breaks inside a game ends only this round, and it costs nothing: earned points stay, no waiting, no try used.
  const trouble = (e: ErrorEvent | PromiseRejectionEvent) => {
    const x = (e as ErrorEvent).error || (e as PromiseRejectionEvent).reason;
    // Not a program error, or one of an extension of the browser
    if (!(x instanceof Error) || x instanceof DOMException || /-extension:\/\//.test(x.stack!)) return;
    // The round was finished already, so only the way to its result is broken.
    if (over) return results?.();
    over = true;
    if (kind === 'Score ' && pts > (S.best[k] || 0)) S.best[k] = Math.min(100, pts);
    S.wait[id] = 0;
    if (begun) S.plays[k] = Math.max(0, S.plays[k]! - 1);
    save();
    leave();
    const b = btn(
      tr('Try again'),
      () => {
        again = true;
        back();
      },
      { className: 'main' },
    );
    screen(
      app,
      'result',
      4,
      h(
        'div',
        { className: 'card result broken' },
        h('h2', {}, gameIcon(id, D), ' ' + tr(n)),
        h('p', { textContent: tr('This game has tripped over something. That’s our fault, not yours.') }),
        h('p', { className: 'mut', textContent: tr('Your points are safe, and this try doesn’t count.') }),
        h(
          'p',
          { className: 'row' },
          b,
          btn(tr('Back to the games'), () => back()),
        ),
        h('p', {}, report(`${id}: ${x.message}`)),
      ),
    );
    scrollTo(0, 0);
    b.focus({ preventScroll: true });
  };
  for (const kind of ['error', 'unhandledrejection'] as const) {
    addEventListener(kind, trouble);
    cleanup.push(() => removeEventListener(kind, trouble));
  }
  const end = (score: number, text?: string, delay = 0) => {
    if (over) return;
    over = true;
    setKeys(null);
    score = Math.max(0, Math.min(100, Math.round(score)));
    const old = S.best[k] || 0,
      was_ = total(),
      had = D.rewards.filter(ready);
    S.best[k] = Math.max(old, score);
    S.wait[id] = Date.now() + rest() * 1000;
    save();
    const show = (results = () => {
      results = null;
      leave();
      const pts = total(),
        need = next() ? needs(next()!) : 0;
      const b = btn(tr('Back to the games'), () => back(), { className: 'main' });
      let big;
      // One star for any points, two from half of them, three where the confetti starts.
      const won = [1, 50, 80].filter((x) => score >= x).length,
        stars = h(
          'div',
          { className: 'stars-won', role: 'img', ariaLabel: tr`${won} of 3 stars` },
          star(),
          star(),
          star(),
        );
      // On the way to the next reward: the bar starts where it was and grows by what this try has added.
      const bar = h('div', { className: 'bar' }, h('div')),
        fill = (p: number) => ((bar.firstChild as HTMLElement).style.transform = `scaleX(${Math.min(1, p / need)})`),
        goal =
          next() &&
          h(
            'div',
            { className: 'goal' },
            h(
              'div',
              { className: 'row' },
              h('b', { textContent: next()!.name }),
              pts > was_ ? h('span', { className: 'gain', textContent: '+' + (pts - was_) }) : '',
            ),
            bar,
          );
      fill(was_);
      screen(
        app,
        'result',
        4,
        h(
          'div',
          { className: 'card result' },
          h('h2', {}, gameIcon(id, D), ' ' + tr(n)),
          stars,
          (big = h('div', { className: 'score', textContent: 0 })),
          text ? h('p', { textContent: text }) : '',
          goal || '',
          h('p', {
            className: 'mut',
            textContent:
              (score < old ? tr`Your best is still ${old}. ` : '') +
              (!next()
                ? ''
                : pts >= need
                  ? tr('You have enough points to open a reward.')
                  : tr`${need - pts} points to go.`),
          }),
          ...D.rewards
            .filter((r) => r.task && ready(r) && !had.includes(r))
            .map((r) => h('p', { className: 'msg ok', textContent: tr`Task done! You can open: ${r.name}.` })),
          b,
        ),
      );
      count(big, 0, score, 900);
      [...stars.children].slice(0, won).forEach((s, i) =>
        later(
          () => {
            s.classList.add('on');
            if (i) fx('tick');
            move(s, [{ scale: 0.3, rotate: '-50deg' }, { scale: 1.35, offset: 0.6 }, { scale: 1 }], {
              duration: 420,
              easing: 'ease-out',
            });
          },
          calm ? 0 : 260 + i * 240,
        ),
      );
      later(() => fill(pts), calm ? 0 : 900);
      // Once the number has arrived, it swells and the confetti flies out of it.
      if (score >= 80 || (next() && was_ < need && pts >= need))
        later(
          () => {
            confetti(110, big);
            move(big, [{ scale: 1 }, { scale: 1.35, offset: 0.3 }, { scale: 1 }], {
              duration: 500,
              easing: 'ease-out',
            });
          },
          calm ? 0 : 820,
        );
      fx(score >= 50 ? 'win' : score ? 'ok' : 'bad');
      later(() => b.focus(), 400);
      scrollTo(0, 0);
    });
    if (!delay) return show();
    // Keep the finished board on screen until Continue is pressed.
    ui.stop && ui.stop();
    tip.hidden = topic.hidden = true;
    if (score >= 50) cheer(body);
    later(
      () => {
        body.inert = true;
        const b = btn(tr('Continue'), show, { className: 'main' });
        const p = h('p', { style: 'margin:14px 0 0' }, b);
        card.append(p);
        rise(p);
        card.querySelector<HTMLElement>('.top button:last-child')!.hidden = ask.hidden = true;
        b.scrollIntoView({ block: 'nearest' });
        later(() => b.focus(), 400);
      },
      calm ? 0 : delay,
    );
  };
  const pop = (t: string, c: string) => {
    const e = h('span', { className: 'pop ' + c, textContent: t });
    live.append(e);
    setTimeout(() => e.remove(), 900);
  };
  const ui: Ui = {
    body,
    level: levelOf(id),
    by: (...a) => by(id, ...a),
    end,
    over: () => over,
    say: (t, c = '') => {
      msg.textContent = t;
      msg.className = 'msg ' + c;
      if (t) rise(msg, 180);
      if (!t || !c || (over && c !== 'ok')) return;
      fx(c);
      if (c === 'bad')
        move(
          body,
          [0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
          260,
        );
    },
    // Live score. set() is for games that count down from 100, add() for games that collect points round by round.
    // `quiet` is for a score that moves all the time.
    set(v, word = 'Worth ', quiet) {
      kind = word;
      lab.textContent = tr(word);
      v = Math.max(0, Math.round(v));
      const d = v - pts;
      if (!d) return;
      count(num, pts, v, 400);
      if (!quiet && (pts || word === 'Score ')) pop((d > 0 ? '+' : '') + d, d > 0 ? 'up' : 'down');
      pts = v;
    },
    rounds(n) {
      pips.replaceChildren(...Array.from({ length: n }, () => h('i')));
      at = 0;
      pips.children[0].className = 'now';
    },
    pip(c) {
      if (pips.children[at]) pips.children[at].className = c;
      if (pips.children[++at]) pips.children[at].className = 'now';
    },
    add(v, max) {
      ui.raw = (ui.raw || 0) + v;
      ui.set(ui.raw, 'Score ');
      ui.pip(v >= max * 0.95 ? 'full' : v > 0 ? 'part' : 'none');
    },
    // Call turn() before a question goes away and slide() once the next one is there.
    turn: () => ghostOf(body),
    slide() {
      dealt = true;
      deal(body);
      move(
        body,
        [
          { opacity: 0, transform: 'translateX(26px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 240, easing: 'ease-out' },
      );
    },
    timer(sec, done) {
      // Children get more time than that.
      sec *= (LEVEL[levelOf(id)] || LEVEL.normal).time * (D.kids ? 1.5 : 1);
      ui.stop && ui.stop();
      tm.hidden = false;
      const t0 = now(),
        f = tm.firstChild as HTMLElement;
      tm.classList.remove('low');
      f.style.transform = '';
      const stop = every(() => {
        const l = 1 - (now() - t0) / sec / 1000;
        f.style.transform = `scaleX(${Math.max(0, l)})`;
        tm.classList.toggle('low', l < 0.25);
        if (l <= 0) {
          stop();
          if (!over) done();
        }
      }, 100);
      ui.stop = stop;
    },
    // Help that comes by itself: what the question is about, once they have missed it `after` times.
    about(text, after = 2) {
      if (!topic.hidden) ghostOf(topic);
      topic.hidden = true;
      topic.replaceChildren(gameIcon('clues', D), ' ' + text);
      misses = D.hints === 'off' || !text ? NaN : after;
    },
    slip() {
      if (--misses || over) return;
      topic.hidden = false;
      rise(topic);
    },
    // One hint per puzzle, worked out from the board as it is now. `pay` takes the cost off the score. A text of {free} costs nothing and can be asked again.
    hint(cost, text, pay) {
      if (!tip.hidden) ghostOf(tip);
      tip.hidden = true;
      if (D.hints === 'off') return h('span');
      const all = D.hints === 'free',
        // From the wheel of fortune
        lucky = () => !all && (S.hints || 0) > (S.hinted || 0),
        name = () => (all ? tr('Hint') : lucky() ? tr('Hint (free this time)') : tr`Hint (costs ${cost})`);
      const b = btn(name(), () => {
        if (over) return;
        const t = typeof text === 'function' ? text() : text;
        fx('hint');
        tip.hidden = false;
        rise(tip);
        if ((t as { free: string }).free)
          tip.replaceChildren(art('Light bulb'), ' ' + tr`${(t as { free: string }).free} No charge.`);
        else {
          b.disabled = true;
          if (lucky()) {
            S.hinted = (S.hinted || 0) + 1;
            save();
          } else if (!all && pay) pay();
          tip.replaceChildren(art('Light bulb'), ' ' + t);
        }
        const i = body.querySelector('input');
        i ? i.focus() : b.blur();
      });
      return b;
    },
    tried: () => {
      const i = body.querySelector('input');
      return [...tried, i ? i.value : ''].filter(Boolean);
    },
    ask(label, f0, list) {
      tried = [];
      const f = (g: string) => {
        tried.push(g);
        f0(g);
      };
      const inp = h('input', { autocomplete: 'off', spellcheck: false, placeholder: label, maxLength: 80 });
      inp.setAttribute('aria-label', label);
      inp.setAttribute('autocapitalize', 'none');
      if (list) {
        const d = h('datalist', { id: 'dl' }, ...list.map((value) => h('option', { value })));
        inp.setAttribute('list', 'dl');
        inp.after(d);
        body.append(d);
      }
      const go = () => {
        if (over || !inp.value.trim()) return;
        const v = inp.value.slice(0, 80);
        inp.value = '';
        inp.focus();
        f(v);
      };
      inp.onkeydown = (e) => {
        if (e.key === 'Enter') go();
      };
      later(() => inp.focus(), 30);
      return h(
        'div',
        { className: 'row' },
        h('div', { style: 'flex:1 1 130px' }, inp),
        btn(tr('Enter'), go, { className: 'main' }),
      );
    },
  };
  screen(app, 'game', 3, card);
  scrollTo(0, 0);
  if (D.guide !== 'ask' && !S.guide?.[id]) explain(true);
  else shut();
}
