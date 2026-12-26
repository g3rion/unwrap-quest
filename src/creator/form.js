import { h } from '../shared/dom.js';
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
export const save = (name, text, type) => {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
