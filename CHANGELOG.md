# Changelog

This file lists the changes that users will notice. It follows [Keep a Changelog][], and versions
follow [Semantic Versioning][].

[Keep a Changelog]: https://keepachangelog.com/en/1.1.0/
[Semantic Versioning]: https://semver.org/spec/v2.0.0.html

## [1.1.0] - 2026-12-29

`pinyin(text)` still gives exactly the same output. Everything new is optional.

### Added

- Options for `pinyin(text, options)`: `tone`, `separator`, `tidy`, `capitalize` and `readings`.
- `pinyin.slugify()` for URL slugs and `pinyin.firstLetters()` for first letters.
- The `chinese_pinyin` command.
- TypeScript types.
- Support for bundlers, so that the package works in browsers and in bundled Node.js programs.
- A [website](https://doctorlai.github.io/chinese_pinyin/) with a converter in 25 languages and the
  documentation. It uses Google Analytics and Google AdSense.

### Changed

- The dictionary moved from `data/pinyin.txt` to `data/pinyin.js`. The entries are the same.
- The package says which Node.js versions it supports: 14 and later.

### Fixed

- Installing the package no longer installs `mocha`, `chai` and their dependencies.
- The README shows the real output of its example.
- `sample.js` runs in a copy of the repository.

## [1.0.5] - 2020-05-25

### Changed

- Shortened the README.

## [1.0.4] - 2018-01-02

### Added

- Tests.

## [1.0.3] - 2018-01-02

### Changed

- Extended the README.

## [1.0.2] - 2017-12-30

### Removed

- The unused dependency `line-by-line`.

## [1.0.1] - 2017-12-30

### Added

- Instructions in the README, and an example in `sample.js`.

## [1.0.0] - 2017-12-30

- First version.

[1.1.0]: https://www.npmjs.com/package/chinese_pinyin/v/1.1.0
[1.0.5]: https://www.npmjs.com/package/chinese_pinyin/v/1.0.5
[1.0.4]: https://www.npmjs.com/package/chinese_pinyin/v/1.0.4
[1.0.3]: https://www.npmjs.com/package/chinese_pinyin/v/1.0.3
[1.0.2]: https://www.npmjs.com/package/chinese_pinyin/v/1.0.2
[1.0.1]: https://www.npmjs.com/package/chinese_pinyin/v/1.0.1
[1.0.0]: https://www.npmjs.com/package/chinese_pinyin/v/1.0.0
