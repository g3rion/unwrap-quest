import { tr } from '../shared/i18n.js';
import { h, btn } from '../shared/dom.js';
import { get } from '../shared/store.js';
import { tellOpened, sendThanks } from '../shared/online.js';
import { D, S, save } from './state.js';
// What goes back to the giver, and only if they asked for it: that the gift was opened, and a thank-you at the end.
// It needs a gift from the online store. The thank-you is sealed with the key in the link, like the gift itself.
const place = () => (D.tell && /^#c=([\w-]+)\.([\w-]+)$/.exec(location.hash)?.slice(1)) || null;
// The one who made the gift may look at the link too.
const mine = () => get('draft:' + D.id);
export const notice = () =>
  place()
    ? h('p', {
        className: 'mut small center',
        textContent: D.from
          ? tr`${D.from} can see when you opened this gift.`
          : tr('The person who sent this gift can see when you opened it.'),
      })
    : '';
export async function hello() {
  const at = place();
  if (!at || S.told || (await mine())) return;
  if (await tellOpened(at[0])) {
    S.told = true;
    save();
  }
}
export function thanks() {
  const at = place();
  if (!at) return '';
  const msg = h('p', { className: 'msg', role: 'status' }),
    text = h('textarea', { maxLength: 1000, rows: 3, ariaLabel: tr('Your answer') }),
    box = h('div', { className: 'thanks' });
  const sent = () => box.replaceChildren(h('p', { className: 'ok', textContent: tr('✓ Your answer is on its way.') }));
  const go = btn(
    tr('Send it back'),
    async () => {
      if (!text.value.trim()) return text.focus();
      go.disabled = true;
      try {
        await sendThanks(at[0], at[1], text.value.trim());
        S.thanked = true;
        save();
        sent();
      } catch (e) {
        go.disabled = false;
        msg.className = 'msg bad';
        msg.textContent = e.message;
      }
    },
    { className: 'main' },
  );
  if (S.thanked) sent();
  else
    box.append(
      h('b', { textContent: D.from ? tr`Write back to ${D.from}` : tr('Write back') }),
      text,
      h('div', { className: 'row', style: 'justify-content:center' }, go),
      msg,
    );
  return box;
}
