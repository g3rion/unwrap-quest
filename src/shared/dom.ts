// Small helpers for building pages without a framework.
export const h = (t, p = {}, ...c) => {
  const e = Object.assign(document.createElement(t), p);
  e.append(...c.filter((x) => x != null));
  return e;
};
export const rnd = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
export const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const btn = (t, f, p = {}) => h('button', { type: 'button', textContent: t, onclick: f, ...p });
// Hands a file to the person: text, or a Blob as it is.
export const save = (name, text, type) => {
  const a = h('a', {
    href: URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type })),
    download: name,
  });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
