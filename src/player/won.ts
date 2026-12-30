import type { Reward } from '../shared/types.ts';
import { tr, getLang } from '../shared/i18n.ts';
import { type Child, h, btn, save as download } from '../shared/dom.ts';
import { dialog } from '../shared/dialog.ts';
import { quiet } from '../shared/voice.ts';
import { D, S, save, total } from './state.ts';
import { day } from './coupon.ts';
import { opened } from './notes.ts';
import { fx, move } from './fx.ts';
// Everything they have won in one place, with a mark for what is used up, and a page to keep.
export const won = () => D.rewards.filter((r) => S.found[r.id] && (!r.wrap || S.seen?.[r.id]));
const chosen = (r: Reward) => (r.type === 'pick' ? r.boxes![S.picked?.[r.id] as number] : r);
// A coupon has a stamp of its own.
const mark = (r: Reward, card: HTMLElement) => {
  const b = h('input', {
    type: 'checkbox',
    checked: !!S.spent?.[r.id],
    onchange: () => {
      S.spent = { ...S.spent, [r.id]: b.checked ? Date.now() : 0 };
      save();
      fx('tick');
      card.classList.toggle('spent', b.checked);
      if (b.checked) move(card, [{ scale: 1 }, { scale: 0.97 }, { scale: 1 }], 220);
    },
  });
  card.classList.toggle('spent', b.checked);
  return h('label', { className: 'ck' }, b, h('span', { textContent: tr('Used already') }));
};
// A gift from the online store is deleted one day, and its link brings nothing after that. So whoever has won something is told
// to save it. `button` is for the page that has no other one yet.
const fades = () =>
  tr('This gift won’t stay online forever. Save what you have won as a page, and it’s yours to keep.');
const stored = () => /^#c=/.test(location.hash);
export const passing = (button?: boolean) =>
  stored() && won().length
    ? h(
        'div',
        { className: 'center' },
        h('p', { className: 'mut small', textContent: fades() }),
        button ? btn(tr('Save as a page to keep'), () => keepsake()) : '',
      )
    : '';
export function haul(contents: (r: Reward) => Child, then: () => void) {
  const notes = opened();
  const shut = dialog(
    () => {
      quiet();
      then();
    },
    h('h2', { textContent: tr('What you have won') }),
    h(
      'div',
      { className: 'haul' },
      ...won().map((r) => {
        const card = h('section', {}, h('h3', { textContent: r.name }), contents(r));
        if (r.type !== 'coupon' && r.type !== 'voice' && chosen(r)) card.append(mark(r, card));
        return card;
      }),
      ...(notes.length
        ? [
            h(
              'section',
              {},
              h('h3', { textContent: tr('Notes') }),
              ...notes.map((t) => h('p', { className: 'letter', textContent: t })),
            ),
          ]
        : []),
    ),
    stored() ? h('p', { className: 'mut small center', textContent: fades() }) : '',
    h(
      'p',
      { className: 'row', style: 'justify-content:center' },
      btn(tr('Save as a page to keep'), () => keepsake()),
      btn(tr('Close'), () => shut(), { className: 'main' }),
    ),
  );
}

const safe = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`),
  isLink = (s: string) => /^https?:\/\/[^\s"<>]+$/.test(s);
function inside(r: Reward) {
  if (r.type === 'voice') return `<audio controls src="data:audio/mpeg;base64,${safe(r.voice)}"></audio>`;
  if (r.type === 'file')
    return /^image\/(png|jpeg|gif|webp)$/.test(r.mime!)
      ? `<img src="data:${r.mime};base64,${safe(r.data)}" alt="">`
      : `<a download="${safe(r.file)}" href="data:application/octet-stream;base64,${safe(r.data)}">${safe(r.file)}</a>`;
  const text = r.type === 'link' ? r.url! : chosen(r)?.text || '';
  return isLink(text)
    ? `<a href="${safe(text)}" rel="noopener noreferrer">${safe(text)}</a>`
    : `<p class="code">${safe(text)}</p>`;
}
// One file with everything in it: it opens in any browser, without this site and without the internet.
export function page() {
  const css = getComputedStyle(document.body),
    c = (k: string) => css.getPropertyValue('--' + k).trim(),
    notes = opened(),
    today = new Date().toLocaleDateString(getLang(), { dateStyle: 'long' }),
    facts = [
      [total(), tr('Points')],
      [D.games.filter((id) => S.plays[id]).length, tr('Games played')],
      [D.games.filter((id) => S.best[id]! >= 100).length, tr('Full hundreds')],
    ];
  return `<!doctype html><html lang="${getLang()}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(D.title)}</title>
<style>body{margin:0;padding:40px 18px;background:${c('bg')};color:${c('ink')};font:17px/1.55 system-ui,sans-serif}main{max-width:640px;margin:auto}h1,header{text-align:center}h1{font-size:38px;margin:0 0 6px;text-wrap:balance}header p,small{color:${c('mut')}}section{margin:18px 0;padding:18px 22px;border:1px solid ${c('line')};border-radius:14px;background:${c('card')};break-inside:avoid}h2{margin:0 0 8px;font-size:21px;color:${c('hot')}}p{margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere}.code{font:600 20px/1.4 ui-monospace,monospace}img{max-width:100%;border-radius:8px}audio{width:100%}a{color:${c('hot')};overflow-wrap:anywhere}.facts{display:flex;gap:10px}.facts div{flex:1;text-align:center}.facts b{display:block;font-size:26px;color:${c('hot')}}</style>
<main><header><h1>${safe(D.title)}</h1><p>${safe([D.who, today].filter(Boolean).join(' · '))}</p></header>
${D.finale || D.from ? `<section>${D.finale ? `<p>${safe(D.finale)}</p>` : ''}${D.from ? `<p><b>${safe(D.from)}</b></p>` : ''}</section>` : ''}
${won()
  .filter(chosen)
  .map(
    (r) =>
      `<section><h2>${safe(r.name)}</h2>${inside(r)}${r.note ? `<p>${safe(r.note)}</p>` : ''}${r.until ? `<small>${safe(tr`Good until ${day(r.until)}`)}</small>` : ''}</section>`,
  )
  .join('\n')}
${notes.length ? `<section><h2>${safe(tr('Notes'))}</h2>${notes.map((t) => `<p>${safe(t)}</p>`).join('')}</section>` : ''}
<section class="facts">${facts.map(([n, t]) => `<div><b>${n}</b><small>${safe(t)}</small></div>`).join('')}</section></main></html>`;
}
export const keepsake = () => download('unwrap-quest.html', page(), 'text/html');
