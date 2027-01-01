// Robots that play every game, for test/games.mjs. Each one gets called again and again and makes its next move.
import '../src/style.css';
import * as state from '../src/player/state.ts';
import { play } from '../src/player/play.ts';
import { GAMES } from '../src/shared/games.ts';
import { ready } from '../src/shared/content.ts';
import { tr, setLang } from '../src/shared/i18n.ts';
import { norm } from '../src/shared/text.ts';
import { solve } from '../src/player/sudoku-grid.ts';
import { solve as pouring } from '../src/player/pour-rules.ts';
import { board } from '../src/player/chess-rules.ts';
import { golfer } from './golfer.js';
import { shift } from '../src/player/push.ts';
import { solve as dark } from '../src/player/lights-rules.ts';
import { finish } from '../src/player/stroke-shapes.ts';
import { fly, put, beside } from '../src/player/bubbles-rules.ts';
import { best } from '../src/player/four-rules.ts';
import { next } from '../src/player/hanoi-rules.ts';
import { SHAPES, down, fits, lay } from '../src/player/blocks-rules.ts';
import chess from '../data/chess.txt';
import { outline } from '../src/player/map.ts';
import { sceneThemes } from '../src/shared/scene.ts';
import { THEMES } from '../src/shared/theme.ts';
import { sceneNames } from '../src/player/opening.ts';
import { BEHIND } from '../src/player/wait.ts';
import { runs } from '../src/player/picross-puzzle.ts';
// Only the screen on show: the one before it may still be sliding out.
const app = document.getElementById('app'),
  $ = (s) => app.querySelector(s),
  $$ = (s) => [...app.querySelectorAll(s)],
  button = (t) => $$('.card button').find((b) => b.textContent === tr(t) && !b.disabled),
  type = (t, el = $('.card input')) => {
    el.value = t;
    el.dispatchEvent(new Event('input'));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  },
  // What the game on the screen has drawn, and one of three things for its level
  drawn = (id) => state.drawn[id],
  by = state.by;
const MORSE =
  '.- -... -.-. -.. . ..-. --. .... .. .--- -.- .-.. -- -. --- .--. --.- .-. ... - ..- ...- .-- -..- -.-- --..'.split(
    ' ',
  );
const CHESS = chess.trim().split('\n');
// The shortest way out of the car park, as [car, steps]
function way(cars) {
  const start = cars.map((c) => (c.dir ? c.y : c.x)),
    seen = new Map([[start.join(''), null]]),
    q = [start];
  while (q.length) {
    const s = q.shift();
    if (s[0] === 6 - cars[0].len) {
      const out = [];
      for (let k = s.join(''); seen.get(k); k = seen.get(k)[0]) out.unshift(seen.get(k)[1]);
      return out;
    }
    const g = Array(36).fill(-1);
    cars.forEach((c, i) => {
      for (let k = 0; k < c.len; k++) g[c.dir ? (s[i] + k) * 6 + c.x : c.y * 6 + s[i] + k] = i;
    });
    cars.forEach((c, i) => {
      const at = (p) => g[c.dir ? p * 6 + c.x : c.y * 6 + p];
      for (const d of [-1, 1])
        for (let p = s[i] + d; p >= 0 && p + c.len <= 6 && at(d < 0 ? p : p + c.len - 1) === -1; p += d) {
          const t = Object.assign([...s], { [i]: p });
          if (seen.has(t.join(''))) continue;
          seen.set(t.join(''), [s.join(''), [i, p - s[i]]]);
          q.push(t);
        }
    });
  }
}
// Where a falling shape does the least harm: few holes, a low and even pile, full rows
function spot(g, piece) {
  let top = null;
  SHAPES[piece.kind].forEach((_, turn) => {
    for (let x = 0; x < 9; x++) {
      const p = { ...piece, turn, x };
      if (!fits(g, p)) continue;
      const r = lay(g, down(g, p)),
        tall = r.g[0].map((_, c) => {
          const y = r.g.findIndex((row) => row[c] !== null);
          return y < 0 ? 0 : r.g.length - y;
        }),
        holes = tall.reduce((a, t, c) => a + r.g.slice(r.g.length - t).filter((row) => row[c] === null).length, 0),
        rough = tall.slice(1).reduce((a, t, c) => a + Math.abs(t - tall[c]), 0),
        v = r.full.length * 0.76 - holes * 0.72 - rough * 0.18 - tall.reduce((a, b) => a + b, 0) * 0.51;
      if (!top || v > top.v) top = { v, turn, x };
    }
  });
  return top;
}
const turn = (v) => ((v << 1) | (v >> 3)) & 15;

