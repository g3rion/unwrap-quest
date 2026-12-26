// Both pages in one file that opens from the disk. #create is the creator, anything else is the player and the start page.
if (location.hash === '#create') {
  addEventListener('hashchange', () => location.reload());
  import('./creator.js');
} else import('./player.js');
