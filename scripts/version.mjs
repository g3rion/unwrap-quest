// The version of the app is the one in package.json. This checks that a change comes with a new number and a note about it.
//   node scripts/version.mjs            the number fits the lock file and has a section in CHANGELOG.md
//   node scripts/version.mjs <git ref>  and it is higher than there, if the app itself has changed since
//   node scripts/version.mjs --notes    prints that section, for the release
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const json = (s) => JSON.parse(s).version,
  read = (f) => readFileSync(f, 'utf8'),
  git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }),
  fail = (t) => {
    console.error(t);
    process.exit(1);
  };
const now = json(read('package.json')),
  short = now.replace(/\.0$/, ''),
  arg = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(now)) fail(`"${now}" isn't a version like 0.2.0.`);
if (json(read('package-lock.json')) !== now) fail('package-lock.json has another version. Use npm version.');
const part = read('CHANGELOG.md')
  .split(/^## /m)
  .find((x) => x.split('\n')[0].trim() === short);
const notes = part?.split('\n').slice(1).join('\n').trim();
if (!notes) fail(`CHANGELOG.md needs a section "## ${short}" that says what is new.`);
if (arg === '--notes') console.log(notes);
else if (arg) {
  let old = '0.0.0';
  try {
    old = json(git('show', `${arg}:package.json`));
  } catch (e) {
    /* the first version */
  }
  const changed = git('diff', '--name-only', arg, 'HEAD', '--', 'src', 'data').trim(),
    [a, b] = [now, old].map((v) => v.split('.').map(Number)),
    i = a.findIndex((n, k) => n !== b[k]);
  if (changed && !(i >= 0 && a[i] > b[i])) fail(`The app has changed, so ${old} has to go up. It is ${now}.`);
  console.log(`${old} -> ${now}`);
} else console.log(short);
