import type { Ui } from '../play.ts';
import { tr } from '../../shared/i18n.ts';
import { h } from '../../shared/dom.ts';
import { P, draw, fitting } from '../state.ts';
import { cmd } from '../match.ts';

export default function shell(u: Ui) {
  const ts = draw('shell', 5, fitting('shell', 'shell', 5)),
    PAY = u.by([20, 17, 13], [20, 14], [20]);
  let i = 0,
    sum = 0,
    tries: number,
    cost: number;
  const log: string[] = [],
    BIN = new Set([
      ...P.shell.flatMap((t) => t.a.map((a) => cmd(a).split(' ')[0])),
      ...P.dive.filter((p) => /linux command/i.test(p.q)).flatMap((p) => p.t.flat(2)),
      ...'dir vi pico rename del copy move md type egrep fgrep pgrep pkill killall ipconfig pidstat find locate head stat groups rmdir unlink install su w who logname info help netcat nc telnet sftp nohup exec bash sh zsh'.split(
        ' ',
      ),
    ]);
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
        textContent: tr`Task ${i} of ${ts.length}. Tries for each: ${PAY.length}. Capitals and spaces count here.`,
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
        // Phones like to join two dashes.
        const g = typed.replace(/—/g, '--');
        if (t.a.some((a) => cmd(a) === cmd(g))) {
          {
            const v = PAY[tries] - cost;
            sum += v;
            u.add((v * 5) / ts.length, (20 * 5) / ts.length);
          }
          log.push(`${t.q}: ${t.a[0]}`);
          u.say(tr('Correct.'), 'ok');
          next();
        } else if (!BIN.has(cmd(g).split(' ')[0]))
          u.say(tr`bash: ${g.trim().split(/\s+/)[0]}: command not found. That was free.`, 'bad');
        else if (++tries >= PAY.length) {
          u.add(0, 20);
          log.push(tr`${t.q}: ${t.a[0]} (missed)`);
          u.say(tr`It was: ${t.a[0]}`, 'bad');
          next();
        } else u.say(tr`bash: ${g.split(' ')[0]}: not what I wanted. Try again.`, 'bad');
      }),
      h(
        'p',
        { style: 'margin:12px 0 0' },
        u.hint(
          4,
          () => {
            const T = (x: string) => cmd(x).split(' ');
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
