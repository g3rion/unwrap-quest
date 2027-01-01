// Draws src/preview.png, the picture chats show next to a link: node scripts/preview.mjs. Needs Playwright, like the tests.
import { build } from 'esbuild';
import { browser } from '../test/open.mjs';
const out = await build({
  stdin: {
    contents: `import './src/style.css'; import { setTheme } from './src/shared/theme.ts'; import { icon } from './src/shared/icons.ts';
      setTheme('neutral'); document.querySelector('.mark').append(icon('gift'));`,
    resolveDir: '.',
  },
  bundle: true,
  loader: { '.txt': 'text' },
  outdir: 'x',
  write: false,
});
const [js, css] = ['.js', '.css'].map((x) => out.outputFiles.find((f) => f.path.endsWith(x)).text);
const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}
  main { max-width: none; padding: 92px 60px 0; text-align: center; }
  .mark .ico { display: block; position: static; margin: 0 auto; }
  .mark .ico, .mark svg { width: 170px; height: 170px; }
  h1 { font-size: 92px; margin: 14px 0 6px; } p { font-size: 34px; color: var(--ink); margin: 0; }</style>
  <main id="app"><div class="mark"></div><h1>Unwrap Quest</h1><p>There’s a gift hidden here. Play for it.</p></main>`);
await p.addScriptTag({ content: js });
await p.waitForTimeout(500);
await p.screenshot({ path: 'src/preview.png' });
await browser.close();