const ROBOTS = {
  wordle: () => () => {
    for (const c of [...drawn('wordle')[0].w, 'Enter']) dispatchEvent(new KeyboardEvent('keydown', { key: c }));
  },
  dive: () => () => {
    const q = $('.dive h3')?.textContent,
      p = drawn('dive').find((x) => x.q === q);
    if (p && $('.card input')) type(p.t[4][0][0]);
  },
  tunes: () => () => type(drawn('tunes')[0].n[0]),
  pixel: () => () => type(drawn('pixel')[0].n[0]),
  groups: () => () => {
    const tiles = $$('.tiles button').map((b) => b.textContent),
      g = drawn('groups').find((x) => x.t.every((t) => tiles.includes(t)) && !tried.has(x));
    if (!g) return;
    tried.add(g);
    g.t.forEach((t) =>
      $$('.tiles button')
        .find((b) => b.textContent === t && !b.classList.contains('sel'))
        .click(),
    );
    button('Submit').click();
  },
  flags: () => () => {
    if (!$('.body-off') && $('.flag img') && !$('.card > div[inert]'))
      type(state.P.flags.find((f) => f.src === $('.flag img').getAttribute('src')).n[0]);
  },
  shell: () => () => type(state.P.shell.find((t) => '# ' + t.q === $('.term div').textContent).a[0]),
  cipher: () => () => {
    const x = $('.card .big').textContent,
      abc = (w, f) => [...w].map((c) => String.fromCharCode(97 + f(c.charCodeAt(0) - 97))).join('');
    const w = drawn('cipher')
      .map((x) => norm(x.w))
      .find((w) => {
        const rail = [...w].filter((_, i) => i % 2 === 0).join('') + [...w].filter((_, i) => i % 2).join('');
        const num = (b) =>
          x
            .split(' ')
            .map((n) => String.fromCharCode(parseInt(n, b)))
            .join('') === w;
        return (
          x === rail ||
          x === btoa(w) ||
          x === [...w].reverse().join('') ||
          x === [...w].map((c) => c.charCodeAt(0) - 96).join(' ') ||
          x === w.replace(/(.)(.)/g, '$2$1') ||
          (x.length === 2 * w.length && [...x].filter((_, i) => i % 2 === 0).join('') === w) ||
          x === abc(w, (c) => 25 - c) ||
          num(2) ||
          num(10) ||
          num(16) ||
          x === [...w].map((c) => MORSE[c.charCodeAt(0) - 97]).join(' ') ||
          Array.from({ length: 25 }, (_, n) => abc(w, (c) => (c + n + 1) % 26)).includes(x)
        );
      });
    type(w);
  },
  ranks: () => () => {
    const [a, b] = $$('.vs b').map((e) => e.textContent),
      s = state.P.ranks.find((r) => r.q === $('.card h3').textContent),
      v = (n) => s.e.find((e) => e.n === n).v;
    button(v(b) > v(a) ? s.hi : s.lo)?.click();
  },
  order: () => () => {
    const names = $$('.sort span').map((e) => e.textContent.replace(' ✓', '')),
      s = state.P.ranks.find((r) => names.every((n) => r.e.some((e) => e.n === n))),
      rows = $$('.sort div').map((d) => s.e.find((e) => e.n === d.firstChild.textContent.replace(' ✓', '')).v),
      i = rows.findIndex((v, i) => i && v < rows[i - 1]);
    i < 0 ? button('Check').click() : $$('.sort div')[i].querySelector('button').click();
  },
  emoji: () => () => type(drawn('emoji').find((e) => e.q === $('.emo').textContent).n[0]),
  scramble: () => () => {
    const s = (w) => [...w].sort().join('');
    type(drawn('scramble').find((x) => s(x.w) === s($('.card .big').textContent.toLowerCase().replaceAll(' ', ''))).w);
  },
  // Two mysteries can share their first clues. Then the robot asks for another one, which costs points.
  clues: () => () => {
    const all = drawn('clues'),
      free = by('clues', 2, 1, 1),
      shown = $$('.sort span').map((s) => s.textContent),
      fit = all.filter((c) => shown.every((s, i) => c.c[i] === s));
    if (fit.length > 1) return button('Next clue').click();
    if (shown.length > free)
      expected -= Math.round((by('clues', 50, 65, 90) * (shown.length - free)) / (fit[0].c.length - free)) / all.length;
    type(fit[0].n[0]);
  },
  quick: () => () => {
    const o = $$('.opts button'),
      q = drawn('quick').find((q) => q.q === $('.card h3').textContent && o.every((b) => q.a.includes(b.textContent)));
    o.find((b) => b.textContent === q.a[0] && !b.disabled)?.click();
  },
  odd: () => () => {
    const o = $$('.opts button'),
      t = o.map((b) => b.textContent);
    // The puzzle can have two readings, so take the group this round really drew.
    const g = drawn('odd');
    const at = t.findIndex((_, i) => g.some((x) => t.every((y, j) => (j === i) !== x.t.includes(y))));
    o[at]?.click();
  },
  code: () => {
    // Asks the first code that fits every answer so far.
    const n = by('code', 4, 4, 5),
      colours = [...Array(by('code', 5, 6, 8)).keys()],
      rows = (k) =>
        k ? rows(k - 1).flatMap((c) => colours.filter((x) => !c.includes(x)).map((x) => [...c, x])) : [[]],
      all = rows(n);
    return () => {
      const L = [...'RGBYWPOT'].map((c) => tr(c)),
        past = $$('.bau')
          .slice(0, -1)
          .map((r) => [
            [...r.querySelectorAll('.ball')].map((b) => L.indexOf(b.textContent)),
            r.lastChild.textContent.match(/\d/g).map(Number),
          ]);
      if (past.at(-1)?.[1][0] === n) return;
      const c = all.find((c) =>
        past.every(([g, [a, b]]) => {
          const hit = g.filter((x, i) => x === c[i]).length;
          return hit === a && g.filter((x) => c.includes(x)).length - hit === b;
        }),
      );
      c.forEach((i) =>
        $$('button.ball')
          .find((b) => b.textContent === L[i])
          .click(),
      );
      button('Check').click();
      expected = by(
        'code',
        [100, 100, 100, 100, 100, 95, 85, 70],
        [100, 100, 100, 100, 95, 85, 70, 55],
        [100, 100, 100, 100, 100, 95, 85, 72, 58, 44],
      )[past.length];
    };
  },
  memory: () => {
    let todo = [];
    return () => {
      const b = $$('.mem button');
      if (!todo.length) todo = b.filter((x) => +x.textContent).sort((x, y) => x.textContent - y.textContent);
      todo.shift()?.click();
    };
  },
  crit: () => () => {
    const [, z2, m] = $('.crit').children,
      p = (e, k) => parseFloat(e.style[k]);
    if (p(m, 'left') > p(z2, 'left') && p(m, 'left') < p(z2, 'left') + p(z2, 'width'))
      (button('Fire') || button('Stop!')).dispatchEvent(new PointerEvent('pointerdown', { button: 0 }));
  },
  cable: () => {
    // Solves the network first, then clicks.
    const W = by('cable', 5, 6, 7),
      bit = { V0: 1, H40: 2, V40: 4, H0: 8 },
      tile = $$('.cable button').map((b) =>
        [
          ...b
            .querySelector('path')
            .getAttribute('d')
            .matchAll(/M20 20([VH]\d+)/g),
        ].reduce((a, m) => a | bit[m[1]], 0),
      ),
      set = [];
    // The network is a tree, so any turn that closes a loop is wrong. `net` says which part each tile belongs to.
    const go = (i, net) => {
      if (i === tile.length) return true;
      const x = i % W,
        done = new Set();
      for (let k = 0, v = tile[i]; k < 4; k++, v = turn(v)) {
        if (done.has(v)) continue;
        done.add(v);
        if (x ? !!(v & 8) !== !!(set[i - 1] & 2) : v & 8) continue;
        if (i >= W ? !!(v & 1) !== !!(set[i - W] & 4) : v & 1) continue;
        if ((x === W - 1 && v & 2) || (i >= tile.length - W && v & 4)) continue;
        if (v & 8 && v & 1 && net[i - 1] === net[i - W]) continue;
        const own = v & 8 ? net[i - 1] : v & 1 ? net[i - W] : i,
          join = v & 8 && v & 1 ? net[i - W] : own;
        set[i] = v;
        if (go(i + 1, [...net.map((n) => (n === join ? own : n)), own])) return true;
      }
      return false;
    };
    go(0, []);
    let i = 0;
    return () => {
      while (i < tile.length && tile[i] === set[i]) i++;
      if (i < tile.length) {
        tile[i] = turn(tile[i]);
        $$('.cable button')[i].click();
      }
    };
  },
  simon: () => {
    let seen = [],
      was = -1;
    return () => {
      if ($('.card .mut').textContent === tr('Your turn.')) {
        const i = seen.shift();
        if (i !== undefined) $$('.pad')[i].dispatchEvent(new PointerEvent('pointerdown', { button: 0 }));
        was = i;
        return;
      }
      const lit = $$('.pad').findIndex((p) => p.classList.contains('lit'));
      if (lit >= 0 && lit !== was) seen.push(lit);
      was = lit;
    };
  },
  pairs: () => {
    const know = {};
    let turns = 0,
      first = null;
    return () => {
      const c = $$('.pairs button'),
        shut = c.map((_, i) => i).filter((i) => !c[i].classList.contains('up') && !c[i].classList.contains('hit'));
      if (c.filter((x) => x.classList.contains('up') && !x.classList.contains('hit')).length === 2) return;
      const mate = (i) => shut.find((j) => j !== i && know[j] && know[j] === know[i]),
        i =
          first !== null
            ? (mate(first) ?? shut.find((j) => !know[j]))
            : (shut.find((j) => know[j] && mate(j) !== undefined) ?? shut.find((j) => !know[j]));
      if (i === undefined) return;
      c[i].click();
      know[i] = c[i].dataset.pic;
      if (first === null) first = i;
      else {
        first = null;
        turns++;
        expected = Math.max(20, 100 - Math.max(0, turns - by('pairs', 10, 13, 16)) * by('pairs', 4, 5, 6));
      }
    };
  },
  mines: () => () => {
    const c = $$('.mines button'),
      open = (i) => c[i].classList.contains('open'),
      near = (i) =>
        [-9, -8, -7, -1, 1, 7, 8, 9]
          .map((d) => i + d)
          .filter((k) => k >= 0 && k < 64 && Math.abs((k % 8) - (i % 8)) < 2),
      shut = c.map((_, i) => i).filter((i) => !open(i));
    if (shut.length === 64) return c[27].click();
    const sets = c
        .map((_, i) => i)
        .filter(open)
        .map((i) => [near(i).filter((k) => !open(k)), +c[i].textContent || 0])
        .filter(([s]) => s.length),
      mine = new Set(),
      safe = new Set();
    for (let k = 0; k < 8; k++)
      for (const [s, n] of sets) {
        const m = s.filter((i) => mine.has(i)).length,
          rest = s.filter((i) => !mine.has(i) && !safe.has(i));
        if (m === n) rest.forEach((i) => safe.add(i));
        else if (rest.length === n - m) rest.forEach((i) => mine.add(i));
      }
    const go = [...safe][0] ?? shut.find((i) => !mine.has(i));
    if (go === undefined) return;
    c[go].click();
    const n = $$('.mines .open').length;
    const all = 64 - by('mines', 6, 9, 12);
    expected = n === all ? 100 : Math.round((n / all) * 50);
  },
  search: () => () => {
    const L = $$('.search button').map((b) => b.textContent),
      word = $$('.names span').find((s) => !s.className)?.textContent;
    for (let i = 0; word && i < 100; i++)
      for (const [x, y] of [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
        [-1, 0],
        [0, -1],
      ]) {
        const at = [...word].map((_, n) => [(i % 10) + x * n, ((i / 10) | 0) + y * n]);
        if (!at.every(([a, b], n) => a >= 0 && b >= 0 && a < 10 && b < 10 && L[b * 10 + a] === word[n])) continue;
        const end = at.at(-1)[1] * 10 + at.at(-1)[0];
        // A click with detail 0 is what the keyboard sends.
        for (const k of [i, end]) $$('.search button')[k].dispatchEvent(new MouseEvent('click', { detail: 0 }));
        return;
      }
  },
  typing: () => () => type($('.typing').getAttribute('aria-label'), $('.card textarea')),
  sums: () => () => {
    const [x, op, y] = $('.card .big').textContent.split(' ');
    type(String({ '+': +x + +y, '−': x - y, '×': x * y, '÷': x / y }[op]));
  },
  picross: () => {
    const clue = $$('.picross span').map((s) => s.textContent.trim().split(/\s+/).map(Number)),
      N = clue.length / 2,
      lines = Array.from({ length: 1 << N }, (_, m) => Array.from({ length: N }, (_, i) => (m >> i) & 1)),
      solve = (y, g) => {
        if (y === N) return clue.slice(0, N).every((c, x) => runs(g.map((l) => l[x])).join() === c.join()) ? g : null;
        for (const l of lines)
          if (runs(l).join() === clue[N + y].join()) {
            const s = solve(y + 1, [...g, l]);
            if (s) return s;
          }
        return null;
      },
      todo = solve(0, [])
        .flat()
        .map((v, i) => (v ? i : -1))
        .filter((i) => i >= 0);
    return () => {
      const i = todo.find((i) => $$('.picross button')[i].className !== 'fill');
      $$('.picross button')[i]?.click();
    };
  },
  chess: () => {
    let two = null;
    return () => {
      if ($('.msg').classList.contains('ok') && !two) return;
      const b = $$('.chess button'),
        at = (s) => (8 - s[1]) * 8 + s.charCodeAt(0) - 97,
        now = b.map((c) => c.querySelector('[data-man]')?.dataset.man || '.');
      const play = (m) => (b[at(m)].click(), b[at(m.slice(2))].click()),
        hit = CHESS.find((l) => board(l.split(' ')[0]).join() === now.join());
      if (hit) {
        const [, key, , mates] = hit.split(' ');
        two = mates && mates.split(',')[0];
        play(key);
      } else if (
        two &&
        document.querySelectorAll('.chess .last').length === 2 &&
        b[at(two)].classList.contains('white')
      ) {
        const was = $('.live b').textContent;
        play(two);
        if ($('.msg').textContent === tr('Checkmate!') || was !== $('.live b').textContent) two = null;
      }
    };
  },
  sudoku: () => {
    const g = $$('.sudoku button').map((b) => +b.textContent || 0),
      open = g.flatMap((v, i) => (v ? [] : [i]));
    solve(g, true);
    return () => {
      const i = open.shift();
      if (i === undefined) return;
      $$('.sudoku button')[i].click();
      $$('.digits button')[g[i] - 1].click();
    };
  },
  parking: () => {
    const cars = $$('.car').map((c) => {
        const n = (k) => Math.round((parseFloat(c.style[k]) * 6) / 100);
        return { x: n('left'), y: n('top'), dir: +(n('height') > 1), len: Math.max(n('width'), n('height')) };
      }),
      path = way(cars);
    return () => {
      const m = path.shift();
      if (!m) return;
      const [i, by] = m,
        key = cars[i].dir ? (by < 0 ? 'ArrowUp' : 'ArrowDown') : by < 0 ? 'ArrowLeft' : 'ArrowRight';
      for (let k = 0; k < Math.abs(by); k++) $$('.car')[i].dispatchEvent(new KeyboardEvent('keydown', { key }));
    };
  },
  pour: () => {
    const C = [];
    const t = $$('.glass').map((g) =>
        [...g.children].map(
          (i) => (C.includes(i.style.background) || C.push(i.style.background), C.indexOf(i.style.background)),
        ),
      ),
      path = pouring(t);
    return () => {
      const m = path.shift();
      if (m) for (const i of m) $$('.glass')[i].click();
    };
  },
  snake: () => {
    // Follows a loop through the whole pen, so it can never bite itself, and cuts across while it is short.
    return () => {
      const c = $$('.snake i'),
        at = (f) => c.findIndex(f),
        head = at((e) => e.className === 'head'),
        food = at((e) => e.firstChild);
      if (head < 0 || food < 0) return;
      const N = 13,
        seen = new Map([[head, null]]),
        q = [head];
      while (q.length) {
        const i = q.shift();
        if (i === food) break;
        for (const [k, dx, dy] of [
          ['ArrowLeft', -1, 0],
          ['ArrowRight', 1, 0],
          ['ArrowUp', 0, -1],
          ['ArrowDown', 0, 1],
        ]) {
          const x = (i % N) + dx,
            y = ((i / N) | 0) + dy,
            t = y * N + x;
          if (x < 0 || y < 0 || x >= N || y >= N || seen.has(t) || c[t].className) continue;
          seen.set(t, [i, k]);
          q.push(t);
        }
      }
      let i = food,
        key;
      while (seen.get(i)) [i, key] = seen.get(i);
      if (key) dispatchEvent(new KeyboardEvent('keydown', { key }));
    };
  },
  merge: () => () => {
    const g = $$('.merge div').map((c) => +c.textContent || 0),
      free = (x) => x.filter((v) => !v).length;
    // Looks three moves ahead for free squares, and keeps the big ones in a corner.
    const W = [15, 14, 13, 12, 8, 9, 10, 11, 7, 6, 5, 4, 0, 1, 2, 3],
      value = (x) => free(x) * 40 + x.reduce((a, v, i) => a + v * W[i], 0),
      look = (x, d) => {
        let best = -1e9,
          way = null;
        for (const w of ['left', 'up', 'right', 'down']) {
          const n = shift(x, w);
          if (n.every((v, i) => v === x[i])) continue;
          const s = d ? look(Object.assign([...n], { [n.lastIndexOf(0)]: 2 }), d - 1)[0] : value(n);
          if (!way || s > best) ((best = s), (way = w)); // any move beats none, even in a lost place
        }
        return [best, way];
      },
      w = look(g, 3)[1];
    if (w) dispatchEvent(new KeyboardEvent('keydown', { key: 'Arrow' + w[0].toUpperCase() + w.slice(1) }));
  },
  spot: () => () => {
    const [a, b] = $$('.scene').map((s) => [...s.children]);
    b.find((x, i) => x.dataset.pic !== a[i].dataset.pic && !x.classList.contains('hit'))?.click();
  },
  know: () => () => {
    const q = state.P.know.find((q) => q.q === $('.card h3').textContent);
    (button('Next') || $$('.opts button').find((b) => b.textContent === q.a[0])).click();
  },
  place: () => () => {
    const m = $('.map'),
      b = m.getBoundingClientRect(),
      [, , w, hh] = m.getAttribute('viewBox').split(' ');
    m.dispatchEvent(
      new MouseEvent('click', {
        clientX: b.left + (m.spot[0] / w) * b.width,
        clientY: b.top + (m.spot[1] / hh) * b.height,
      }),
    );
    button('Here!')?.click();
  },
  outline: () => () => {
    const d = $('.shape path').getAttribute('d');
    if (!$('.shape.known')) type(state.P.shapes.find((s) => outline(s.n) === d).n);
  },
  year: () => () => {
    const r = $('.years input');
    if (r.disabled) return;
    r.value = state.P.year.find((e) => e.q === $('.card h3').textContent).y;
    r.dispatchEvent(new Event('input'));
    button('That’s the year').click();
  },
  jigsaw: () => () => {
    const p = $$('.jig button'),
      i = p.findIndex((e, k) => e.at !== k);
    if (i < 0) return;
    p[i].click();
    p.find((e) => e.at === i).click();
  },
  tower: () => () => {
    if (!$('.floor.moving')) return;
    const all = $$('.floor:not(.cut)').map((e) => parseFloat(e.style.left)),
      [below, box] = all.slice(-2);
    if (Math.abs(below - box) < 1) $('.tower').dispatchEvent(new PointerEvent('pointerdown', { button: 0 }));
  },
  cross: () => () => {
    const clue = $('.clue').textContent,
      p = state.P.wordle.find((x) => clue.endsWith(` ${x.hint} (${x.w.length})`));
    const e = $('.cross input');
    e.value = p.w;
    e.dispatchEvent(new Event('input'));
  },
  golf: () => {
    let c, play;
    return () => {
      const g = $('.golf');
      if ($('.golf .ball').getAttribute('transform') !== still)
        return void (still = $('.golf .ball').getAttribute('transform'));
      if (g.course !== c) play = golfer((c = g.course));
      const r = play(still.match(/[\d.]+/g).map(Number));
      g.hit(r.angle, r.power);
    };
  },
  common: () => () => {
    const [a, b] = $$('.disc').map((d) => [...d.children]);
    if (!$('.disc .hit')) a.find((x) => b.some((y) => y.dataset.pic === x.dataset.pic)).click();
  },
  lights: () => () => {
    const on = $$('.lights button').map((b) => b.classList.contains('on')),
      i = dark(on, Math.sqrt(on.length))[0];
    if (i >= 0) $$('.lights button')[i].click();
  },
  stroke: () => () => {
    const s = $('.stroke');
    if (s.classList.contains('whole')) return;
    for (const k of finish(s.figure, [], -1)) s.reach(k);
  },
  slide: () => () =>
    $$('.fifteen button')
      .find((b) => +b.dataset.t === $('.fifteen').next())
      ?.click(),
  beat: () => () =>
    $('.beat')
      .due()
      .forEach((k) => $$('.pads4 button')[k].click()),
  // Stands under the ball, a little to the side, so that it flies somewhere else each time
  bricks: () => () => {
    const s = $('.bricks').state();
    if (!s.flying) return $('.bricks').launch();
    $('.bricks').steer(s.x + Math.sin(s.x * 7 + s.px) * 6);
  },
  blocks: () => () => {
    const pen = $('.blocks'),
      { g, piece } = pen.look();
    if (!piece) return;
    const to = spot(g, piece);
    if (!to) return pen.fall();
    for (let k = 0; k < 4 && pen.look().piece.turn !== to.turn; k++) pen.turn();
    for (let k = 0; k < 9; k++) {
      const x = pen.look().piece.x;
      if (x === to.x || !pen.go(Math.sign(to.x - x), 0)) break;
    }
    pen.fall();
  },
  bubbles: () => () => {
    const { b, colour, busy } = $('.bubbles').look();
    if (busy) return;
    let top = { v: -1e9 };
    for (let a = -1.3; a <= 1.3; a += 0.02) {
      const f = fly(b, a);
      if (!f.to) continue;
      const r = put(b, f.to, colour),
        next = beside(...f.to).filter(([y, x]) => b[y]?.[x] === colour).length,
        v = r.burst.length * 2 + r.fall.length * 3 + next - (r.burst.length ? 0 : f.to[0]);
      if (v > top.v) top = { v, a };
    }
    $('.bubbles').shoot(top.a);
  },
  maze: () => () => {
    const w = $('.maze').way(),
      key = w && (w[0] ? (w[0] > 0 ? 'Right' : 'Left') : w[1] > 0 ? 'Down' : 'Up');
    if (w) dispatchEvent(new KeyboardEvent('keydown', { key: 'Arrow' + key }));
  },
  ships: () => () => {
    const all = $$('.ships button');
    all[
      $('.ships')
        .fleet.flat()
        .find((i) => !all[i].disabled)
    ]?.click();
  },
  four: () => () => {
    const pen = $('.four');
    if (pen.mine()) $$('.four button')[best(pen.board(), 0, 6)].click();
  },
  hanoi: () => () => {
    const pegs = $$('.peg').map((p) => [...p.children].map((d) => +d.dataset.d));
    next(pegs)?.forEach((i) => $$('.peg')[i].click());
  },
  riddle: () => () => {
    const b = $('.things button:not(:disabled)');
    if (!b) return;
    const [k, i] = b.dataset.thing.split('-');
    b.click();
    $(`.street [data-k="${k}"][data-x="${$('.street').where[k][i]}"]`).click();
  },
  shade: () => () => {
    if ($('.shade').classList.contains('met')) return;
    $$('.mixer input').forEach((r, k) => {
      r.value = $('.shade').goal[k];
      r.dispatchEvent(new Event('input'));
    });
    button('That’s it').click();
  },
  tones: () => () => {
    const shut = $$('.tones button:not(.hit)'),
      up = shut.filter((b) => b.classList.contains('up'));
    if (up.length < 2) (up[0] ? shut.find((b) => b !== up[0] && b.tone === up[0].tone) : shut[0])?.click();
  },
  cards: () => {
    let k = 0;
    return () => {
      const i = $('.peaks').way[k++];
      if (i !== undefined) (i < 0 ? $('.stock') : $$('.peaks button')[i]).click();
    };
  },
  pest: () => () =>
    $$('.pest button')
      .find((b) => b.k === 1)
      ?.dispatchEvent(new PointerEvent('pointerdown')),
};
let tried,
  still,
  timer,
  expected,
  back = 0;
