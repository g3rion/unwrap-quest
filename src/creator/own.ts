import type { Block, Entry } from '../shared/types.ts';
import type { Draft } from './draft.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { toggle, refit } from '../shared/unfold.ts';
import { field, check } from './form.ts';
import { drop } from './undo.ts';
import { spot } from './checks.ts';
import { FORMS } from './forms.ts';
// The fields from forms.ts, the list of what is there already, and a switch to use nothing else.
export const hasForm = (id: string) => !!FORMS[id];
export function ownQuestions(id: Block | 'know', st: Draft, touch: () => void) {
  const f = FORMS[id],
    box = h('div', { className: 'own' }),
    // The game about the giver has no ready questions to mix with.
    ready = id !== 'know',
    mine = () => (st.more[id] ||= []) as Entry[],
    keep = () => {
      if (!mine().length) {
        delete st.more[id];
        st.only = st.only.filter((x) => x !== id);
      }
      touch();
    };
  const inputs = f.fields.map(([k, label, small]): [string, HTMLInputElement, string, string] => [
      k,
      h('input', {
        ariaLabel: tr(label),
        autocomplete: 'off',
        onkeydown: (e) => e.key === 'Enter' && (e.preventDefault(), add()),
      }),
      label,
      small,
    ]),
    bad = h('p', { className: 'flaw', role: 'status', hidden: true });
  const add = () => {
    const v = Object.fromEntries(inputs.map(([k, e]) => [k, e.value.trim()])),
      entry = f.read(v) as Entry | false;
    if (!entry) {
      bad.textContent = tr(f.wrong || 'Fill in the fields that aren’t optional.');
      return toggle(bad, true);
    }
    toggle(bad, false);
    if (v.hint) entry.hint = v.hint;
    mine().push(entry);
    inputs.forEach(([, e]) => (e.value = ''));
    keep();
    draw();
    inputs[0][1].focus();
  };
  const rows = h('div'),
    form = h(
      'div',
      { className: 'ownform' },
      ...inputs.map(([, e, label, small]) => field(tr(label), small && tr(small), e)),
    );
  const draw = () =>
    refit(rows, () => {
      const all = (st.more[id] || []) as Entry[];
      rows.replaceChildren(
        ...all.map((e, i) => {
          const [a, b] = f.show(e);
          return h(
            'div',
            { className: 'mine' },
            h('b', { textContent: a }),
            h('span', { className: 'mut', textContent: b }),
            btn(tr('Remove'), () =>
              drop(all, i, a, () => {
                (st.more[id] as Entry[]) = all;
                keep();
                draw();
              }),
            ),
          );
        }),
        all.length && ready
          ? check(tr('Use only my questions here'), st.only.includes(id), (v) => {
              st.only = [...st.only.filter((x) => x !== id), ...(v ? [id] : [])];
              touch();
            })
          : '',
      );
    });
  draw();
  box.append(
    rows,
    form,
    bad,
    h(
      'p',
      { style: 'margin:0' },
      btn(tr('Add'), add, { className: 'main', ariaLabel: tr('Add this question') }),
      ' ',
      ready
        ? h('span', { className: 'mut small', textContent: tr('Yours come up first, mixed with the ready ones.') })
        : '',
    ),
  );
  return spot('more-' + id, box);
}
