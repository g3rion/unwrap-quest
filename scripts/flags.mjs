// Rebuilds data/flags.json from the flag-icons package: `node scripts/flags.mjs <list.json>`.
// The list holds [names, code] pairs. Small flags stay SVG; detailed ones become WebP pictures, or the page would weigh megabytes.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(import.meta.url)(execSync('npm root -g').toString().trim() + '/playwright');
const list = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const browser = await chromium.launch();
const page = await browser.newPage();
const out = [];
for (const [n, code] of list) {
  const svg = readFileSync(`node_modules/flag-icons/flags/4x3/${code}.svg`);
  const src = 'data:image/svg+xml;base64,' + svg.toString('base64');
  out.push({
    n: n.split('|'),
    src:
      svg.length < 6000
        ? src
        : await page.evaluate(async (src) => {
            const i = new Image();
            i.src = src;
            await i.decode();
            const c = Object.assign(document.createElement('canvas'), { width: 480, height: 360 });
            c.getContext('2d').drawImage(i, 0, 0, 480, 360);
            return c.toDataURL('image/webp', 0.85);
          }, src),
  });
}
await browser.close();
writeFileSync('data/flags.json', '[\n' + out.map((f) => JSON.stringify(f)).join(',\n') + '\n]\n');
console.log(out.length, 'flags');
