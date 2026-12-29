import { type Child, type Props, h, btn } from '../shared/dom.ts';
// Something that draws its own state when it is told to
export type Painted<E = HTMLDivElement> = E & { paint: () => void };
// The names of the fields of T that hold a text or a number
export type Typed<T> = { [K in keyof T]-?: T[K] extends string | number | undefined ? K : never }[keyof T];
export const field = (label: string, small: string | null | undefined, el: Child) =>
  h('label', {}, label, small ? h('small', { textContent: ' ' + small }) : null, el);
export const bind = <T extends object>(
  o: T,
  k: Typed<T>,
  touch: () => void,
  p: Props<'input'> & Props<'textarea'> = {},
  tag: 'input' | 'textarea' = 'input',
) =>
  h(tag as 'input', {
    ...(p as Props<'input'>),
    value: (o[k] ?? '') as string,
    oninput: (e) => {
      o[k] = (
        (e.target as HTMLInputElement).type === 'number'
          ? +(e.target as HTMLInputElement).value
          : (e.target as HTMLInputElement).value
      ) as T[Typed<T>];
      touch();
    },
  });
export const check = (label: string, on: boolean, f: (on: boolean) => void) =>
  h(
    'label',
    { className: 'ck' },
    h('input', { type: 'checkbox', checked: on, onchange: (e) => f((e.target as HTMLInputElement).checked) }),
    h('span', { textContent: label }),
  );
// Something to pick: a picture with a name and a tick in the corner. With `group` only one of the group can be on.
export const tile = (
  key: string,
  label: string,
  picture: Child,
  on: boolean,
  f: (on: boolean) => void,
  group?: string,
) => {
  const e = h(
    'label',
    { className: 'tile' },
    h('input', {
      type: group ? 'radio' : 'checkbox',
      name: group || '',
      checked: on,
      onchange: (x) => f((x.target as HTMLInputElement).checked),
    }),
    picture,
    h('span', { className: 'name', textContent: label }),
  );
  e.dataset.key = key;
  return e;
};
// A button that opens the file dialog. The browser's own field speaks its own language, and after the page is drawn again
// it says that no file is chosen.
export const chooser = (
  text: string,
  label: string | null | undefined,
  take: (files: File[]) => unknown,
  more: Props<'input'> = {},
) => {
  const inp = h('input', {
    type: 'file',
    hidden: true,
    onchange: () => inp.files!.length && take([...inp.files!]),
    ...more,
  });
  return h(
    'span',
    { className: 'chooser' },
    btn(text, () => inp.click(), { ariaLabel: label || text }),
    inp,
  );
};
