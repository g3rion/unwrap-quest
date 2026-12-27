// The manuals and the steps before each game are read and closed at once, so the other tests can get on with it.
export const skip = (context) =>
  context.addInitScript(() => {
    if (!/^(file|http)/.test(location.protocol)) return;
    new MutationObserver(() =>
      document
        .querySelectorAll('#app .manual .skip, #app .minute .skip, #app .how:not([hidden]) > .main')
        .forEach((b) => b.click()),
    ).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  });
// The creator is there, and the screen before it is gone
export const maker = async (p) => {
  await p.locator('.steps').waitFor();
  await p.locator('.ghost').waitFor({ state: 'detached' });
};
