"use strict";

// In your own project, use require('chinese_pinyin') instead.
const pinyin = require("./index");

console.log(pinyin("你好，我是 @justyy"));
console.log(pinyin("你好，我是 @justyy", { tone: "mark", tidy: true }));
console.log(pinyin.slugify("你好，世界！"));
console.log(pinyin.firstLetters("中国人"));
