import { tr } from './i18n.ts';
import { h } from './dom.ts';
import { version } from '../../package.json';
// Problems go to GitHub, where anybody can read them, so the link of the gift must stay out. Nothing is sent from here:
// the form opens filled in, and they send it themselves.
const PLACE = 'https://github.com/g3rion/unwrap-quest/issues/new';
// `error` is what went wrong, when the page knows it.
export const report = (error = '') =>
  h('a', {
    className: 'small mut report',
    target: '_blank',
    rel: 'noopener noreferrer',
    textContent: tr('Report a problem'),
    title: tr('Opens a form on GitHub. You need an account there.'),
    href: `${PLACE}?${new URLSearchParams({
      body: `**What happened?**\n\n\n**What did you expect?**\n\n\n---\nPlease leave out the link of your gift: everybody can read this page.\n\nVersion ${version}, ${navigator.userAgent}${error && `\n${error}`}`,
    })}`,
  });
