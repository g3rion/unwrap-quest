import { cleanup } from './loop.ts';
import { calm } from './fx.ts';
// Swipes for games on a board. A finger rarely starts exactly on the board, so everything under the heading of the game
// takes them, and once the game runs the whole page does. Meanwhile the page itself stays where it is.
// `go` gets the direction: (1, 0) is right, (0, -1) is up. With `turns` one stroke can change direction on its way,
// and with `buttons` it may start on a piece of the board that can be pressed.
export function swipes(body: HTMLElement, go: (x: number, y: number) => void, { turns = false, buttons = false } = {}) {
  const page = document.documentElement,
    card = body.closest('.card') || body,
    far = turns ? 16 : 20;
  let from: [number, number] | null = null;
  const down = (e: PointerEvent) => {
      // A second finger doesn't count, and buttons are for pressing.
      if (
        !e.isPrimary ||
        (e.target as Element).closest?.(buttons ? '.row, a' : 'button, a, input') ||
        card.classList.contains('asking')
      )
        return;
      if (body.contains(e.target as Node) || page.classList.contains('steady')) from = [e.clientX, e.clientY];
    },
    step = (e: PointerEvent) => {
      if (!from || !e.isPrimary) return;
      const x = e.clientX - from[0],
        y = e.clientY - from[1];
      if (Math.max(Math.abs(x), Math.abs(y)) < far) return;
      from = turns ? [e.clientX, e.clientY] : null;
      Math.abs(x) > Math.abs(y) ? go(Math.sign(x), 0) : go(0, Math.sign(y));
    },
    up = () => (from = null),
    // Some phone browsers begin to scroll or to reload the page in spite of the styles.
    still = (e: TouchEvent) => from && e.cancelable && e.preventDefault(),
    all: Record<string, (e: any) => void> = {
      pointerdown: down,
      pointermove: step,
      pointerup: up,
      pointercancel: up,
      touchmove: still,
    };
  for (const k in all) document.addEventListener(k, all[k], { passive: false });
  body.classList.add('swiped');
  cleanup.push(() => {
    for (const k in all) document.removeEventListener(k, all[k]);
    page.classList.remove('steady');
  });
  // Holds the page still while the game runs. A game taller than the screen leaves it free, or some of it couldn't be reached.
  return () => {
    const { top, bottom, height } = card.getBoundingClientRect();
    if (page.classList.contains('steady') || height > innerHeight) return;
    if (top < 0 || bottom > innerHeight) card.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    page.classList.add('steady');
  };
}
