import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import pinyin from "../index.js";

const readme = readFileSync("README.md", "utf8");
const codeBlocks = (language) =>
  [...readme.matchAll(/^```(\w+)\n(.*?)^```$/gms)]
    .filter(([, name]) => name === language)
    .map(([, , code]) => code);

// Every statement with a comment such as // "ni hao" must have that result.
const examples = codeBlocks("js").filter((code) => code.includes('// "'));

test.each(examples)("the results are correct in\n%s", (code) => {
  const results = [];
  const script = code.replace(
    /^(pinyin.*); \/\/ (".*")$/gm,
    "results.push({ actual: $1, expected: $2 });",
  );
  expect(script).not.toContain('// "');

  // The first example loads the package. The others build on it.
  const load = code.includes("require(") ? "" : "const pinyin = require();";
  new Function("require", "results", load + script)(() => pinyin, results);
  for (const { actual, expected } of results) {
    expect(actual).toBe(expected);
  }
});

test("the output of the command is correct", () => {
  const [session] = codeBlocks("console");
  const steps = [...session.matchAll(/^\$ (.*)\n([^$]*)/gm)];
  expect(steps.length).toBeGreaterThan(0);

  for (const [, command, output] of steps) {
    const local = command.replace(
      "npx chinese_pinyin",
      "node bin/chinese_pinyin.js",
    );
    expect(execSync(local, { encoding: "utf8" })).toBe(output);
  }
});
