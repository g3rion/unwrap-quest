// Some pages are drawn anew after a change. This makes the change visible: what is new unfolds, what is gone folds up,
// what has changed places glides there, and a new tick pops. Elements are told apart by data-key.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches,
  EASE = 'cubic-bezier(.2,.8,.3,1)';
const all = (root: ParentNode) =>
  new Map([...root.querySelectorAll<HTMLElement>('[data-key]')].map((e) => [e.dataset.key!, e]));
const outer = (e: HTMLElement) => e.parentElement!.closest<HTMLElement>('[data-key]')?.dataset.key;
const tick = (e: HTMLElement) => e.querySelector<HTMLInputElement>(':scope > :is([type=checkbox], [type=radio])');
const FLAT = {
  height: '0px',
  marginTop: '0px',
  marginBottom: '0px',
  paddingTop: '0px',
  paddingBottom: '0px',
  opacity: 0,
};
const full = (e: HTMLElement) => {
  const { height, marginTop, marginBottom, paddingTop, paddingBottom } = getComputedStyle(e);
  return { height, marginTop, marginBottom, paddingTop, paddingBottom, opacity: 1 };
};
// Elements on their way out, which still can be seen
const going = new WeakSet<HTMLElement>();
export function unfold(e: HTMLElement) {
  if (still || !e.offsetParent) return;
  if ('pop' in e.dataset)
    return e.animate(
      [
        { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 220, easing: EASE },
    );
  e.style.overflow = 'hidden';
  e.animate([FLAT, full(e)], { duration: 300, easing: EASE }).onfinish = () => (e.style.overflow = '');
}
// Shows or hides an element. Its place opens and closes with it.
export function toggle(e: HTMLElement, on: boolean) {
  if (on === (!e.hidden && !going.has(e))) return;
  if (going.delete(e)) {
    e.getAnimations().forEach((a) => a.cancel());
    e.style.overflow = '';
  }
  if (on) {
    e.hidden = false;
    return unfold(e);
  }
  if (still || !e.offsetParent) return void (e.hidden = true);
  going.add(e);
  e.style.overflow = 'hidden';
  e.animate([full(e), FLAT], { duration: 240, easing: EASE }).onfinish = () => {
    going.delete(e);
    e.style.overflow = '';
    e.hidden = true;
  };
}
// Only a picture of `e` as it is: nothing may find or press it.
const picture = (e: HTMLElement) => {
  const copy = e.cloneNode(true) as HTMLElement,
    fields = copy.querySelectorAll<HTMLInputElement>('input, textarea, select');
  e.querySelectorAll<HTMLInputElement>('input, textarea, select').forEach(
    (x, i) => x.type !== 'file' && (fields[i].value = x.value),
  );
  for (const x of [copy, ...copy.querySelectorAll('*')]) {
    for (const a of ['id', 'data-key', 'data-check', 'role', 'aria-label', 'placeholder']) x.removeAttribute(a);
    x.classList.remove('need', 'rest');
  }
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.style.overflow = 'hidden';
  return copy;
};
const foldUp = (e: HTMLElement, size: Keyframe) =>
  (e.animate([size, FLAT], { duration: 240, easing: EASE, fill: 'forwards' }).onfinish = () => e.remove());
// Takes everything out of a box at once, while a picture of it folds up.
export function empty(box: HTMLElement) {
  if (!still && box.firstChild && box.offsetParent) {
    const e = picture(box);
    box.after(e);
    foldUp(e, full(box));
  }
  box.replaceChildren();
}
// `change` draws the inside of a box anew, and the box grows or shrinks to fit.
export function refit(box: HTMLElement, change: () => void) {
  const from = box.offsetHeight;
  change();
  const to = box.offsetHeight;
  if (still || !from || !to) return;
  for (const e of box.children) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
  if (from === to) return;
  box.style.overflow = 'hidden';
  box.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 280, easing: EASE }).onfinish = () =>
    (box.style.overflow = '');
}
// One thing takes the place of another: the old one fades out where it was, the new one fades in, and the box glides to
// its new size.
export function trade(box: HTMLElement, e: HTMLElement) {
  const from = box.offsetHeight,
    old = !still && from && box.firstElementChild && picture(box.firstElementChild as HTMLElement);
  box.replaceChildren(e);
  if (!old) return;
  const to = box.offsetHeight;
  Object.assign(old.style, { position: 'absolute', inset: '0 0 auto', margin: 0 });
  Object.assign(box.style, { position: 'relative', overflow: 'hidden' });
  box.append(old);
  old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
  e.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
  box.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 300, easing: EASE }).onfinish = () => {
    old.remove();
    box.style.overflow = '';
  };
}
// Writes a line of news. An empty line opens up for it, and a line that only changes stays still.
export function tell(e: HTMLElement, text: string) {
  const was = e.textContent;
  e.textContent = text;
  if (text && !was) unfold(e);
}
// Every <details> on the page opens and closes this way. The browsers' own ways differ, and some have none.
document.addEventListener('click', (x) => {
  const line = (x.target as Element).closest?.('summary'),
    e = line?.parentElement as HTMLDetailsElement | null | undefined;
  if (still || x.defaultPrevented || e?.localName !== 'details') return;
  x.preventDefault();
  const from = e.offsetHeight,
    on = !e.open || e.classList.contains('closing'),
    rest = [...e.children].filter((c) => c !== line);
  e.getAnimations().forEach((a) => (a.effect as KeyframeEffect).getKeyframes()[0]?.height && a.cancel());
  e.open = true;
  e.classList.toggle('closing', !on);
  const to = on ? e.offsetHeight : line!.offsetHeight + e.offsetHeight - e.clientHeight,
    how = { duration: 280, easing: EASE };
  e.style.overflow = 'hidden';
  for (const c of rest) c.animate([{ opacity: +!on }, { opacity: +on }], { ...how, fill: on ? 'none' : 'forwards' });
  e.animate([{ height: from + 'px' }, { height: to + 'px' }], how).onfinish = () => {
    e.style.overflow = '';
    e.classList.remove('closing');
    e.open = on;
    for (const c of rest) c.getAnimations().forEach((a) => a.cancel());
  };
});
// Whoever moves around with the keyboard stays where they were when the page is drawn anew. Used like watch().
const STOPS = 'button, input, select, textarea';
export function held(root: HTMLElement) {
  const e = document.activeElement,
    box = root.contains(e) ? e!.closest<HTMLElement>('[data-key]') : null,
    k = box?.dataset.key,
    i = box && [...box.querySelectorAll(STOPS)].indexOf(e!);
  return () => box && all(root).get(k!)?.querySelectorAll<HTMLElement>(STOPS)[i!]?.focus({ preventScroll: true });
}
type Was = {
  e: HTMLElement;
  seen: boolean;
  top: number;
  on?: boolean;
  up?: string;
  prev?: string;
  next?: string;
  size: Keyframe | null;
};
// Call it before the page changes, and what it returns afterwards.
export function watch(root: HTMLElement) {
  if (still) return () => {};
  const old = new Map<string, Was>();
  for (const [k, e] of all(root))
    old.set(k, {
      e,
      seen: !!e.offsetParent,
      top: e.getBoundingClientRect().top + scrollY,
      on: tick(e)?.checked,
      up: outer(e),
      prev: (e.previousElementSibling as HTMLElement | null)?.dataset.key,
      next: (e.nextElementSibling as HTMLElement | null)?.dataset.key,
      size: e.offsetParent && full(e),
    });
  return () => {
    const now = all(root);
    for (const [k, was] of old) {
      if (now.has(k) || !was.seen || (was.up && !now.has(was.up)) || 'pop' in was.e.dataset) continue;
      const at = now.get(was.prev!) || now.get(was.next!) || now.get(was.up!),
        e = picture(was.e);
      if (!at) continue;
      if (now.has(was.prev!)) at.after(e);
      else if (now.has(was.next!)) at.before(e);
      else at.append(e);
      foldUp(e, was.size!);
    }
    for (const [k, e] of now) {
      const was = old.get(k);
      if (!was) {
        if (!outer(e) || old.has(outer(e)!)) unfold(e);
        continue;
      }
      if (tick(e) && tick(e)!.checked !== was.on)
        tick(e)!.animate([{ scale: 0.6 }, { scale: 1.25 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
      if (!('move' in e.dataset) || !was.seen) continue;
      const by = was.top - e.getBoundingClientRect().top - scrollY;
      if (Math.abs(by) > 2)
        e.animate([{ translate: `0 ${by}px` }, { translate: '0 0' }], { duration: 320, easing: EASE });
    }
  };
}
