// The browser for a test: Chromium, or the one named in BROWSER (firefox, webkit). CHANNEL and BROWSER_PATH
// can point to one that is installed already, as in Playwright. Needs Playwright.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const all = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
export const browser = await all[process.env.BROWSER || 'chromium'].launch({
  channel: process.env.CHANNEL,
  executablePath: process.env.BROWSER_PATH,
});
