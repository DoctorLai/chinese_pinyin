// Builds the website into _site/. With --serve, also serves it while you edit.
import { execFileSync } from "node:child_process";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";
import { renderPages, renderSitemap } from "./pages.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SOURCE = join(ROOT, "site");
const OUTPUT = join(ROOT, "_site");

/**
 * Describes the current commit, for example "2026-07-13 (054ffe1)".
 */
export function getVersion() {
  return execFileSync(
    "git",
    ["show", "--no-patch", "--abbrev=7", "--format=%cs (%h)", "HEAD"],
    { cwd: ROOT, encoding: "utf8" },
  ).trim();
}

export async function build(output = OUTPUT) {
  const config = JSON.parse(
    await readFile(join(SOURCE, "config.json"), "utf8"),
  );
  const pages = await renderPages(config, getVersion());

  await rm(output, { recursive: true, force: true });
  for (const { path, html } of pages) {
    const file = join(output, path.replace(/(^|\/)$/, "$1index.html"));
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, html);
  }
  await writeFile(join(output, "sitemap.xml"), renderSitemap(config, pages));
  await cp(join(SOURCE, "favicon.svg"), join(output, "favicon.svg"));

  const options = {
    entryPoints: ["main.js", "theme-init.js", "styles.css"].map((name) =>
      join(SOURCE, name),
    ),
    outdir: output,
    bundle: true,
    charset: "utf8",
    minify: true,
    target: "es2020",
  };
  await esbuild.build(options);
  return options;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const options = await build();
  console.log(`Built _site/ for version ${getVersion()}`);

  if (process.argv.includes("--serve")) {
    const context = await esbuild.context(options);
    const { port } = await context.serve({ servedir: OUTPUT });
    console.log(`Serving http://localhost:${port}/`);
  }
}
