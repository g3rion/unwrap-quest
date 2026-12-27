import { tr } from '../../shared/i18n.js';
import { h } from '../../shared/dom.js';
import { P, draw } from '../state.js';
import { was } from '../match.js';
import { move } from '../fx.js';

export default function shell(u) {
  const ts = draw('shell', 5, P.shell);
  let i = 0,
    sum = 0,
    tries,
    cost;
  const log = [],
    BIN = new Set([
      ...P.shell.flatMap((t) => t.a.map((a) => a.split(' ')[0])),
      ...P.dive.filter((p) => /linux command/i.test(p.q)).flatMap((p) => p.t.flat(2)),
      ...'dir vi pico rename del copy move md type egrep fgrep pgrep pkill killall ipconfig pidstat find locate head stat groups rmdir unlink install su w who logname info help netcat nc telnet sftp nohup exec bash sh zsh'.split(
        ' ',
      ),
    ]);
  const cmd = (s) =>
    s
      .trim()
      .replace(/^sudo\s+/, '')
      .replace(/\s+/g, ' ')
      .replace(/ -([A-Za-z]+)(?= |$)/g, (_, f) => ' -' + [...f].sort().join(''));
  u.rounds(ts.length);
  const next = () => {
    if (i >= ts.length) return u.end((sum * 5) / ts.length, log.join('\n'));
    const t = ts[i++];
    tries = 0;
    cost = 0;
    u.turn();
    u.body.replaceChildren(
      h('p', {
        className: 'mut small',
        textContent: tr`Task ${i} of ${ts.length}. Two tries each. Capitals and spaces count here.`,
      }),
      h(
        'div',
        { className: 'term' },
        h('div', { className: 'mut', textContent: '# ' + t.q }),
        h('div', { textContent: 'player@quest:~$ _' }),
      ),
    );
    u.body.append(
      u.ask(tr('Command'), (typed) => {
        // Phones like to start with a capital and to join two dashes.
        const g = typed.replace(/—/g, '--').replace(/^\s*[A-Z]/, (c) => c.toLowerCase());
        if (t.a.some((a) => cmd(a) === cmd(g))) {
          {
            const v = (tries ? 14 : 20) - cost;
            sum += v;
            u.add((v * 5) / ts.length, (20 * 5) / ts.length);
          }
          log.push(`${t.q}: ${t.a[0]}`);
          u.say(tr('Correct.'), 'ok');
          next();
        } else if (
          !BIN.has(
            g
              .trim()
              .replace(/^sudo\s+/, '')
              .split(/\s+/)[0],
          )
        )
          u.say(tr`bash: ${g.trim().split(/\s+/)[0]}: command not found. That was free.`, 'bad');
        else if (tries++) {
          u.add(0, 20);
          log.push(tr`${t.q}: ${t.a[0]} (missed)`);
          u.say(tr`It was: ${t.a[0]}`, 'bad');
          next();
        } else u.say(tr`bash: ${g.split(' ')[0]}: not what I wanted. One more try.`, 'bad');
      }),
      h(
        'p',
        { style: 'margin:12px 0 0' },
        u.hint(
          4,
          () => {
            const T = (x) => cmd(x).split(' ');
            let k = 0,
              a = t.a[0],
              last = '';
            for (const g of u.tried())
              for (const b of t.a) {
                const x = T(g),
                  y = T(b);
                let i = 0;
                while (i < y.length && x[i] === y[i]) i++;
                if (i > k) {
                  k = i;
                  a = b;
                  last = g;
                }
              }
            if (!k) return t.hint || tr`It starts with ${a[0]}.`;
            const y = a.split(' '),
              ok = y.slice(0, k).join(' ');
            return k >= y.length
              ? tr`“${ok}” is the whole command. Take the rest off.`
              : tr`“${ok}” is right so far. The next part starts with ${y[k].slice(0, y[k][0] === '-' ? 2 : 1)}.`;
          },
          () => (cost = 4),
        ),
      ),
    );
    u.slide();
  };
  next();
  u.timer(180, () => u.end((sum * 5) / ts.length, tr('Out of time.\n') + log.join('\n')));
}
