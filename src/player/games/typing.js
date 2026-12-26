import { tr } from '../../shared/i18n.js';
import { h } from '../../shared/dom.js';
import { D, draw } from '../state.js';
import { later, now } from '../loop.js';
import { lev } from '../match.js';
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

export default function typing(u) {
  const text = draw('typing', 1, TEXTS)[0],
    goal = { easy: 30, hard: 55 }[D.level] || 42,
    show = h('p', { className: 'typing', ariaLabel: text });
  let t0 = 0,
    done = false;
  const chars = [...text].map((c) => h('span', { textContent: c }));
  show.append(...chars);
  const inp = h('textarea', {
    className: 'short',
    autocomplete: 'off',
    spellcheck: false,
    ariaLabel: tr('Type the text here'),
    placeholder: tr('The clock starts with your first letter.'),
  });
  inp.setAttribute('autocapitalize', 'off');
  inp.setAttribute('autocorrect', 'off');
  const finish = () => {
    if (done || u.over()) return;
    done = true;
    const v = inp.value.trim(),
      min = Math.max(1, now() - t0) / 60000,
      wrong = lev(v, text.slice(0, Math.max(v.length, 1))),
      right = Math.max(0, v.length - wrong),
      wpm = right / 5 / min;
    // Speed counts for the part that was typed; stopping early costs the missing share.
    u.end(
      (wpm / goal) * 100 * (right / text.length),
      tr`${Math.round(wpm)} words a minute, ${wrong} ${wrong === 1 ? 'mistake' : 'mistakes'}. Full points from ${goal}.`,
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
      if (inp.value.length > text.length * 0.9) finish();
    }
  };
  inp.oninput = () => {
    if (!t0 && inp.value) {
      t0 = now();
      u.timer(90, finish);
    }
    chars.forEach(
      (c, i) =>
        (c.className =
          i >= inp.value.length ? (i === inp.value.length ? 'at' : '') : inp.value[i] === text[i] ? 'yes' : 'no'),
    );
    if (inp.value.length >= text.length) finish();
  };
  u.body.append(show, inp);
  later(() => inp.focus(), 50);
}
