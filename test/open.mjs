// The browser for a test: Chromium, or the one named in BROWSER (firefox, webkit). CHANNEL and BROWSER_PATH
// can point to one that is installed already, as in Playwright. Needs Playwright.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const all = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
export const browser = await all[process.env.BROWSER || 'chromium'].launch({
  channel: process.env.CHANNEL,
  executablePath: process.env.BROWSER_PATH,
});
// The computers on GitHub have no graphics card. WebKit imitates one for a canvas there, and its first drawing takes up to
// seven seconds, in which the page answers nothing. Without the imitation it's half a second.
if (process.env.BROWSER === 'webkit') {
  const plain = browser.newContext.bind(browser);
  browser.newContext = async (options) => {
    const context = await plain(options);
    await context.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, o) {
        return get.call(this, kind, { ...o, willReadFrequently: true });
      };
    });
    return context;
  };
}
