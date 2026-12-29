import type { Box, Reward } from '../shared/types.ts';
import { art } from '../shared/art.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { S, save, sync } from './state.ts';
import { fx, move, calm, confetti, rise } from './fx.ts';
// A few closed boxes, and only one of them opens. `r.boxes!` are [{ name, text }], and a box without a name is a surprise.
// `show` draws what was in it.
const nameOf = (b: Box, i: number) => b.name || tr`Box ${i + 1}`;
export function choice(r: Reward, show: (r: Reward) => Node) {
  const taken = () => S.picked?.[r.id],
    all = h('div', { className: 'trove', role: 'group', ariaLabel: tr('Choose one') }),
    under = h('div', {}),
    lids = r.boxes!.map((b, i) =>
      h(
        'button',
        { type: 'button', className: 'closed-box', style: `--i:${i}`, onclick: () => hold(i) },
        h('i', { ariaHidden: 'true' }, art('Present')),
        h('b', { textContent: nameOf(b, i) }),
      ),
    );
  // First it is only in their hands, and a second press opens it.
  const hold = (i: number) => {
    fx('tick');
    lids.forEach((e, k) => e.setAttribute('aria-pressed', k === i));
    move(
      lids[i].firstChild as Element,
      [0, -9, 8, -5, 3, 0].map((d) => ({ rotate: d + 'deg' })),
      320,
    );
    const go = btn(tr`Open: ${nameOf(r.boxes![i], i)}`, () => take(i), { className: 'main' });
    under.replaceChildren(
      h('p', { className: 'mut small', textContent: tr('Only one opens. The others stay closed for good.') }),
      h('p', {}, go),
    );
    rise(under);
  };
  const take = (i: number) => {
    // Another tab may have chosen already.
    sync();
    const old = taken();
    S.picked = { ...S.picked, [r.id]: old ?? i };
    save();
    under.inert = all.inert = true;
    fx('win');
    const at = taken()!,
      wait = calm ? 0 : 620;
    lids.forEach((e, k) => {
      if (k === at) {
        move(
          e,
          [
            { scale: 1 },
            { scale: 0.86, offset: 0.35 },
            { scale: 1.35, opacity: 1, offset: 0.7 },
            { scale: 1.7, opacity: 0 },
          ],
          { duration: wait, easing: 'ease-in-out', fill: 'forwards' },
        );
        setTimeout(() => confetti(80, e), wait * 0.6);
      } else
        move(e, [{}, { opacity: 0.25, translate: '0 12px', filter: 'grayscale(1)' }], {
          duration: wait * 0.8,
          fill: 'forwards',
        });
    });
    setTimeout(() => {
      box.replaceChildren(...open());
      rise(box);
    }, wait);
  };
  const open = () => {
    const at = taken()!,
      b = r.boxes![at];
    return [
      h('p', { className: 'mut small', textContent: tr`You chose: ${nameOf(b, at)}` }),
      show({
        ...r,
        type: /^https?:\/\/\S+$/.test(b.text) ? 'link' : 'text',
        text: b.text,
        url: b.text,
      }),
      h(
        'div',
        { className: 'trove rest-of' },
        ...r.boxes!.map((x, i) =>
          i === at
            ? ''
            : h(
                'span',
                { className: 'closed-box' },
                h('i', { ariaHidden: 'true' }, art('Present')),
                h('small', { textContent: x.name ? tr`${x.name} stays closed` : tr('stays closed') }),
              ),
        ),
      ),
    ];
  };
  all.append(...lids);
  // A gift that was corrected may have fewer boxes than before.
  const box = h('div', { className: 'choice' });
  if (r.boxes![taken()!]) box.append(...open());
  else box.append(h('p', { textContent: tr('Choose one. You can open only one of them.') }), all, under);
  return box;
}
