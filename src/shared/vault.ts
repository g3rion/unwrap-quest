import type { Question } from './types.ts';
import { tr } from './i18n.ts';
import { h, btn } from './dom.ts';
import { TRIES, PIN } from './guard.ts';
// The padlock in front of a gift, for a password, a question or a PIN. The player's page and the creator's preview share it.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = (ms: number) => new Promise((f) => setTimeout(f, still ? 0 : ms));
// The moon behind the page turns its keyhole a little with every character. style.css has the rest of its part.
const notch = (n: number) => document.body.style.setProperty('--notch', Math.min(n, 8));
const again = (e: HTMLElement, name: string) => {
  e.classList.remove(name);
  void e.offsetWidth;
  e.classList.add(name);
};

// A box for every digit. One real field lies over them, so that keyboards, pasting and screen readers work as usual.
// `size` is the length when it is known. Without it there is always one more empty box, up to the longest PIN.
export function digits({
  label,
  size,
  value = '',
  type = () => {},
  full = () => {},
}: {
  label: string;
  size?: number;
  value?: string;
  type?: (v: string) => void;
  full?: (v: string) => void;
}) {
  const inp = h('input', {
      ariaLabel: label,
      inputMode: 'numeric',
      autocomplete: 'off',
      maxLength: size || PIN[1],
      value,
    }),
    row = h('span', { className: 'digits-row', ariaHidden: 'true' }),
    box = h('span', { className: 'digits' }, row, inp);
  const draw = () => {
    const v = inp.value,
      many = size || Math.max(PIN[0], Math.min(PIN[1], v.length + 1));
    while (row.children.length > many) row.lastChild!.remove();
    while (row.children.length < many) row.append(h('i'));
    ([...row.children] as HTMLElement[]).forEach((e, i) => {
      const c = v[i] || '';
      if (c && e.textContent !== c) again(e, 'in');
      e.textContent = c;
      e.classList.toggle('on', !!c);
      e.classList.toggle('more', !size && i >= PIN[0] && !c);
      e.classList.toggle('at', i === Math.min(v.length, many - 1));
    });
  };
  // Letters and spaces fall out, and the place for typing is always behind the last digit.
  const tidy = () => {
    inp.value = inp.value.replace(/\D/g, '').slice(0, inp.maxLength);
    draw();
  };
  let turn = 0;
  inp.oninput = () => {
    turn++;
    tidy();
    type(inp.value);
    if (size && inp.value.length === size) full(inp.value);
  };
  inp.onclick = () => inp.setSelectionRange(inp.value.length, inp.value.length);
  draw();
  return Object.assign(box, {
    inp,
    set(v: string) {
      inp.value = v;
      draw();
    },
    // The digits run like on a slot machine and stop one after another, or at once when somebody types.
    async roll(v: string) {
      const mine = ++turn;
      if (!still)
        for (let n = 0; n < 5 + v.length * 2; n++) {
          this.set([...v].map((c, i) => (n >= 5 + i * 2 ? c : Math.floor(Math.random() * 10))).join(''));
          await wait(45);
          if (turn !== mine || !box.isConnected) return;
        }
      this.set(v);
    },
  });
}

type Digits = ReturnType<typeof digits>;
const LOCK =
  '<svg viewBox="0 0 120 132" aria-hidden="true"><path class="shackle" d="M36 66V44a24 24 0 0 1 48 0v22"/><rect class="body" x="18" y="58" width="84" height="66" rx="16"/><rect class="shine" x="26" y="66" width="68" height="14" rx="7"/><g class="hole"><circle cx="60" cy="88" r="8.5"/><path d="M56 90h8l3.5 19h-15z"/></g></svg>';
// `about` is { q, pin, left } for a gift with a question or a PIN, and nothing for a password. `go` gets what was typed.
export function vault(about: Omit<Question, 'lang'> | null | undefined, go: (word: string) => void) {
  const { q, pin, left } = about || ({} as Partial<Question>),
    pic = h('div', { className: 'vault-lock', innerHTML: LOCK }),
    msg = h('p', { className: 'msg bad', role: 'status' }),
    label = !about ? tr('Password') : pin ? tr('PIN') : tr('Your answer');
  for (let i = 0; i < 10; i++) {
    const spark = h('i', { className: 'spark' });
    spark.style.setProperty('--a', i * 36 + 'deg');
    pic.append(spark);
  }
  const busy = (on: boolean) => {
    box.classList.toggle('busy', on);
    inp.readOnly = on;
    if (open) open.disabled = on;
  };
  const send = (word: string) => {
    if (inp.readOnly || !word.trim()) return;
    msg.textContent = '';
    busy(true);
    go(word);
  };
  const boxes = pin && digits({ label, size: pin, type: (v: string) => notch(v.length), full: send }),
    inp: HTMLInputElement = pin
      ? (boxes as Digits).inp
      : h('input', {
          type: about ? 'text' : 'password',
          autocomplete: 'off',
          spellcheck: false,
          ariaLabel: label,
          oninput: () => notch(inp.value.length),
          onkeydown: (e) => e.key === 'Enter' && send(inp.value),
        }),
    open = pin ? null : btn(tr('Open'), () => send(inp.value), { className: 'main' });
  // One light for every try. They go out from the right.
  const lights = h('div', { className: 'chances', ariaHidden: 'true' }),
    count = h('p', { className: 'small mut' });
  const tries = (n: number) => {
    [...lights.children].forEach((e, i) => e.classList.toggle('out', i >= n));
    count.textContent = n === 1 ? tr('This is the last try.') : tr`${n} tries left`;
  };
  if (about) {
    for (let i = 0; i < TRIES; i++) lights.append(h('i'));
    tries(left!);
  }
  const box = h(
    'div',
    { className: 'vault' },
    pic,
    h('h1', { textContent: !about ? tr('This gift has a password') : q || (pin ? tr('Type the PIN') : '') }),
    h('p', {
      className: 'intro',
      textContent: !about
        ? tr('The person who sent it knows it.')
        : pin
          ? tr('You got it from the person who sent the gift.')
          : tr('The person who sent the gift thinks you know this one.'),
    }),
    pin ? boxes : h('div', { className: 'row vault-row' }, inp, open),
    about ? h('div', { className: 'vault-tries' }, lights, count) : '',
    msg,
  );
  notch(0);
  return Object.assign(box, {
    inp,
    // Wrong: the lock shakes, a light goes out, and the field is ready again.
    fail(n?: number) {
      busy(false);
      again(box, 'no');
      msg.textContent = !about
        ? tr('That isn’t the password.')
        : pin
          ? tr('That isn’t the PIN.')
          : tr('That isn’t the answer.');
      if (about) tries(n!);
      notch(0);
      if (pin) (boxes as Digits).set('');
      else inp.select();
      inp.focus();
    },
    // Right: the digits light up, the key turns and the lock springs open, and so does the moon behind the page.
    async win() {
      box.classList.remove('busy', 'no');
      box.classList.add('yes');
      inp.blur();
      await wait(1500);
    },
  });
}
