# Your own copy and changes to the code

## Run your own copy

You need this only if you want to change the app or keep big gifts in a store of your own.

1. Fork this repository.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, then `main` and `/docs`. GitHub Pages is free for public repositories.
3. After a minute or two the app is at `https://YOUR-NAME.github.io/unwrap-quest/`.
4. Big gifts need a store, because the one of this site doesn't take gifts from other sites. The folder `store` has one for [Cloudflare Workers](https://developers.cloudflare.com/workers/), and the free plan is enough:
   - In `store/wrangler.jsonc` put the address of your site into `SITES` and take out the line with `kv_namespaces`.
   - In the Cloudflare dashboard, create a Worker from your repository with `store` as the root directory.
   - Put the address of the Worker into `src/shared/online.ts`, run `npm run build` and commit `docs/`.

Without a store, leave the address in `src/shared/online.ts` empty. The creator then makes `.gift` files, or `.keyhunt` files that you upload to `docs/gifts` yourself. Those are encrypted and the key is only in the link, so they can sit in a public repository.

Never upload `.gift` files, your own copies or links to gifts.

## Change the code

TypeScript modules, bundled with esbuild. There is no framework. esbuild only takes the types off, and `npm run types` checks them. The tests are plain JavaScript.

```
npm install
npm run build         # docs/ and unwrap-quest-try.html, the whole app in one file that opens from disk
npm run types         # the types in src/ and store/, nothing is written
npm run test:unit
npm run test:games    # robots play every game
npm run test:browser  # from the creator to the reward, in both languages
npm run pictures      # the pictures in README.md
```

The last two need Playwright installed globally. They run in Chromium, or in the browser you name: `BROWSER=firefox npm run test:browser`, `BROWSER=webkit` for the engine of Safari. Pull requests run all three. Commit `docs/` together with your change, because the site is served from there.

- `src/creator/`, `src/player/`, `src/shared/`: the creator, the games and what they share.
- **A new game** is a file in `src/player/games/`, an entry in `src/player/games/index.ts` and `src/shared/games.ts`, an icon in `src/shared/icons.ts`, its steps in `src/shared/how.ts` and a robot in `test/arcade.js`.
- **Questions** are plain text in `data/questions/`. `[myths]` starts a topic, `[myths/norse]` a part of it, and a `+` before the bracket closes marks entries for people who know the topic very well. In `dive.txt` a ` / ` starts the next depth, and `src/player/kinds.ts` lists exact words and the simpler ones they count as. The Polish ones are in `data/questions/pl/`, in the same format, but written for Polish players and not translated. `ready()` in `src/shared/content.ts` loads them only for gifts that need them. The two word lists and the flags are the biggest files. `load()` in `src/player/state.ts` brings them once the games are on the screen, and a game that starts earlier waits for them.
- **Versions:** the number in `package.json` goes up with every change, `patch` for fixes and improvements and `minor` for big additions, with a note in `CHANGELOG.md`. A check on pull requests looks after that, and merging makes the tag and the release. New versions open gifts from all the older ones.
- **Looks** are in `src/shared/theme.ts`, the landscapes in `src/shared/scene.ts` and the colours in `src/style.css`. Every new screen goes through `screen()` in `src/shared/screen.ts`, which slides it in. On pages that are drawn anew, `data-key` tells `src/shared/unfold.ts` what to unfold, fold up or move.
- **The small games in the landscape** are in `src/player/toys/`, one file per look. `engine.ts` has what they share: the time in steps of 1/120 s, the hand that throws, sleeping and waking up. `index.ts` says which one belongs to which look and which things of the landscape it draws itself. Five hits count, see `hit()` in `src/player/state.ts`. A game needs `resume(n)`, which shows it as it was after `n` hits, and a robot in `test/toys.js`.
- **The start page** has its picture in `src/start/`: `season.ts` says what the date and the hour look like, `valley.ts`, `heap.ts`, `stars.ts`, `city.ts`, `sea.ts`, `room.ts`, `factory.ts` and `pond.ts` are the scenes, and `shapes.ts` holds the star pictures. The glass in front of a gift with an opening date shows the same scenes. Add `?look=halloween,night,valley` to the address to see a certain one.
- **Mistakes in the creator:** `basics()` and `extras()` in `src/creator/draft.ts` list them, and `src/creator/checks.ts` shows them at the fields marked with `spot()`.
- **The short way** in the creator is `src/creator/minute.ts`, on top of the same draft. `src/creator/time.ts` turns minutes into points, with the length of each game in `MINUTES` in `src/shared/games.ts`.
- **The map** is in `src/player/map.ts`, with borders in `data/geo.json` and cities in `data/cities.txt`.
- **Gifts for children:** `KIDS` in `src/creator/sets.ts` lists their games, `forChild()` in `src/creator/draft.ts` sets the rest, and the questions are in the `[kids]` parts of `data/questions`.
- **Fields for own questions** are described in `src/creator/forms.ts`, one entry per game.
- **Texts** are English in the code, and the Polish ones are in `src/shared/pl.ts`. The unit test finds missing ones.
