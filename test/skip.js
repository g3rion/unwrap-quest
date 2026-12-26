// The manuals and the steps before each game are read and closed at once, so the other tests can get on with it.
export const skip = (context) =>
  context.addInitScript(() => {
    if (!/^(file|http)/.test(location.protocol)) return;
    new MutationObserver(() =>
      document.querySelectorAll('#app .manual .skip, #app .how:not([hidden]) > .main').forEach((b) => b.click()),
    ).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  });
