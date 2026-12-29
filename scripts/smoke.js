"use strict";

// Checks the package on Node.js versions that are too old for the test tools.
const assert = require("assert");
const { execFileSync } = require("child_process");
const path = require("path");

const pinyin = require("..");

const cli = path.join(__dirname, "..", "bin", "chinese_pinyin.js");
const run = (args, input) =>
  execFileSync(process.execPath, [cli, ...args], { encoding: "utf8", input });

assert.strictEqual(pinyin("你好，我是 @aaa"), "ni hao ，wo shi  @aaa");
assert.strictEqual(
  pinyin("绿茶1号，重要", {
    tone: "mark",
    tidy: true,
    readings: { 重要: "zhong4 yao4" },
  }),
  "lǜ chá 1 hào，zhòng yào",
);
assert.strictEqual(pinyin.slugify("你好，世界！"), "ni-hao-shi-jie");
assert.strictEqual(pinyin.firstLetters("中国人"), "zgr");
assert.strictEqual(run(["--tone=number", "你好"]), "ni3 hao3\n");
assert.strictEqual(run(["--slug"], "你好\n世界\n"), "ni-hao\nshi-jie\n");

console.log(`The package works on Node.js ${process.version}`);
