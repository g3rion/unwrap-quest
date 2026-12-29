import type { Reward } from '../shared/types.ts';
import { tr, getLang } from '../shared/i18n.ts';
import { h, btn, save as download } from '../shared/dom.ts';
import { sure } from '../shared/dialog.ts';
import { D, S, save } from './state.ts';
import { fx, move } from './fx.ts';
// A coupon is something the giver promises: { text, until }. The day is theirs, so it's read without a time zone.
export const day = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(getLang(), { dateStyle: 'long' });
};
const lines = (r: Reward) =>
  [D.from && tr`From ${D.from}`, r.until && tr`Good until ${day(r.until)}`].filter(Boolean) as string[];
// The same coupon as a picture, for printing or for the phone
function picture(r: Reward) {
  const c = h('canvas', { width: 1200, height: 600 }),
    x = c.getContext('2d')!,
    css = getComputedStyle(document.body),
    ink = '#231702',
    font = "'Segoe UI', system-ui, sans-serif";
  x.fillStyle = css.getPropertyValue('--hot').trim() || '#f2c14e';
  x.beginPath();
  x.roundRect(20, 20, 1160, 560, 36);
  x.fill();
  // Bites on both sides, like on a ticket
  x.globalCompositeOperation = 'destination-out';
  for (const at of [20, 1180]) {
    x.beginPath();
    x.arc(at, 300, 44, 0, 7);
    x.fill();
  }
  x.globalCompositeOperation = 'source-over';
  x.strokeStyle = x.fillStyle = ink;
  x.lineWidth = 4;
  x.setLineDash([14, 12]);
  x.strokeRect(90, 60, 1020, 480);
  x.textAlign = 'center';
  x.font = `600 34px ${font}`;
  x.fillText(tr('Coupon').toUpperCase(), 600, 130);
  // The largest letters that still fit into four lines
  let size = 84,
    rows: string[];
  do {
    size -= 6;
    x.font = `700 ${size}px ${font}`;
    rows = [''];
    for (const w of r.text!.split(/\s+/)) {
      const longer = (rows.at(-1) + ' ' + w).trim();
      if (x.measureText(longer).width > 940 && rows.at(-1)) rows.push(w);
      else rows[rows.length - 1] = longer;
    }
  } while (size > 30 && (rows.length * size * 1.2 > 270 || rows.some((t) => x.measureText(t).width > 940)));
  rows.forEach((t, i) => x.fillText(t, 600, 310 + (i - (rows.length - 1) / 2) * size * 1.2 + size * 0.3));
  x.font = `500 32px ${font}`;
  x.fillText(lines(r).join('  ·  '), 600, 505);
  c.toBlob((b) => download('coupon.png', b!));
}
export function coupon(r: Reward) {
  const box = h('div', { className: 'coupon' });
  const stamp = () =>
    h(
      'div',
      { className: 'stamp' },
      h('b', { textContent: tr('Used') }),
      h('small', { textContent: new Date(S.torn![r.id]).toLocaleDateString(getLang()) }),
    );
  const used = () => {
    box.classList.add('used');
    box.append(stamp());
    use.remove();
  };
  const use = btn(tr('Use the coupon'), async () => {
    if (!(await sure(tr('Use this coupon now? It gets a stamp, and that can’t be undone.'), tr('Use it')))) return;
    S.torn = { ...S.torn, [r.id]: Date.now() };
    save();
    used();
    fx('ok');
    move(
      box.lastChild as Element,
      [
        { opacity: 0, scale: 2.6 },
        { opacity: 1, scale: 0.92, offset: 0.7 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 380, easing: 'ease-in' },
    );
  });
  box.append(
    h('small', { textContent: tr('Coupon') }),
    h('strong', { textContent: r.text }),
    ...lines(r).map((t) => h('p', { textContent: t })),
  );
  const all = h(
    'div',
    {},
    box,
    h(
      'p',
      { className: 'row', style: 'justify-content:center' },
      btn(tr('Save as a picture'), () => picture(r)),
      use,
    ),
  );
  if (S.torn?.[r.id]) used();
  return all;
}
