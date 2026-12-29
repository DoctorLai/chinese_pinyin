import { readdir } from "node:fs/promises";
import { describe, expect, test } from "vitest";
import { renderPages, renderSitemap } from "../scripts/pages.mjs";
import config from "../site/config.json";
import { LANGUAGES, matchLanguage, pathOf } from "../site/languages.mjs";
import english from "../site/lang/en.json";

const ANALYTICS =
  '<script async src="https://doctorlai.github.io/ga.js"></script>';
const ADSENSE =
  '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5311181282559050" crossorigin="anonymous"></script>';

const pages = await renderPages(config, "2026-07-13 (054ffe1)");
const htmlOf = (path) => pages.find((page) => page.path === path).html;

test("every language in the menu has a file", async () => {
  const files = await readdir("site/lang");
  expect(files.sort()).toEqual(
    LANGUAGES.map(({ code }) => `${code}.json`).sort(),
  );
});

describe.each(LANGUAGES)("the page in $name", ({ code, dir = "ltr" }) => {
  const html = htmlOf(pathOf(code));

  test("has every message in its source", async () => {
    const { default: messages } = await import(`../site/lang/${code}.json`);
    expect(Object.keys(messages)).toEqual(Object.keys(english));
    for (const message of Object.values(messages)) {
      expect(message.trim()).not.toBe("");
      expect(html).toContain(message);
    }
    expect(html).toContain(`<html lang="${code}" dir="${dir}">`);
  });

  test("tells search engines its address and the other languages", () => {
    const url = config.url + pathOf(code);
    expect(html).toContain(`<link rel="canonical" href="${url}" />`);
    expect(html.match(/<link rel="alternate" hreflang="[^"]+"/g)).toHaveLength(
      LANGUAGES.length + 1,
    );
    expect(html).toContain(`hreflang="${code}" href="${url}" />`);
  });
});

test("the documentation and the privacy notice come from the Markdown files", () => {
  const docs = htmlOf("docs.html");
  expect(docs).toContain('<h2 id="limits">Limits</h2>');
  expect(docs).toContain('href="privacy.html"');
  expect(docs).toContain("/blob/main/CONTRIBUTING.md");
  expect(docs).not.toContain("img.shields.io");

  // The footer has opt-out links too, so look at the notice only.
  const [, privacy] = htmlOf("privacy.html").match(/<main>(.*)<\/main>/s);
  expect(privacy).toContain('href="https://adssettings.google.com/"');
  expect(privacy).toContain('href="https://tools.google.com/dlpage/gaoptout"');
});

test("the sitemap has every page", () => {
  const sitemap = renderSitemap(config, pages);
  const urls = [...sitemap.matchAll(/<loc>(.*)<\/loc>/g)].map(([, url]) => url);
  expect(urls).toEqual(pages.map(({ path }) => config.url + path));
});

describe("Google services", () => {
  test("are on every page, with a notice and a way to opt out", () => {
    for (const { html } of pages) {
      expect(html).toContain(ANALYTICS);
      expect(html).toContain(ADSENSE);
    }
    expect(htmlOf("")).toContain(english.adsNotice);
  });

  test("can be turned off", async () => {
    const off = { ...config, analytics: {}, adsense: { enabled: false } };
    const [{ html }] = await renderPages(off, "");
    expect(html).not.toContain("ga.js");
    expect(html).not.toContain("adsbygoogle");
    expect(html).not.toContain("cookies");
  });

  test("reject a wrong AdSense client ID", async () => {
    const wrong = { ...config, adsense: { enabled: true, client: "pub-1" } };
    await expect(renderPages(wrong, "")).rejects.toThrow('"pub-1"');
  });
});

describe("matchLanguage", () => {
  test.each([
    [["fr-CA", "en"], "fr"],
    [["xx", "pt-BR"], "pt"],
    [["zh"], "zh-CN"],
    [["zh-SG"], "zh-CN"],
    [["zh-Hans-HK"], "zh-CN"],
    [["zh-TW"], "zh-TW"],
    [["zh-HK"], "zh-TW"],
    [["zh-Hant"], "zh-TW"],
    [["en-US@posix", "de"], "de"],
    [["xx"], "en"],
    [[], "en"],
  ])("picks for %j the language %s", (tags, expected) => {
    expect(matchLanguage(tags)).toBe(expected);
  });
});
