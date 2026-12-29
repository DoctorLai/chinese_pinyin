# Contributing

Bug reports, ideas and pull requests are welcome. For a larger change, please open an issue first, so
that we can agree on the direction before you spend time on it. Everyone who takes part follows the
[code of conduct](CODE_OF_CONDUCT.md).

## Getting started

The development tools need Node.js 22.13 or later. [`.nvmrc`](.nvmrc) has the version that CI uses, so
`nvm use` selects it.

```sh
git clone https://github.com/DoctorLai/chinese_pinyin.git
cd chinese_pinyin
npm install
npm run check
```

## Commands

| Command              | Effect                                                                     |
| -------------------- | -------------------------------------------------------------------------- |
| `npm run check`      | Runs all the checks below, like CI. Run it before you open a pull request. |
| `npm run ci`         | Installs the exact dependencies of the lockfile, then runs `check`.        |
| `npm test`           | Runs the tests.                                                            |
| `npm run test:watch` | Runs the tests again after every change.                                   |
| `npm run coverage`   | Runs the tests and fails if they cover less than 80% of the code.          |
| `npm run format`     | Formats all files with Prettier. `format:check` only checks them.          |
| `npm run lint`       | Looks for mistakes with ESLint. `lint:fix` also fixes some of them.        |
| `npm run typecheck`  | Checks the TypeScript types.                                               |
| `npm run build`      | Builds the website into `_site/`.                                          |
| `npm run dev`        | Builds the website and serves it on your computer.                         |
| `npm run smoke`      | Tries the package without any test tools, for old Node.js versions.        |

## Where things are

| Path                                      | Content                                                         |
| ----------------------------------------- | --------------------------------------------------------------- |
| [`index.js`](index.js)                    | The library, with its types in [`index.d.ts`](index.d.ts)       |
| [`lib/`](lib)                             | The dictionary lookup, the tones and the command                |
| [`data/pinyin.js`](data/pinyin.js)        | The dictionary                                                  |
| [`site/`](site)                           | The website, with its translations in [`site/lang/`](site/lang) |
| [`scripts/`](scripts)                     | The build of the website and helpers for CI                     |
| [`test/`](test)                           | The tests, including one that runs the examples in the README   |
| [`.github/workflows/`](.github/workflows) | CI, and the deployment of the website                           |

## Rules for changes

- `pinyin(text)` without options must keep giving the same output, because people store it in URLs,
  file names and databases. New behaviour needs an option.
- The package has no dependencies, and it works in browsers. Please keep it that way.
- The code in `index.js`, `lib/`, `data/` and `bin/` runs on Node.js 14 and later. ESLint rejects
  newer syntax, and CI tries the package on the old versions.

## Changing the dictionary

Every line of `data/pinyin.js` holds a character and its readings, separated by commas:

```text
好hao3,hao4
绿lv4
```

- A reading is written in lowercase letters and ends with a tone from 1 to 5. The 5 is the neutral
  tone.
- `ü` is written as `v`.
- Only the first reading is used. Changing it changes the output for everyone, so that needs a new
  major version. Adding a missing character is always welcome.

## Adding or improving a translation

The website has a file for every language in `site/lang/`, and native speakers can surely improve some of
them. To add a language, copy `en.json`, translate the values and add the language to
[`site/languages.mjs`](site/languages.mjs). The tests check that no message is missing.

## Changing the website

The build makes a page for every language from [`site/converter.html`](site/converter.html), and the
documentation and the privacy notice from `README.md` and `PRIVACY.md`.

[`site/config.json`](site/config.json) has the address and the keywords of the website. It also turns
Google Analytics and Google AdSense on or off, and has the AdSense client ID. If you turn one off, its
notice disappears from the footer. Please update `PRIVACY.md` as well.

## Pull requests

Create a branch, commit your changes and open a pull request against `main`. CI runs the checks and
comments with the coverage. If users will notice your change, add it to the
[changelog](CHANGELOG.md).

## Releasing a version

This is for maintainers.

1. In a pull request, set the new version with `npm version <version> --no-git-tag-version` and
   describe it in `CHANGELOG.md`.
2. Merge the pull request. This also deploys the website.
3. On an up-to-date `main`, run `npm publish`. It runs all checks first.
4. Create a GitHub release with the tag `v<version>`.
