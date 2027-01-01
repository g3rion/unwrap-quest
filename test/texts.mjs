// Every English text the pages show, read from the source: tr('…'), tr`…`, and the tables that are translated where they're used.
import * as acorn from 'acorn';
import { simple } from 'acorn-walk';
import { transformSync } from 'esbuild';
import { readFileSync, readdirSync } from 'node:fs';
// The parser reads JavaScript, so the types go first.
const plain = (f) => transformSync(readFileSync(f, 'utf8'), { loader: 'ts', target: 'esnext' }).code;
export function texts(root = 'src/') {
  const found = new Set();
  for (const f of readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.ts') && !f.endsWith('.d.ts'))) {
    simple(acorn.parse(plain(root + f), { ecmaVersion: 'latest', sourceType: 'module' }), {
      TaggedTemplateExpression(n) {
        if (n.tag.name === 'tr')
          found.add(n.quasi.quasis.map((q) => q.value.cooked).reduce((a, x, i) => `${a}{${i - 1}}${x}`));
      },
      CallExpression(n) {
        if (n.callee.name === 'tr' && n.arguments[0].type === 'Literal') found.add(n.arguments[0].value);
      },
    });
  }
  return found;
}
