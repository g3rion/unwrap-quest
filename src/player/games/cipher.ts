import type { Word } from '../../shared/types.ts';
import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h, btn, rnd, shuffle } from '../../shared/dom.ts';
import { D, known, draw, fitting } from '../state.ts';
import { was, start } from '../match.ts';
import { about } from '../category.ts';
import { lookOf } from '../../shared/games.ts';
import { norm, plain as bare } from '../../shared/text.ts';

// The name of a cipher, and what it does to a word
type Way = [string, (w: string) => string];
export default function cipher(u: Ui) {
  const M: Record<string, string> = {
    a: '.-',
    b: '-...',
    c: '-.-.',
    d: '-..',
    e: '.',
    f: '..-.',
    g: '--.',
    h: '....',
    i: '..',
    j: '.---',
    k: '-.-',
    l: '.-..',
    m: '--',
    n: '-.',
    o: '---',
    p: '.--.',
    q: '--.-',
    r: '.-.',
    s: '...',
    t: '-',
    u: '..-',
    v: '...-',
    w: '.--',
    x: '-..-',
    y: '-.--',
    z: '--..',
  };
  const rot = (w: string, n: number) =>
      [...w].map((c) => String.fromCharCode(((c.charCodeAt(0) - 97 + n) % 26) + 97)).join(''),
    code = (w: string, b: number, l: number) =>
      [...w].map((c) => c.charCodeAt(0).toString(b).padStart(l, '0')).join(' ');
  const C: Way[] = [
    [tr('Caesar shift'), (w) => rot(w, 3 + rnd(8))],
    ['ROT13', (w) => rot(w, 13)],
    ['Base64', (w: string) => btoa(w)],
    [tr('Hexadecimal ASCII'), (w) => code(w, 16, 2)],
    [tr('Binary ASCII'), (w) => code(w, 2, 8)],
    [tr('Decimal ASCII'), (w) => code(w, 10, 1)],
    [
      tr('Atbash, the alphabet mirrored'),
      (w) => [...w].map((c) => String.fromCharCode(219 - c.charCodeAt(0))).join(''),
    ],
    [tr('Morse code'), (w) => [...w].map((c) => M[c]).join(' ')],
    [
      tr('Rail fence with two rails'),
      (w) => [...w].filter((_, i) => i % 2 === 0).join('') + [...w].filter((_, i) => i % 2).join(''),
    ],
  ];
  // Without the computers topic only ciphers that work with pen and paper are used, and the game says what they are.
  const plain = lookOf('cipher', D),
    told = plain && !u.by(false, false, true),
    MISS = u.by(1, 3, 6),
    PAPER: Way[] = [
      [tr('Written backwards'), (w) => [...w].reverse().join('')],
      [tr('Every letter moved on by one, so A became B'), (w) => rot(w, 1)],
      [tr('A is Z, B is Y, and so on'), C[6][1]],
      [tr('Morse code'), C[7][1]],
      [tr('First every other letter, then the rest'), C[8][1]],
      [tr('Letters as numbers, A is 1 and Z is 26'), (w) => [...w].map((c) => c.charCodeAt(0) - 96).join(' ')],
      [tr('Neighbours swapped, two by two'), (w: string) => w.replace(/(.)(.)/g, '$2$1')],
      [
        tr('Only every other letter counts, starting with the first'),
        (w) => [...w].map((c) => c + 'aeiourstlnkm'[rnd(12)]).join(''),
      ],
    ];
  const ws = draw(
      'cipher',
      4,
      fitting(
        'cipher',
        'wordle',
        4,
        u.by(
          (e: Word) => e.w.length < 6,
          null,
          (e: Word) => e.w.length > 5,
        ),
      ),
    ),
    cs = shuffle(plain ? PAPER : C).slice(0, 4);
  let i = 0,
    sum = 0;
  const log: string[] = [];
  u.rounds(ws.length);
  const next = () => {
    if (i >= ws.length) return u.end((sum * 4) / ws.length, log.join('\n'));
    const { w: full, hint } = ws[i],
      w = bare(full),
      [n, f] = cs[i++];
    let v = 25;
    const hb = btn(tr('Name the cipher (costs 10)'), () => {
      v = Math.max(2, v - 10);
      hb.disabled = true;
      u.say(n + '.');
    });
    u.turn();
    u.about(about(ws[i - 1], full));
    u.body.replaceChildren(
      h('p', { className: 'mut small', textContent: tr`Message ${i} of ${ws.length}. Each hides one word.` }),
      ...(told ? [h('p', { textContent: tr`The key: ${n}.` })] : []),
      h('div', { className: 'big', textContent: f(w) }),
      w === full
        ? ''
        : h('p', { className: 'mut small', textContent: tr('Polish signs are left out here: ł is l, ż is z.') }),
      ...(told && /Morse/.test(n)
        ? [
            h('p', {
              className: 'mono mut small',
              textContent: Object.entries(M)
                .map(([k, v]) => `${k.toUpperCase()} ${v}`)
                .join('   '),
            }),
          ]
        : []),
    );
    u.body.append(
      u.ask(tr('Decrypted word'), (g) => {
        if (norm(g) === w) {
          sum += v;
          u.add((v * 4) / ws.length, 25);
          log.push(`${full}: ${n}`);
          u.say(tr('Correct.'), 'ok');
          next();
        } else if (!known(g)) u.say(tr`“${g}” isn’t in my dictionary. That was free.`, 'bad');
        else {
          v = Math.max(2, v - MISS);
          u.slip();
          u.say(tr`No. Wrong guesses cost ${MISS}.`, 'bad');
        }
      }),
      h(
        'div',
        { className: 'row', style: 'margin-top:12px' },
        u.hint(
          5,
          () => {
            const s = start(w, u.tried(), true);
            return (hint ? hint + (/[.?!]$/.test(hint) ? ' ' : '. ') : '') + s;
          },
          () => (v = Math.max(2, v - 5)),
        ),
        told ? null : hb,
        btn(tr('Skip'), () => {
          u.add(0, 25);
          log.push(tr`${full}: ${n} (skipped)`);
          u.say('');
          next();
        }),
      ),
    );
    u.slide();
  };
  next();
  u.timer(360, () => u.end((sum * 4) / ws.length, tr('Out of time.\n') + log.join('\n')));
}
