import type { Flaw } from './draft.ts';
import type { Child } from '../shared/dom.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { toggle } from '../shared/unfold.ts';
// Tells the giver at the field itself what is wrong with it, while they type. A place that can be wrong is marked with
// spot(). A mistake (see draft.ts) names its place in `at`. While somebody types there is at most a yellow hint, which the
// mistake brings as `soon`. Red comes once they leave the field or the step, and everywhere after a try to send.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const spot = <E extends HTMLElement>(key: string, e: E) => {
  e.dataset.check = key;
  return e;
};
const stepOf = (e: Element) => +/\bstep(\d)/.exec(e.closest('section[class*=step]')!.className)![1];
const wait = (ms: number) => new Promise((f) => setTimeout(f, ms));

// `find` returns the mistakes, `praise` a good word for a field that is fine, `go` opens a step, and `news` is the line at
// the bottom of the page.
export function checks(
  app: HTMLElement,
  {
    find,
    praise,
    go,
    news,
  }: {
    find: (quick?: boolean) => Flaw[];
    praise: (key?: string) => string | false | undefined;
    go: (step: number) => void;
    news: (nodes: Child[], kind: string) => void;
  },
) {
  let left = new Set<string>(), // places somebody has already been to
    typed = new Set<string>(),
    strict = false,
    shown = new Map<string, string>(),
    down = false,
    waits = false,
    timer: ReturnType<typeof setTimeout>;
  const spots = () => [...app.querySelectorAll<HTMLElement>('[data-check]')];
  const reach = async (key: string) => {
    const e = spots().find((x) => x.dataset.check === key);
    if (!e) return;
    go(stepOf(e));
    for (let d = e.closest('details'); d; d = d.parentElement!.closest('details')) d.open = true;
    e.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    e.querySelector<HTMLElement>('input:not([hidden]), textarea, button')?.focus({ preventScroll: true });
    if (still) return;
    await wait(250);
    e.classList.add('look');
    setTimeout(() => e.classList.remove('look'), 1500);
  };
  const paint = (quick?: boolean) => {
    clearTimeout(timer);
    waits = false;
    const all = find(quick),
      at = document.activeElement?.closest?.<HTMLElement>('[data-check]')?.dataset.check,
      now = new Map<string, string>(),
      red = new Set<number>();
    for (const e of spots()) {
      const key = e.dataset.check!,
        m = all.find((x) => x.at === key),
        good = !m && at === key && praise(key);
      let state = '';
      if (m && ((strict && !m.aside) || (at !== key && (m.now || left.has(key))))) state = 'bad';
      else if (m && at === key && m.soon) state = 'soon';
      else if (good) state = 'fine';
      const host = e.localName === 'details' ? e.lastElementChild! : e;
      let note = host.querySelector<HTMLElement>(':scope > [id^=flaw-]');
      if (!note && !state) continue;
      if (!note) {
        note = h('span', { className: 'flaw', id: 'flaw-' + key, hidden: true });
        note.setAttribute('role', 'status');
        host.append(note);
      }
      for (const s of ['bad', 'soon', 'fine']) e.classList.toggle(s, s === state);
      const field = e.querySelector('input:not([hidden]), textarea');
      if (state === 'bad') field?.setAttribute('aria-invalid', 'true');
      else field?.removeAttribute('aria-invalid');
      if (state) {
        field?.setAttribute('aria-describedby', note.id);
        const text: string = state === 'fine' ? (good as string) : state === 'soon' ? m!.soon! : m!.note || m!.text;
        if (note.textContent !== text) note.textContent = text;
        now.set(key, state);
      } else field?.removeAttribute('aria-describedby');
      // After the page is drawn anew, what was there before is simply there.
      if (state && shown.has(key) && note.hidden) note.hidden = false;
      else toggle(note, !!state);
      if (state === 'bad') red.add(stepOf(e));
    }
    shown = now;
    app.querySelectorAll<HTMLElement>('.steps button').forEach((b, i) => {
      b.classList.toggle('bad', red.has(i));
      b.title = red.has(i) ? tr('Something here needs a fix') : '';
    });
    if (!strict) return;
    const block = all.filter((m) => !m.aside);
    if (block.length)
      news(
        [
          block.length === 1 ? tr('One thing to fix:') : tr`${block.length} things to fix:`,
          ...block.slice(0, 12).map((m) => btn(m.text, () => reach(m.at), { className: 'fix' })),
          block.length > 12 ? tr`And ${block.length - 12} more.` : '',
        ],
        'bad',
      );
    else {
      strict = false;
      news([tr('All fixed. You can send it now.')], 'ok');
    }
  };
  // Nothing may move or be drawn anew between pressing the mouse and letting go, or a click on it would be lost.
  const calm = () => (down ? (waits = true) : paint());
  addEventListener('pointerdown', () => (down = true), true);
  for (const up of ['pointerup', 'pointercancel', 'dragend'])
    addEventListener(
      up,
      () => {
        down = false;
        setTimeout(() => {
          if (waits && !down) paint();
        });
      },
      true,
    );
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(calm, 400);
  };
  const place = (e: Event) => (e.target as Element).closest?.<HTMLElement>('[data-check]')?.dataset.check;
  app.addEventListener('input', (e) => {
    const key = place(e);
    if (key) typed.add(key);
    // Passwords answer at every letter. The rest waits for a pause, so that a number can be finished.
    praise(key) !== undefined ? paint(true) : later();
  });
  app.addEventListener('focusout', (e) => {
    const key = place(e);
    if (typed.has(key!)) left.add(key!);
    if (key) setTimeout(calm);
  });
  return {
    paint,
    later,
    // Whoever leaves a step has seen its fields, so what is missing there turns red.
    leave(step: number) {
      for (const e of spots()) if (stepOf(e) === step) left.add(e.dataset.check!);
      paint();
    },
    forget() {
      left = new Set<string>();
      typed = new Set<string>();
      shown = new Map<string, string>();
      strict = false;
    },
    // A try to send with mistakes in it: the page shakes its head, then leads to the first one.
    async refuse(only?: string) {
      if (!only) strict = true;
      else left.add(only);
      (document.activeElement as HTMLElement | null)?.blur?.();
      paint();
      if (!still) {
        app.animate(
          [0, -12, 10, -8, 6, -3, 0].map((x) => ({ translate: x + 'px 0' })),
          { duration: 420, easing: 'ease-out' },
        );
        await wait(520);
      }
      const first = spots()
        .filter((e) => (only ? e.dataset.check === only : e.classList.contains('bad')))
        .sort((a, b) => stepOf(a) - stepOf(b))[0];
      if (first) await reach(first.dataset.check!);
    },
  };
}
