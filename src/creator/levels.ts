import type { Painted } from './form.ts';
import type { Draft } from './draft.ts';
import type { GameId, Level } from '../shared/types.ts';
import { tr } from '../shared/i18n.ts';
import { h, btn } from '../shared/dom.ts';
import { GROUPS, face } from '../shared/games.ts';
import { gameIcon } from '../shared/icons.ts';
import { LEVELS, CHANGES } from '../shared/levels.ts';
import { toggle } from '../shared/unfold.ts';
import { picked } from './draft.ts';
// How hard the games are: all of them, a group, or each one. st.level is for all, and st.levels holds the exceptions.
export function levels(st: Draft, changed: () => void) {
  const of = (id: GameId) => st.levels[id] || st.level,
    give = (ids: GameId[], l: Level) => {
      for (const id of ids) {
        if (l === st.level) delete st.levels[id];
        else st.levels[id] = l;
      }
      box.paint();
      changed();
    };
  // Three buttons, one of them pressed. None is when the games in it differ.
  const three = (label: string, now: () => string, pick: (l: Level) => void) => {
    const all = Object.entries(LEVELS()).map(([l, name]) => {
        const b = btn(name, () => pick(l as Level));
        b.dataset.level = l;
        return b;
      }),
      e = h('div', { className: 'trio', role: 'group', ariaLabel: label }, ...all) as Painted;
    e.paint = () => {
      const l = now();
      all.forEach((b) => b.setAttribute('aria-pressed', b.dataset.level === l));
      e.dataset.now = l || '';
    };
    return e;
  };
  const same = (ids: GameId[]) => {
    const l = new Set(ids.map(of));
    return l.size === 1 ? [...l][0] : '';
  };
  const rows: { paint?: () => void }[] = [],
    open = new Set<string>();
  const row = (cls: string, name: Node, what: Node, control: Node) => {
    const e = h('div', { className: 'level ' + cls }, name, what, control) as Partial<Painted> &
      HTMLElement & { game?: GameId; control?: Painted };
    rows.push(e);
    return e;
  };
  const on = () => picked(st),
    all = three(
      tr`${tr('All games')}: how hard`,
      () => same(on()) || (on().length ? '' : st.level),
      (l) => {
        st.level = l;
        st.levels = {};
        box.paint();
        changed();
      },
    );
  const groups = (Object.entries(GROUPS) as [string, [string, GameId[]]][]).map(([g, [name, ids]]) => {
    const mine = () => ids.filter((id) => on().includes(id)),
      control = three(
        tr`${tr(name)}: how hard`,
        () => same(mine()),
        (l) => give(ids, l),
      ),
      games = ids.map((id) => {
        const c = three(
            tr`${tr(face(id, st)[0])}: how hard`,
            () => of(id),
            (l) => give([id], l),
          ),
          e = row(
            'one',
            h('b', {}, gameIcon(id, st), ' ' + tr(face(id, st)[0])),
            h('span', { className: 'mut small', textContent: tr(CHANGES[id]) }),
            c,
          );
        e.game = id;
        e.control = c;
        return e;
      }),
      list = h('div', { className: 'level-games', hidden: true }, ...games),
      mixed = h('span', { className: 'mut small' }),
      fold = btn(
        tr(name),
        () => {
          open.has(g) ? open.delete(g) : open.add(g);
          fold.setAttribute('aria-expanded', open.has(g));
          toggle(list, open.has(g));
        },
        { className: 'fold', ariaLabel: tr`${tr(name)}, game by game` },
      );
    fold.setAttribute('aria-expanded', false);
    const head = row('group', fold, mixed, control);
    head.paint = () => {
      const m = mine();
      head.hidden = !m.length;
      if (!m.length) list.hidden = true;
      else if (open.has(g)) list.hidden = false;
      mixed.textContent = same(m) ? '' : tr('mixed');
      control.paint();
      games.forEach((e) => {
        e.hidden = !m.includes(e.game!);
        e.control!.paint();
      });
    };
    return h('div', {}, head, list);
  });
  const box = h(
    'div',
    { className: 'levels' },
    h('p', {
      className: 'mut small',
      textContent: tr(
        'For all of them, for a group, or for each game. On hard, the questions are for connoisseurs, there is less time and mistakes cost more.',
      ),
    }),
    row('all', h('b', { textContent: tr('All games') }), h('span'), all),
    ...groups,
  ) as Painted;
  box.paint = () => {
    all.paint();
    rows.forEach((e) => e.paint?.());
  };
  box.paint();
  return box;
}
