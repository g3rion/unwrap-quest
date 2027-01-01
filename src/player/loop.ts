// Timers and keys that belong to the screen on show. leave() stops all of them.
export let cleanup: (() => void)[] = [];
type Keys = ((e: KeyboardEvent) => void) | null;
let onkey: Keys = null;
export const setKeys = (f: Keys) => (onkey = f);
addEventListener('keydown', (e) => {
  if (onkey && !hidden && !e.ctrlKey && !e.metaKey && !e.altKey) onkey(e);
});
export const leave = () => {
  cleanup.forEach((f) => f());
  cleanup = [];
  onkey = null;
  pause(false);
};

// The game clock stands still while the page is hidden, so a phone call doesn't cost a round.
let gone = 0,
  hidden = 0,
  waiting: (() => void)[] = [];
export const now = () => (hidden || performance.now()) - gone;
let held = false;
const check = () => {
  if (document.hidden || held) {
    hidden ||= performance.now();
    return;
  }
  if (hidden) gone += performance.now() - hidden;
  hidden = 0;
  const w = waiting;
  waiting = [];
  w.forEach((f) => f());
};
document.addEventListener('visibilitychange', check);
// Stops the clock while something else covers the game, such as its how-to.
export const paused = () => held;
export const pause = (on: boolean) => {
  held = on;
  check();
};
export const every = (f: () => void, ms: number) => {
  const t = setInterval(() => hidden || f(), ms);
  cleanup.push(() => clearInterval(t));
  return () => clearInterval(t);
};
// Steps that come due while the page is hidden happen when it comes back.
export const later = (f: () => void, ms?: number) => {
  let off = false;
  const go = (): unknown => off || (hidden ? waiting.push(go) : f()),
    t = setTimeout(go, ms);
  cleanup.push(() => {
    off = true;
    clearTimeout(t);
  });
};
