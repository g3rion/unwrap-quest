import { tr } from '../shared/i18n.js';
import { h, btn } from '../shared/dom.js';
// The short way to a gift: what, for whom, in what look and for how long. Everything else is filled in already.
export function minute({ inside, name, child, looks, time, language, manual, make, all, samples, tools, beside }) {
  const ask = (title, ...c) => h('section', { className: 'step0 ask' }, h('h2', { textContent: title }), ...c);
  return [
    beside,
    h(
      'div',
      { className: 'minute' },
      h(
        'div',
        { className: 'top maker' },
        h('h1', { textContent: tr('A gift in a minute') }),
        h('div', { className: 'row' }, ...tools, btn(tr('Manual'), manual, { className: 'quiet' }), language),
      ),
      h('p', {
        className: 'intro',
        textContent: tr('Answer four questions, and the gift is ready to send. You can change everything afterwards.'),
      }),
      samples,
      ask(tr('What are you giving?'), ...inside),
      ask(tr('Who is it for?'), name, child),
      ask(tr('What should it look like?'), looks),
      ask(tr('How long should they play?'), time),
      h('p', { id: 'out', className: 'msg', role: 'status' }),
      h(
        'div',
        { className: 'row walk' },
        btn(tr('Set everything myself'), all, { className: 'quiet skip' }),
        btn(tr('My gift is ready'), make, { className: 'main' }),
      ),
    ),
  ];
}