const start = (id) => {
  back = 0;
  clearInterval(timer);
  play(id, () => back++);
};
window.T = {
  state,
  GAMES,
  norm,
  start,
  tr,
  open: async (gift) => {
    setLang(gift.lang || 'en');
    await ready(gift.ask);
    state.open(
      {
        id: 't',
        title: 'T',
        topics: ['general', 'tech', 'gaming'],
        guide: 'ask',
        games: Object.keys(GAMES),
        rewards: [{ id: 'a', need: 1e5 }],
        levels: {},
        more: {
          know: [1, 2, 3, 4].map((n) => ({ q: `Question ${n}`, a: ['right', 'a', 'b', 'c'], say: 'More' })),
        },
        ...gift,
      },
      { preview: true },
    );
    await state.load();
    state.S.mute = true;
  },
  robot: (id) => {
    tried = new Set();
    expected = 100;
    start(id);
    const move = ROBOTS[id]();
    timer = setInterval(
      () => {
        if ($('.score')) return clearInterval(timer);
        const go = button('Continue');
        if (go) go.click();
        else if (!$('.card > div[inert]')) move();
      },
      { crit: 16, snake: 60, simon: 50, pest: 120, tower: 16, beat: 16, bricks: 16, blocks: 120, maze: 80 }[id] || 250,
    );
  },
  // Looks that miss a part of theirs
  bare: () =>
    Object.keys(THEMES).filter(
      (id) => !(sceneThemes.includes(id) && sceneNames.includes(id) && (BEHIND[id] || id === 'neutral')),
    ),
  result: () => ({
    ended: !!$('.score'),
    name: $('.card h2')?.textContent,
    text: $('.score + p')?.textContent,
    card: $('.card')?.innerText,
    best: { ...state.S.best },
    expected: expected === null ? null : Math.round(expected),
  }),
};
document.body.dataset.ready = 1;
