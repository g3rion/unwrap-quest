import { h } from './dom.ts';
// Every screen comes in through here. The old one slides out while the new one slides in: to the left on the way in,
// to the right on the way back. The countdown only fades, because its glass covers the whole window. `depth` says how far in a screen is. The same screen again just changes in place.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let name: string | undefined, depth: number, ghost: HTMLElement | null;
export function screen(app: HTMLElement, to: string, deep: number, ...nodes: (Node | string)[]) {
  const first = name === undefined,
    same = name === to || first || still,
    way = deep < depth ? -1 : 1;
  name = to;
  depth = deep;
  ghost?.remove();
  ghost = null;
  if (same) {
    app.replaceChildren(...nodes);
    return first && fade(app);
  }
  const page = h('div', { className: 'page' }),
    out = h('div', { className: 'ghost', inert: true }, page);
  out.setAttribute('aria-hidden', 'true');
  page.style.marginTop = app.getBoundingClientRect().top + 'px';
  page.style.maxWidth = getComputedStyle(app).maxWidth;
  const far = app.querySelector('.wall') ? 0 : 70;
  page.append(...app.childNodes);
  page.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
  app.replaceChildren(...nodes);
  document.body.append(out);
  ghost = out;
  page.animate([{ opacity: 1 }, { opacity: 0, translate: `${way * -far}px 0` }], {
    duration: 190,
    easing: 'ease-in',
    fill: 'forwards',
  }).onfinish = () => out.remove();
  slide(app, app.querySelector('.wall') ? 0 : way);
}
// A picture of `e` as it is now fades out over the page, while `e` itself can change at once. It lies outside #app and has
// no labels, so that nothing finds it instead of the real thing.
export function ghostOf(e: HTMLElement) {
  if (still || !e.firstChild) return;
  const at = e.getBoundingClientRect(),
    copy = e.cloneNode(true) as HTMLElement,
    out = h('div', { className: 'ghost', inert: true }, copy);
  if (!at.height) return;
  out.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('[id], [aria-label], [placeholder]').forEach((x) => {
    for (const a of ['id', 'aria-label', 'placeholder']) x.removeAttribute(a);
  });
  copy.style.cssText = `position:absolute;left:${at.left}px;top:${at.top}px;width:${at.width}px;text-align:${getComputedStyle(e).textAlign}`;
  document.body.append(out);
  copy.animate([{ opacity: 1 }, { opacity: 0, translate: '-40px 0' }], {
    duration: 170,
    easing: 'ease-in',
    fill: 'forwards',
  }).onfinish = () => out.remove();
}
// The same page in other words, such as another language
export const fade = (e: Element) =>
  still || e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
export function slide(e: Element, way: number) {
  if (still) return;
  e.getAnimations().forEach((a) => a.cancel());
  e.animate(
    [
      { opacity: 0, translate: `${way * 70}px 0` },
      { opacity: 1, translate: '0 0' },
    ],
    { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' },
  );
}
