// The creator draws its page anew after a change. This makes the change visible: what is new unfolds, what is gone folds up,
// what has changed places glides there, and a new tick pops. Elements are told apart by data-key.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches,
  EASE = 'cubic-bezier(.2,.8,.3,1)';
const all = (root) => new Map([...root.querySelectorAll('[data-key]')].map((e) => [e.dataset.key, e]));
const outer = (e) => e.parentElement.closest('[data-key]')?.dataset.key;
const tick = (e) => e.querySelector(':scope > :is([type=checkbox], [type=radio])');
const FLAT = {
  height: '0px',
  marginTop: '0px',
  marginBottom: '0px',
  paddingTop: '0px',
  paddingBottom: '0px',
  opacity: 0,
};
const full = (e) => {
  const { height, marginTop, marginBottom, paddingTop, paddingBottom } = getComputedStyle(e);
  return { height, marginTop, marginBottom, paddingTop, paddingBottom, opacity: 1 };
};
export function unfold(e) {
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
// Whoever moves around with the keyboard stays where they were when the page is drawn anew. Used like watch().
const STOPS = 'button, input, select, textarea';
export function held(root) {
  const e = document.activeElement,
    box = root.contains(e) ? e.closest('[data-key]') : null,
    k = box?.dataset.key,
    i = box && [...box.querySelectorAll(STOPS)].indexOf(e);
  return () => box && all(root).get(k)?.querySelectorAll(STOPS)[i]?.focus({ preventScroll: true });
}
// Call it before the page changes, and what it returns afterwards.
export function watch(root) {
  if (still) return () => {};
  const old = new Map();
  for (const [k, e] of all(root))
    old.set(k, {
      e,
      seen: !!e.offsetParent,
      top: e.getBoundingClientRect().top + scrollY,
      on: tick(e)?.checked,
      up: outer(e),
      prev: e.previousElementSibling?.dataset.key,
      next: e.nextElementSibling?.dataset.key,
      size: e.offsetParent && full(e),
    });
  return () => {
    const now = all(root);
    for (const [k, was] of old) {
      if (now.has(k) || !was.seen || (was.up && !now.has(was.up)) || 'pop' in was.e.dataset) continue;
      const at = now.get(was.prev) || now.get(was.next) || now.get(was.up),
        e = was.e.cloneNode(true);
      if (!at) continue;
      // Only a picture of what was there: nothing may find or press it.
      for (const x of [e, ...e.querySelectorAll('*')]) {
        x.removeAttribute('id');
        x.removeAttribute('data-key');
        x.classList.remove('need', 'rest');
      }
      e.inert = true;
      e.setAttribute('aria-hidden', 'true');
      e.style.overflow = 'hidden';
      if (now.has(was.prev)) at.after(e);
      else if (now.has(was.next)) at.before(e);
      else at.append(e);
      e.animate([was.size, FLAT], { duration: 240, easing: EASE, fill: 'forwards' }).onfinish = () => e.remove();
    }
    for (const [k, e] of now) {
      const was = old.get(k);
      if (!was) {
        if (!outer(e) || old.has(outer(e))) unfold(e);
        continue;
      }
      if (tick(e) && tick(e).checked !== was.on)
        tick(e).animate([{ scale: 0.6 }, { scale: 1.25 }, { scale: 1 }], { duration: 260, easing: 'ease-out' });
      if (!('move' in e.dataset) || !was.seen) continue;
      const by = was.top - e.getBoundingClientRect().top - scrollY;
      if (Math.abs(by) > 2)
        e.animate([{ translate: `0 ${by}px` }, { translate: '0 0' }], { duration: 320, easing: EASE });
    }
  };
}
