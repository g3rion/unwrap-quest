// Browsers and GitHub Pages keep pages for a while, so somebody could get last week's creator with today's games.
// The files carry the build in their address (see build.mjs). The page itself asks here if it is the newest one.
const build = document.body.dataset.build;
const KEY = 'keyhunt-build ' + location.pathname; // each page is kept on its own
const newer = async () => {
  if (!build || !/^http/.test(location.protocol)) return '';
  try {
    const now = (await (await fetch('./version.json', { cache: 'no-store' })).json()).build;
    return now !== build ? now : '';
  } catch (e) {
    return ''; // no network, or an old copy of the site
  }
};
// Loads the page again, past everything the browser has kept. Once for each build, so it can never go round in circles.
export async function refresh() {
  const now = await newer();
  try {
    if (!now || sessionStorage.getItem(KEY) === now) return;
    sessionStorage.setItem(KEY, now);
    await fetch(location.href.split('#')[0], { cache: 'reload' });
  } catch (e) {
    return;
  }
  location.reload();
}
// `f` runs when somebody comes back to a page that was left open and there is a new version by now.
export const outdated = (f: () => void) =>
  document.addEventListener('visibilitychange', async () => {
    if (!document.hidden && (await newer())) f();
  });
