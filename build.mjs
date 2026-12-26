// Builds the static site into docs/, which GitHub Pages can serve as it is. All paths are relative, so any subfolder works.
import { build } from 'esbuild';
import { copyFileSync, readFileSync, writeFileSync, rmSync, mkdirSync, readdirSync } from 'node:fs';
// docs/gifts holds gifts that were uploaded, so it is never cleared.
mkdirSync('docs/gifts', { recursive: true });
for (const f of readdirSync('docs')) if (f !== 'gifts') rmSync('docs/' + f);
writeFileSync(
  'docs/gifts/README.md',
  'Upload `.keyhunt` files here. They are sealed, and the key is only in the link.\n',
);
await build({
  entryPoints: ['src/player.js', 'src/creator.js'],
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  charset: 'utf8',
  loader: { '.txt': 'text' },
  legalComments: 'none',
  target: 'es2022',
  outdir: 'docs',
});
const page = readFileSync('src/page.html', 'utf8');
writeFileSync(
  'docs/index.html',
  page.replace('{{create}}', './create.html').replaceAll('{{name}}', 'player').replace('{{play}}', './').replace('{{title}}', 'Unwrap Quest'),
);
writeFileSync(
  'docs/create.html',
  page.replace('{{create}}', './create.html').replaceAll('{{name}}', 'creator').replace('{{play}}', './').replace('{{title}}', 'Make a gift'),
);
copyFileSync('NOTICE.md', 'docs/NOTICE.md');
writeFileSync('docs/.nojekyll', '');

// One file for trying it out without a server.
const one = await build({
  entryPoints: ['src/try.js'],
  bundle: true,
  format: 'iife',
  minify: true,
  charset: 'utf8',
  loader: { '.txt': 'text' },
  legalComments: 'none',
  target: 'es2022',
  outdir: 'x',
  write: false,
});
const [js, css] = ['.js', '.css'].map((x) => one.outputFiles.find((f) => f.path.endsWith(x)).text);
writeFileSync(
  'unwrap-quest-try.html',
  page
    .replace('{{play}}', '')
    .replace('{{create}}', '#create')
    .replace('{{title}}', 'Unwrap Quest')
    .replace("script-src 'self'", "script-src 'unsafe-inline'")
    .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
    .replace(/<script.*<\/script>/, () => `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`),
);
