# chinese_pinyin

[![CI](https://github.com/DoctorLai/chinese_pinyin/actions/workflows/ci.yaml/badge.svg?branch=main)](https://github.com/DoctorLai/chinese_pinyin/actions/workflows/ci.yaml)
[![Deploy](https://github.com/DoctorLai/chinese_pinyin/actions/workflows/deploy.yaml/badge.svg?branch=main)](https://github.com/DoctorLai/chinese_pinyin/actions/workflows/deploy.yaml)
[![npm version](https://img.shields.io/npm/v/chinese_pinyin?logo=npm)](https://www.npmjs.com/package/chinese_pinyin)
[![npm downloads](https://img.shields.io/npm/dm/chinese_pinyin)](https://www.npmjs.com/package/chinese_pinyin)
[![Node.js version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FDoctorLai%2Fchinese_pinyin%2Fmain%2Fpackage.json&query=%24.engines.node&label=node&logo=nodedotjs&color=5fa04e)](package.json)
[![License](https://img.shields.io/github/license/DoctorLai/chinese_pinyin)](LICENSE)
[![Privacy policy](https://img.shields.io/badge/privacy-policy-blue)](PRIVACY.md)
[![Code style: Prettier](https://img.shields.io/badge/code_style-prettier-ff69b4?logo=prettier)](https://prettier.io)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)](CONTRIBUTING.md)

<details>
<summary>Repository activity and languages</summary>

[![Top language](https://img.shields.io/github/languages/top/DoctorLai/chinese_pinyin)](https://github.com/DoctorLai/chinese_pinyin)
[![JavaScript](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2FDoctorLai%2Fchinese_pinyin%2Fbadges%2Fjavascript.json)](https://github.com/DoctorLai/chinese_pinyin/tree/badges)
[![Repo size](https://img.shields.io/github/repo-size/DoctorLai/chinese_pinyin)](https://github.com/DoctorLai/chinese_pinyin)
[![Last commit](https://img.shields.io/github/last-commit/DoctorLai/chinese_pinyin)](https://github.com/DoctorLai/chinese_pinyin/commits/main)
[![Commit activity](https://img.shields.io/github/commit-activity/y/DoctorLai/chinese_pinyin)](https://github.com/DoctorLai/chinese_pinyin/graphs/commit-activity)
[![Open issues](https://img.shields.io/github/issues/DoctorLai/chinese_pinyin)](https://github.com/DoctorLai/chinese_pinyin/issues)
[![Open pull requests](https://img.shields.io/github/issues-pr/DoctorLai/chinese_pinyin)](https://github.com/DoctorLai/chinese_pinyin/pulls)
[![Stars](https://img.shields.io/github/stars/DoctorLai/chinese_pinyin)](https://github.com/DoctorLai/chinese_pinyin)
[![Watchers](https://img.shields.io/github/watchers/DoctorLai/chinese_pinyin)](https://github.com/DoctorLai/chinese_pinyin)
[![Forks](https://img.shields.io/github/forks/DoctorLai/chinese_pinyin)](https://github.com/DoctorLai/chinese_pinyin/forks)

</details>

Converts Chinese text to Pinyin in Node.js, the browser or the terminal.

```js
const pinyin = require("chinese_pinyin");

pinyin("你好，世界"); // "ni hao ，shi jie"
pinyin("你好，世界", { tone: "mark", tidy: true }); // "nǐ hǎo，shì jiè"
pinyin.slugify("你好，世界！"); // "ni-hao-shi-jie"
```

[Try it in your browser](https://doctorlai.github.io/chinese_pinyin/) |
[简体中文](https://doctorlai.github.io/chinese_pinyin/zh-CN/) |
[繁體中文](https://doctorlai.github.io/chinese_pinyin/zh-TW/) |
[Documentation](https://doctorlai.github.io/chinese_pinyin/docs.html) |
[Ask DeepWiki](https://deepwiki.com/DoctorLai/chinese_pinyin)

- Knows over 20,000 characters, simplified and traditional. They include all 3,500 common characters
  of the official [Table of General Standard Chinese Characters][table].
- Writes tones as marks or numbers, or leaves them out.
- Makes URL slugs and first letters, for links and search.
- Has no dependencies and works offline.
- Comes with TypeScript types and a command.

[table]: https://en.wikipedia.org/wiki/Table_of_General_Standard_Chinese_Characters

## Installation

```sh
npm install chinese_pinyin
```

It needs Node.js 14 or later.

## Usage

Load the package with `require`, as above, or with `import`:

```js
import pinyin, { firstLetters, slugify } from "chinese_pinyin";
```

### pinyin(text, options)

Converts the Chinese characters in a text and keeps everything else.

| Option       | Default  | Effect                                                                                                                           |
| ------------ | -------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `tone`       | `"none"` | How to write tones: `"none"` for `ni hao`, `"mark"` for `nǐ hǎo` or `"number"` for `ni3 hao3`. The number 5 is the neutral tone. |
| `separator`  | `" "`    | The text to put after a syllable.                                                                                                |
| `tidy`       | `false`  | Leaves out separators before punctuation and spaces, and adds them between a syllable and the word or number in front of it.     |
| `capitalize` | `false`  | Starts every syllable with a capital letter.                                                                                     |
| `readings`   | `{}`     | [Readings to use instead of the dictionary's](#limits), by character or phrase. Tones are optional.                              |

```js
const address = "北京市朝阳区建国路1号";

pinyin(address); // "bei jing shi chao yang qu jian guo lu 1hao"
pinyin(address, { tidy: true }); // "bei jing shi chao yang qu jian guo lu 1 hao"
pinyin("北京", { separator: "", capitalize: true }); // "BeiJing"
pinyin("绿茶", { tone: "number" }); // "lv4 cha2"
pinyin("绿茶", { tone: "mark" }); // "lǜ chá"
```

### pinyin.slugify(text, options)

Makes a URL slug of lowercase ASCII letters, digits and hyphens. Accepts the `readings` option.

```js
pinyin.slugify("Hello, 世界 2026"); // "hello-shi-jie-2026"
```

### pinyin.firstLetters(text, options)

Replaces every Chinese character with the first letter of its Pinyin, for example to search in a list
of names. Accepts the `readings` option.

```js
pinyin.firstLetters("中国人"); // "zgr"
```

### Command line

```console
$ npx chinese_pinyin 你好，世界
ni hao ，shi jie
$ npx chinese_pinyin --tone mark --tidy 你好，世界
nǐ hǎo，shì jiè
$ echo 你好，世界 | npx chinese_pinyin --slug
ni-hao-shi-jie
```

Without text, it converts standard input line by line. `npx chinese_pinyin --help` lists all options.

### Browsers

The package uses nothing that is specific to Node.js, so bundlers such as Vite, webpack and esbuild
can include it in a web page. It adds about 95 KB after compression, nearly all of it dictionary.

## Limits

Every character has one fixed reading, whatever the words around it. Characters with several readings
can come out wrong, and the `readings` option corrects them:

```js
pinyin("觉得重要"); // "jiao de chong yao"

const readings = { 觉得: "jue2 de5", 重要: "zhong4 yao4" };
pinyin("觉得重要", { readings }); // "jue de zhong yao"
pinyin("觉得重要", { readings, tone: "mark" }); // "jué de zhòng yào"
```

If you need readings that depend on the context, a larger library that recognises words, such as
[pinyin-pro](https://www.npmjs.com/package/pinyin-pro), is a better choice.

Without tone marks, `ü` is written as `v`, so 绿 becomes `lv`. Characters that are not in the
dictionary stay as they are.

## Development

```sh
npm install
npm run check
```

`npm run check` runs everything that CI runs: formatting, linting, types, tests with a minimum
coverage, the build of the website and a smoke test. [CONTRIBUTING.md](CONTRIBUTING.md) lists the
other commands and explains how to change the dictionary or add a translation.

## More

- [CHANGELOG.md](CHANGELOG.md): what changed in each version
- [SUPPORT.md](SUPPORT.md): where to ask questions, and how to support the project
- [SECURITY.md](SECURITY.md): how to report a vulnerability
- [PRIVACY.md](PRIVACY.md): what the package and the website do with your data
- [Online tool](https://justyy.com/archives/3450) with an API by the same author, in Chinese

## License

[MIT](LICENSE)
