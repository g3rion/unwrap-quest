import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h } from '../../shared/dom.ts';
import { draw, inPolish } from '../state.ts';
import { every, later, now } from '../loop.ts';
import { follow } from '../match.ts';
import { listsIn } from '../../shared/content.ts';
import { plain } from '../../shared/text.ts';
// What every mistake left in the text costs.
const SLIP = 5;
const TEXTS = [
  'The cat sat on the keyboard and sent a message nobody could read, but everyone agreed that it was important.',
  'Somewhere in the house there is a sock without a partner, and it has started to write sad poetry about it.',
  'If you hide a present too well, you will find it again in three years and wonder who it was meant for.',
  'A small dragon moved into the kitchen last week, and since then nobody has had to wait for the kettle.',
  'My umbrella only works on sunny days, because on every other day it is waiting for me at the office.',
  'The quickest way to find a lost thing is to buy a new one and then sit down on the old one.',
  'Penguins would make terrible spies, since they always wear the same suit and walk away very slowly.',
  'He said the soup was fine, but he said it in the voice people use for haircuts that are not fine.',
  'The moon looked down at the city, counted the lights, lost count, and quietly started again from one.',
  'Every good adventure begins with someone saying that this will only take about five minutes.',
];

export default function typing(u: Ui) {
  const text = draw(
      'typing',
      1,
      ((inPolish() && listsIn('pl').typing?.trim().split('\n')) || TEXTS) as unknown as object[],
    )[0] as unknown as string,
    // A keyboard without Polish letters is no mistake.
    along = (v: string) => follow(plain(v), plain(text)),
    goal = ({ easy: 30, hard: 55 } as Record<string, number>)[u.level] || 42,
    show = h('p', { className: 'typing', ariaLabel: text });
  let t0 = 0,
    done = false;
  const chars = [...text].map((c) => h('span', { textContent: c }));
  show.append(...chars);
  // They type right into the text: the field lies over it and can’t be seen, and the text shows every letter.
  const inp = h('textarea', {
    autocomplete: 'off',
    spellcheck: false,
    ariaLabel: tr('Type the text here'),
  });
  inp.setAttribute('autocapitalize', 'off');
  inp.setAttribute('autocorrect', 'off');
  // Speed counts for the part that was typed, and stopping early costs the missing share. Being faster than needed
  // doesn't make up for mistakes.
  const sofar = () => {
    const { at, wrong } = along(inp.value.trim()),
      wpm = Math.max(0, at - wrong) / 5 / (Math.max(1, now() - t0) / 60000);
    return { wrong, wpm, score: Math.min(1, wpm / goal) * 100 * (at / text.length) - wrong * SLIP };
  };
  const news = h('p', { className: 'mut small', textContent: tr('The clock starts with your first letter.') });
  const tell = () => {
    if (!t0 || done || u.over()) return;
    const { wrong, wpm, score } = sofar();
    u.set(score, 'Score ', true);
    // The first letters say nothing about the speed yet.
    news.textContent = tr`Words a minute: ${now() - t0 > 1500 ? Math.round(wpm) : '…'}. Mistakes: ${wrong}.`;
  };
  const finish = () => {
    if (done || u.over()) return;
    done = true;
    const { wrong, wpm, score } = sofar();
    u.end(
      score,
      tr`${Math.round(wpm)} words a minute, ${wrong} ${wrong === 1 ? 'mistake' : 'mistakes'}. Full points from ${goal} without mistakes, and each one costs ${SLIP}.`,
      200,
    );
  };
  inp.onpaste = (e) => {
    e.preventDefault();
    u.say(tr('No pasting. Nice try, though.'), 'bad');
  };
  inp.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (along(inp.value).at > text.length * 0.9) finish();
    }
  };
  inp.oninput = () => {
    if (!t0 && inp.value) {
      t0 = now();
      u.timer(90, finish);
    }
    const v = inp.value,
      { at, marks, extra } = along(v);
    chars.forEach((c, i) => {
      c.className = i >= at ? (i === at ? 'at' : '') : marks[i] ? 'yes' : 'no';
      if (extra.has(i + 1)) c.classList.add('extra');
    });
    // The end is the last letter of the text, not the number of letters typed.
    tell();
    if (at === text.length && (v.length >= text.length || plain(v).at(-1) === plain(text).at(-1))) finish();
  };
  // The place to type is always the end.
  inp.onselect = inp.onclick = () => inp.setSelectionRange(inp.value.length, inp.value.length);
  const sheet = h('div', { className: 'sheet' }, show, inp);
  chars[0].className = 'at';
  u.body.append(sheet, news);
  every(tell, 500);
  later(() => inp.focus(), 50);
}
