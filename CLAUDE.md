# Working on this repository

- English is the main language, Polish comes second. README, CHANGELOG, releases, commit messages, pull requests and comments in the code are in English. The app starts in English, and its texts are written in English first, with the Polish ones in `src/shared/pl.ts`.
- Every change to the app gets a version of its own, in the same pull request:
  1. The size of the change decides. `npm version patch --no-git-tag-version` (0.4 to 0.4.1) for fixes and for making something that exists better, even with something new in it. `minor` (0.4 to 0.5) for big additions, such as a set of new games or a large new feature. 1.0 only when the owner says so.
  2. A section `## 0.2` on top of `CHANGELOG.md`, in words a user understands.
  3. `npm run build`, and commit `docs/` with it. The start page shows the number.
- The code in `src/` and `store/` is TypeScript, the tests are JavaScript. `npm run types` must find nothing.
- After the merge, `.github/workflows/release.yml` makes the tag and the release. Don't tag by hand.
- A new version must open every gift that was ever sent. `test/sent-*.json` holds gifts from older versions: never change or regenerate them. If the format grows, add a new file for the new version. Don't rename or remove ids of games, topics, parts of topics or themes.
- Never commit gifts (`.gift`), creators' copies, keys or recordings.
- `README.md` and `CHANGELOG.md` are read by people who get gifts, so they don't tell what only the giver's manual tells.
- Tests and structure: see `CONTRIBUTING.md`.
- Style of README, CHANGELOG and pull requests: like https://github.com/g3rion/trackrill-krillion-tracker. Plain and concrete, "you", no slogans. A pull request is titled `0.4.1: what is new, what is fixed`, starts with one sentence, then has short bold parts (by place in the app, **Fixed**) with bullets, and ends with **Checked**, which also says what wasn't checked. A changelog section starts with one sentence, then has `### New`, `### Changed` and `### Fixed`, with bullets that begin with the thing in bold.
