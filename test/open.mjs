// The browser for a test: Chromium, or the one named in BROWSER (firefox, webkit). Needs Playwright.
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const all = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
export const browser = await all[process.env.BROWSER || 'chromium'].launch();
