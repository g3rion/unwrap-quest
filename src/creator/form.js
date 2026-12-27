import { h, btn } from '../shared/dom.js';
export const field = (label, small, el) =>
  h('label', {}, label, small ? h('small', { textContent: ' ' + small }) : null, el);
export const bind = (o, k, touch, p = {}, tag = 'input') =>
  h(tag, {
    ...p,
    value: o[k] ?? '',
    oninput: (e) => {
      o[k] = e.target.type === 'number' ? +e.target.value : e.target.value;
      touch();
    },
  });
export const check = (label, on, f) =>
  h(
    'label',
    { className: 'ck' },
    h('input', { type: 'checkbox', checked: on, onchange: (e) => f(e.target.checked) }),
    h('span', { textContent: label }),
  );
// Something to pick: a picture with a name and a tick in the corner. With `group` only one of the group can be on.
export const tile = (key, label, picture, on, f, group) => {
  const e = h(
    'label',
    { className: 'tile' },
    h('input', {
      type: group ? 'radio' : 'checkbox',
      name: group || '',
      checked: on,
      onchange: (x) => f(x.target.checked),
    }),
    picture,
    h('span', { className: 'name', textContent: label }),
  );
  e.dataset.key = key;
  return e;
};
// A button that opens the file dialog. The browser's own field speaks its own language, and after the page is drawn again
// it says that no file is chosen.
export const chooser = (text, label, take, more = {}) => {
  const inp = h('input', {
    type: 'file',
    hidden: true,
    onchange: () => inp.files.length && take([...inp.files]),
    ...more,
  });
  return h(
    'span',
    { className: 'chooser' },
    btn(text, () => inp.click(), { ariaLabel: label || text }),
    inp,
  );
};
export const save = (name, text, type) => {
  const a = h('a', {
    href: URL.createObjectURL(new Blob([text], { type })),
    download: name,
  });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
