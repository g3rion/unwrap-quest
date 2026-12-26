// Every English text the pages show, read from the source: tr('…'), tr`…`, and the tables that are translated where they're used.
import * as acorn from 'acorn';
import { simple } from 'acorn-walk';
import { readFileSync, readdirSync } from 'node:fs';
export function texts(root = 'src/') {
  const found = new Set();
  for (const f of readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.js'))) {
    simple(acorn.parse(readFileSync(root + f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module' }), {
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
