// Small helpers for building pages without a framework.
type Tags = HTMLElementTagNameMap;
// What an element can be given: its own properties, with the style as text and numbers wherever text is shown
export type Props<K extends keyof Tags> = Partial<
  Omit<Tags[K], 'style' | 'textContent' | 'value' | 'list' | 'min' | 'max' | 'step'>
> & {
  style?: string;
  textContent?: string | number | null;
  value?: string | number;
  min?: string | number;
  max?: string | number;
  step?: string | number;
};
export type Child = Node | string | number | null | undefined;
export const h = <K extends keyof Tags>(t: K, p: Props<K> = {}, ...c: Child[]): Tags[K] => {
  const e = Object.assign(document.createElement(t), p) as Tags[K];
  e.append(...(c.filter((x) => x != null) as (Node | string)[]));
  return e;
};
export const rnd = (n: number) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
export const shuffle = <T>(a: T[]): T[] => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const btn = (
  t: string | number,
  f: ((this: GlobalEventHandlers, e: PointerEvent) => unknown) | null,
  p: Props<'button'> = {},
) => h('button', { type: 'button', textContent: t, onclick: f, ...p });
// Hands a file to the person: text, or a Blob as it is.
export const save = (name: string, text: string | Blob, type?: string) => {
  const a = h('a', {
    href: URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type })),
    download: name,
  });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
