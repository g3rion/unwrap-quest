# Unwrap Quest

**Hide a digital gift behind small games. The person who gets it has to play for it.**

A game key pasted into a chat takes five seconds to unwrap. Here you hide it instead: pick the rewards, the games and the look, and send one link. They open it, play, collect points and unlock what's inside, one reward at a time.

It works for game keys, vouchers, tickets, letters, pictures and any other file or link. It runs in the browser, in English and Polish, with no account, no server and no ads.

**[Open the app](https://g3rion.github.io/unwrap-quest/)** · [What changed](CHANGELOG.md)

| Start | Play | Wait for the day |
| --- | --- | --- |
| ![The start page with two tiles, Creator and Play](images/start.png) | ![The page with the rewards, the points and the games](images/play.png) | ![A countdown in front of cracked glass](images/countdown.png) |

## What you can put together

- **Rewards:** one or several, each with its own target, a message, and a scratch card or a box to open.
- **34 games:** words, music, flags, chess puzzles, sudoku, snake, pairs, reflexes and more. Every game explains itself before the first try and gives up to 100 points. Only the best try counts.
- **21 topics:** films, food, sport, science, myths and others. Tell the app how well they know each one, and narrow some down to a single series, sport or mythology.
- **Ten looks:** birthday, thank you, Christmas, Halloween, for someone you love and more, each with its own landscape behind the page and an opening animation to match.
- **Your own touches:** their name, your messages, songs, pictures and questions.
- **An opening date:** send the gift early, and until the day they see a countdown behind a wall of glass that slowly falls apart.
- **A password,** if the link alone isn't enough.

## Make a gift

1. Open the app and choose **Creator**. A short manual comes first.
2. Go through the six steps. Only the reward itself is required, the rest is filled in.
3. Press **Try it** and play a round yourself.
4. Send it in one of two ways:
   - **Make a link.** A small gift fits into the link itself. One with songs, pictures or files, up to 25 MB, is encrypted in your browser and put online by itself until 90 days after it can be opened. You can take it back earlier.
   - **Make a file.** You get a `.gift` file to send like any other. They open it on the start page under **Play**. This works for gifts of any kind.
5. Press **Save my copy** and keep that file. It lets you change the gift later or on another computer.

Points are kept in the player's browser, so they can take a break and come back on the same device.

## Is it safe?

The gift is made in your browser. A small one never reaches a server. A big one is encrypted first and then kept in an online store at Cloudflare, without the key: that is only in the link. The store sees the size of a gift, when it came and, like any website, the address of the connection. Still, know the limits:

- **Without a password, anyone who has the link or the file can open the gift.** The part of a link after `#` isn't sent to the site, but the chat or mail app you send it with can see it.
- **The games are not a lock.** Somebody technical who has the gift can read the rewards without playing. The same goes for the opening date, which follows the clock on their device.
- **The password is real protection.** The gift is encrypted with AES-256, and nobody can recover a forgotten password. Pick a long one and send it separately.
- **Your own copy shows the rewards** unless you lock it with a password.
- **Songs and files are up to you.** Only share what you are allowed to share.

## Good to know

- Questions and answers in the games are in English. The rest of the app starts in English, and the flags at the top switch it to Polish.
- You need a current browser. The app is tested in Chromium; if something breaks in another browser, please open an issue.
- Clearing the browser's data erases points and gifts that aren't saved as a copy.

## Run your own copy

You need this only if you want to change the app or keep big gifts in a store of your own.

1. Fork this repository.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/docs`. GitHub Pages is free for public repositories.
3. After a minute or two the app is at `https://YOUR-NAME.github.io/unwrap-quest/`.
4. Big gifts need a store, because the one of this site doesn't take gifts from other sites. The folder `store` has one for [Cloudflare Workers](https://developers.cloudflare.com/workers/), and the free plan is enough:
   - In `store/wrangler.jsonc` put the address of your site into `SITES` and remove the `id` of the place for gifts.
   - In the Cloudflare dashboard, create a Worker from your repository with `store` as the root directory.
   - Put the address of the Worker into `src/shared/online.js`, run `npm run build` and commit `docs/`.

Without a store, leave the address in `src/shared/online.js` empty. The creator then makes `.gift` files, or `.keyhunt` files that you upload to `docs/gifts` yourself. Those are encrypted and the key is only in the link, so they can sit in a public repository.

Never upload `.gift` files, your own copies or links to gifts.

## Change the code

Plain JavaScript modules, bundled with esbuild. There is no framework.

```
npm install
npm run build         # docs/ and unwrap-quest-try.html, the whole app in one file that opens from disk
npm run test:unit
npm run test:games    # robots play every game
npm run test:browser  # from the creator to the reward, in both languages
```

The last two need Playwright installed globally. Commit `docs/` together with your change, because the site is served from there.

- `src/creator/`, `src/player/`, `src/shared/`: the creator, the games and what they share.
- **A new game** is a file in `src/player/games/`, an entry in `src/player/games/index.js` and `src/shared/games.js`, an icon in `src/shared/icons.js`, its steps in `src/shared/how.js` and a robot in `test/arcade.js`.
- **Questions** are plain text in `data/questions/`. `[myths]` starts a topic, `[myths/norse]` a part of it, and a `+` before the bracket closes marks entries for people who know the topic very well. In `dive.txt` a ` / ` starts the next depth, and `src/player/kinds.js` lists exact words and the simpler ones they count as.
- **Versions:** the number in `package.json` goes up with every change, `minor` for something new and `patch` for a fix, with a note in `CHANGELOG.md`. A check on pull requests looks after that, and merging makes the tag and the release. New versions open gifts from all the older ones.
- **Looks** are in `src/shared/theme.js`, the landscapes in `src/shared/scene.js` and the colours in `src/style.css`. Every new screen goes through `screen()` in `src/shared/screen.js`, which slides it in. In the creator, `data-key` tells `src/creator/unfold.js` what to unfold, fold up or move.
- **Texts** are English in the code, and the Polish ones are in `src/shared/pl.js`. The unit test finds missing ones.

Polish manual: [INSTRUKCJA.md](INSTRUKCJA.md). Data sources and their licences: [NOTICE.md](NOTICE.md).
