import qrcode from 'qrcode-generator';
import { tr } from '../shared/i18n.ts';
import { h, btn, save } from '../shared/dom.ts';
import { icon } from '../shared/icons.ts';
// The link as a QR code: on the screen, as a picture, and on a card to print and put into a box or an envelope.
// A code for a longer link has such small squares that phones can't read it from paper.
export const FITS = 420;
const QUIET = 4;
type About = { title: string; who?: string; from?: string };
function squares(url: string) {
  const q = qrcode(0, 'M');
  q.addData(url);
  q.make();
  const n = q.getModuleCount(),
    dark: number[][] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) dark.push([x + QUIET, y + QUIET]);
  return { n: n + 2 * QUIET, dark };
}
function code(url: string) {
  const { n, dark } = squares(url),
    e = h('div', { className: 'qr', ariaLabel: tr('QR code of the link') });
  e.setAttribute('role', 'img');
  e.innerHTML = `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#000" d="${dark.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')}"/></svg>`;
  return e;
}
function picture(url: string, name: string) {
  const { n, dark } = squares(url),
    k = Math.ceil(1000 / n),
    c = h('canvas', { width: n * k, height: n * k }),
    x = c.getContext('2d')!;
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#000';
  for (const [a, b] of dark) x.fillRect(a * k, b * k, k, k);
  c.toBlob((b) => save(name, b!));
}
// The page itself stays off the paper (see @media print).
function print(url: string, { title, who, from }: About) {
  document.querySelector('.paper-card')?.remove();
  const card = h(
    'section',
    { className: 'paper-card' },
    h(
      'div',
      {},
      h('i', { ariaHidden: 'true', className: 'bow' }, icon('gift')),
      who ? h('p', { textContent: tr`For ${who}` }) : '',
      h('h2', { textContent: title }),
      code(url),
      h('p', { textContent: tr('Scan it with your phone and play for what’s inside.') }),
      from ? h('p', { textContent: tr`From ${from}` }) : '',
    ),
  );
  document.body.append(card);
  document.body.classList.add('printing');
  addEventListener(
    'afterprint',
    () => {
      card.remove();
      document.body.classList.remove('printing');
    },
    { once: true },
  );
  window.print();
}
export const share = (url: string, about: About) =>
  h(
    'div',
    { className: 'share' },
    code(url),
    h(
      'div',
      {},
      h('b', { textContent: tr('Give it by hand') }),
      h('p', {
        className: 'mut small',
        textContent: tr('The code opens the gift on their phone. Print it on a card, or put the picture in your own.'),
      }),
      h(
        'div',
        { className: 'row' },
        btn(tr('Print a card'), () => print(url, about)),
        btn(tr('Save the code as a picture'), () => picture(url, 'qr.png')),
      ),
    ),
  );
