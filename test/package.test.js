import { execFileSync } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";

// npm hands its own options to scripts. Without them, these tests also pass when they run as part
// of "npm publish --dry-run".
const env = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => !name.startsWith("npm_")),
);

// Installs the package like a user would, which shows whether it contains every file it needs.
let project;

const run = (command, args, cwd = project) =>
  execFileSync(command, args, { cwd, env, encoding: "utf8" });

beforeAll(async () => {
  project = await mkdtemp(join(tmpdir(), "chinese_pinyin-"));
  await writeFile(join(project, "package.json"), "{}");
  // npm 12 prints an object with the name of the package as the key, and older versions an array.
  const [{ filename }] = Object.values(
    JSON.parse(
      run("npm", ["pack", "--json", "--pack-destination", project], "."),
    ),
  );
  run("npm", ["install", "--offline", "--no-audit", "--no-fund", filename]);
}, 60_000);

afterAll(() => rm(project, { recursive: true, force: true }));

test("can be required", () => {
  const code = 'console.log(require("chinese_pinyin")("你好"))';
  expect(run(process.execPath, ["-e", code])).toBe("ni hao\n");
});

test("can be imported, with named exports", () => {
  const code = `
    import pinyin, { firstLetters, slugify } from "chinese_pinyin";
    console.log(pinyin("你好"), slugify("你好"), firstLetters("你好"));
  `;
  expect(run(process.execPath, ["--input-type=module", "-e", code])).toBe(
    "ni hao ni-hao nh\n",
  );
});

test("installs the command and no other packages", () => {
  expect(run("npx", ["--no-install", "chinese_pinyin", "你好"])).toBe(
    "ni hao\n",
  );
  const { dependencies } = JSON.parse(run("npm", ["ls", "--all", "--json"]));
  expect(Object.keys(dependencies)).toEqual(["chinese_pinyin"]);
  expect(dependencies.chinese_pinyin.dependencies).toBeUndefined();
});
