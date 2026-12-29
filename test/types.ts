// Checked by "npm run typecheck". It is never executed.
import pinyin = require("../index");

const text: string = pinyin("你好");
const options: pinyin.Options = {
  tone: "mark",
  separator: "-",
  tidy: true,
  capitalize: true,
  readings: { 重要: "zhong4 yao4" },
};
const slug: string = pinyin.slugify(text, { readings: { 重: "zhong4" } });
const letters: string = pinyin.firstLetters(text, options);

export const results: string[] = [pinyin(text, options), slug, letters];

// @ts-expect-error The text is required.
pinyin();
// @ts-expect-error Unknown tone.
pinyin("你好", { tone: "loud" });
// @ts-expect-error Unknown option.
pinyin("你好", { tones: "mark" });
// @ts-expect-error Slugs have no tones.
pinyin.slugify("你好", { tone: "mark" });
