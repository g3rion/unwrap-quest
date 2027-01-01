import type { Painted } from './form.ts';
import type { Draft } from './draft.ts';
import { tr, getLang } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { picked, basics, extras } from './draft.ts';
import { inWords } from './time.ts';
// A last look before the gift goes out: what they will get and see, with a way to each step. `at` is the step.
// A row is `ok`, `bad` when it stops the gift, or `hint` for what is fine too but may have been forgotten.
type Row = { state: 'ok' | 'bad' | 'hint'; at?: number; text: string };
export function rows(st: Draft): Row[] {
  const flaws = [...basics(st), ...extras(st)].filter((x) => !x.aside).length,
    who = st.who.trim(),
    from = st.from.trim(),
    n = st.rewards.length,
    games = picked(st).length,
    date = st.openAt && new Date(st.openAt);
  return [
    flaws
      ? {
          state: 'bad',
          text: flaws === 1 ? tr('One thing has to be fixed first') : tr`${flaws} things have to be fixed first`,
        }
      : { state: 'ok', at: 0, text: n === 1 ? tr('One reward, filled in') : tr`Rewards: ${n}, all filled in` },
    who
      ? { state: 'ok', at: 1, text: tr`It greets them by name: ${who}` }
      : { state: 'hint', at: 1, text: tr('No name yet, so it greets nobody') },
    from
      ? { state: 'ok', at: 1, text: tr`They see who it’s from: ${from}` }
      : { state: 'hint', at: 1, text: tr('It isn’t signed. A link from nobody can look like spam') },
    { state: games ? 'ok' : 'bad', at: 2, text: tr`Games: ${games}. ${inWords(st)} of play` },
    {
      state: st.door ? 'ok' : 'hint',
      at: 4,
      text: {
        password: tr('The link needs your password'),
        ask: tr('The link needs the answer to your question'),
        pin: tr('The link needs your PIN'),
        '': tr('Anybody with the link can open it'),
      }[st.door],
    },
    {
      state: 'ok',
      at: 4,
      text:
        (date as Date) > (Date.now() as unknown as Date)
          ? tr`It opens on ${(date as Date).toLocaleString(getLang(), { dateStyle: 'long', timeStyle: 'short' })}`
          : tr('They can play at once'),
    },
    st.tried
      ? { state: 'ok', text: tr('You have tried it yourself') }
      : { state: 'hint', text: tr('You haven’t tried it yet. One round is enough') },
  ];
}
// `go` opens a step, `fix` leads to the first mistake and `play` starts the gift for a try.
export function overview(
  st: Draft,
  { go, fix, play }: { go: (step: number) => void; fix: () => void; play: (e: PointerEvent) => void },
) {
  const list = h('ul', { className: 'overview' }) as Painted<HTMLUListElement>;
  list.paint = () =>
    list.replaceChildren(
      ...rows(st).map(({ state, at, text }) =>
        h(
          'li',
          { className: state },
          h('i', { ariaHidden: 'true', textContent: { ok: '✓', hint: '?', bad: '!' }[state] }),
          h('span', { textContent: text }),
          state === 'bad' && at === undefined
            ? btn(tr('Show me'), fix, { className: 'quiet' })
            : at === undefined
              ? state === 'hint'
                ? btn(tr('Try it'), play, { className: 'quiet', ariaLabel: tr('Try the gift') })
                : ''
              : btn(state === 'hint' ? tr('Add') : tr('Change'), () => go(at), {
                  className: 'quiet',
                  ariaLabel: `${state === 'hint' ? tr('Add') : tr('Change')}: ${text}`,
                }),
        ),
      ),
    );
  list.paint();
  return list;
}
