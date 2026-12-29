#!/usr/bin/env node
"use strict";

const { run } = require("../lib/cli");

// Stop quietly when the reader is gone, as in "chinese_pinyin < book.txt | head".
process.stdout.on("error", (error) => {
  if (error.code !== "EPIPE") {
    throw error;
  }
  process.exit();
});

run(process.argv.slice(2), process).then((exitCode) => {
  process.exitCode = exitCode;
});
