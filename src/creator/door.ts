import type { Draft } from './draft.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn, rnd } from '../shared/dom.ts';
import { icon } from '../shared/icons.ts';
import { dialog } from '../shared/dialog.ts';
import { strongWord } from '../shared/seal.ts';
import { TRIES, same } from '../shared/guard.ts';
import { digits, vault } from '../shared/vault.ts';
import { STORE } from '../shared/online.ts';
import { field, bind, tile } from './form.ts';
import { spot } from './checks.ts';
import { wordOf } from './draft.ts';
// Who can open the gift: anybody with the link, or only somebody who knows a password, an answer or a PIN.
const ways = (): Record<string, [string, string]> => ({
  '': [tr('Just the link'), 'send'],
  password: [tr('Link and password'), 'key'],
  ask: [tr('Link and question'), 'ask'],
  pin: [tr('Link and PIN'), 'pin'],
});
const newPin = () => Array.from({ length: 6 }, () => rnd(10)).join('');
const typed = (e: HTMLInputElement, v: string) => {
  e.value = v;
  e.dispatchEvent(new Event('input', { bubbles: true }));
};
export function door(st: Draft, touch: () => void, render: () => void) {
  const pick = h(
    'div',
    { className: 'pick doors-in', role: 'radiogroup', ariaLabel: tr('What opens the gift') },
    ...Object.entries(ways())
      .filter(([k]) => STORE || !k || k === 'password')
      .map(([k, [name, pic]]) =>
        tile(
          'door-' + k,
          name,
          icon(pic),
          st.door === k,
          () => {
            st.door = k as Draft['door'];
            if (k === 'pin' && !st.pin) st.pin = newPin();
            touch();
            render();
          },
          'door',
        ),
      ),
  );
  const note = (textContent: string) => h('p', { className: 'mut small', style: 'margin:12px 0 0', textContent });
  const body = {
    '': () => [
      note(
        tr('The link alone is enough. Whoever gets hold of it on the way can open the gift, so send it only to them.'),
      ),
    ],
    password() {
      const word = bind(st, 'password', touch, { autocomplete: 'off', spellcheck: false });
      return [
        spot('password', field(tr('Password to open it'), tr('six characters or more'), word)),
        btn(tr('Suggest a password'), () => typed(word, strongWord()), { className: 'quiet' }),
        note(
          tr(
            'It locks the link and the file. Tell them the password some other way than the link, for example by phone.',
          ),
        ),
      ];
    },
    ask: () => [
      h(
        'div',
        { className: 'two' },
        spot(
          'question',
          field(
            tr('Your question'),
            tr('something only they know'),
            bind(st, 'question', touch, { maxLength: 160, placeholder: tr('Where did we first meet?') }),
          ),
        ),
        spot(
          'answer',
          field(
            tr('The right answer'),
            tr('one or two words'),
            bind(st, 'answer', touch, { maxLength: 60, autocomplete: 'off', spellcheck: false }),
          ),
        ),
      ),
      note(
        tr(
          'Capital letters, accents and spaces don’t matter. Everything else has to match, so ask for something with one clear answer.',
        ),
      ),
      tried(),
    ],
    pin() {
      const boxes = digits({
        label: tr('PIN to open it'),
        value: st.pin,
        type: (v) => {
          st.pin = v;
          touch();
        },
      });
      return [
        spot(
          'pin',
          h(
            'div',
            { className: 'pin-pick' },
            boxes,
            btn(tr('Another PIN'), () => {
              st.pin = newPin();
              touch();
              boxes.roll(st.pin);
            }),
          ),
        ),
        note(tr('Four to eight digits. Tell them the PIN some other way than the link, for example by phone.')),
        tried(),
      ];
    },
  };
  const tried = () =>
    h(
      'div',
      { className: 'row', style: 'margin-top:14px' },
      btn(tr('See what they will see'), () => sample(st)),
      h('span', {
        className: 'small mut',
        style: 'flex:1 1 260px',
        textContent: tr`After ${TRIES} wrong answers the gift locks itself, and only you can let them try again. It goes online, sealed, because only there can the tries be counted.`,
      }),
    );
  const inside = h('div', { className: 'door-body' }, ...body[st.door]());
  inside.dataset.key = 'door-body-' + st.door;
  return h('div', {}, pick, inside);
}
// The lock as they will see it. It works, but nothing is counted.
function sample(st: Draft) {
  const word = wordOf(st);
  let left = TRIES;
  const box = h('div', { className: 'vault-sample' }),
    shut = dialog(() => {}, box),
    v = vault(
      {
        q: (st.door === 'ask' && st.question.trim()) as string,
        pin: (st.door === 'pin' && word.length) as number,
        left,
      },
      async (x) => {
        await new Promise((f) => setTimeout(f, 500));
        if (same(x) !== word) return v.fail(--left || (left = TRIES));
        await v.win();
        shut();
      },
    );
  box.append(v);
  v.inp.focus();
}
