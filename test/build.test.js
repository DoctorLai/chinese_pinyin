import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runInNewContext } from "node:vm";
import * as esbuild from "esbuild";
import { afterAll, beforeAll, expect, test } from "vitest";
import { build } from "../scripts/build.mjs";

let output;

beforeAll(async () => {
  output = await mkdtemp(join(tmpdir(), "chinese_pinyin-"));
  await build(output);
});

afterAll(() => rm(output, { recursive: true, force: true }));

test("the site shows the date and the commit it was built from", async () => {
  const html = await readFile(join(output, "index.html"), "utf8");
  expect(html).toMatch(
    /<bdi id="version">\d{4}-\d\d-\d\d \([0-9a-f]{7,}\)<\/bdi>/,
  );
});

test("every link and file that a page refers to exists", async () => {
  const files = await readdir(output, { recursive: true });
  const pages = files.filter((file) => file.endsWith(".html"));
  const missing = [];

  for (const page of pages) {
    const html = await readFile(join(output, page), "utf8");
    for (const [, target] of html.matchAll(/ (?:src|href)="([^"#]+)/g)) {
      if (!/^\w+:/.test(target)) {
        const file = join(
          dirname(page),
          target,
          target.endsWith("/") ? "index.html" : "",
        );
        if (!files.includes(file)) {
          missing.push(`${page}: ${target}`);
        }
      }
    }
  }
  expect(pages.length).toBeGreaterThan(25);
  expect(missing).toEqual([]);
});

test("the library can be bundled for browsers", async () => {
  const { outputFiles } = await esbuild.build({
    stdin: {
      contents:
        'import pinyin from "./index.js"; result = pinyin("你好", { tone: "mark" });',
      resolveDir: ".",
    },
    bundle: true,
    platform: "browser",
    write: false,
  });
  // A new context has no Node.js functions, such as require.
  const context = { result: undefined };
  runInNewContext(outputFiles[0].text, context);
  expect(context.result).toBe("nǐ hǎo");
});
