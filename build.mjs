// Builds the static site into docs/, which GitHub Pages can serve as it is. All paths are relative, so any subfolder works.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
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
// The address of a file changes with what is in it, so browsers never mix an old file with a new one.
const hash = (...files) => {
  const h = createHash('sha256');
  for (const f of files) h.update(readFileSync('docs/' + f));
  return h.digest('hex').slice(0, 10);
};
const { STORE, SITE } = await import('./src/shared/online.js');
const page = readFileSync('src/page.html', 'utf8').replace('{{store}}', STORE).replaceAll('{{site}}', SITE),
  stamp = hash('player.js', 'player.css', 'creator.js', 'creator.css');
writeFileSync('docs/version.json', JSON.stringify({ build: stamp }) + '\n');
writeFileSync(
  'docs/index.html',
  page.replace('{{create}}', './create.html').replaceAll('{{build}}', stamp).replaceAll('{{name}}', 'player').replace('{{headline}}', 'There’s a gift hidden here').replaceAll('{{about}}', 'Play small games, collect points and unwrap what’s inside.').replace('{{play}}', './').replace('{{title}}', 'Unwrap Quest'),
);
writeFileSync(
  'docs/create.html',
  page.replace('{{create}}', './create.html').replaceAll('{{build}}', stamp).replaceAll('{{name}}', 'creator').replace('{{headline}}', 'Make a gift to play for').replaceAll('{{about}}', 'Hide a game key, a voucher or a letter behind small games and send one link.').replace('{{play}}', './').replace('{{title}}', 'Make a gift'),
);
copyFileSync('NOTICE.md', 'docs/NOTICE.md');
// What chats show next to a link. The part after # never reaches them, so it's the same for every gift.
copyFileSync('src/preview.png', 'docs/preview.png');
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
    .replace(/ +<meta (property|name)="(og|twitter|description)[^>]*>\n/g, '')
    .replace('data-build="{{build}}"', '')
    .replace('{{play}}', '')
    .replace('{{create}}', '#create')
    .replace('{{title}}', 'Unwrap Quest')
    .replace("script-src 'self'", "script-src 'unsafe-inline'")
    .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
    .replace(/<script.*<\/script>/, () => `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`),
);
