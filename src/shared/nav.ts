// The browser's Back button leads one screen back instead of off the page. enter() opens a screen, f() leaves it again.
const stack: (() => void)[] = [];
const put = (how: 'push' | 'replace', d: number) => {
  try {
    history[(how + 'State') as 'pushState']({ d }, '');
  } catch (e) {
    /* some browsers refuse after many calls; Back then simply leaves the page */
  }
};
try {
  history.scrollRestoration = 'manual';
} catch (e) {
  /* not there, and it doesn't matter */
}
put('replace', 0);
export const enter = (f: () => void) => {
  stack.push(f);
  put('push', stack.length);
};
export const back = () => (history.state?.d === stack.length ? history.back() : stack.pop()?.());
addEventListener('popstate', (e) => {
  const d = e.state?.d || 0;
  while (stack.length > d) stack.pop()!();
  if (d > stack.length) put('replace', stack.length);
});
