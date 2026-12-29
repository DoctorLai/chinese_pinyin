// Renders the pages of the website. Every language gets a page of its own, so that search engines
// find the translated text. The documentation and the privacy notice are made from the Markdown
// files, so that there is only one version of them.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Marked } from "marked";
import { gfmHeadingId } from "marked-gfm-heading-id";
import { LANGUAGES, pathOf } from "../site/languages.mjs";

const REPOSITORY = "https://github.com/DoctorLai/chinese_pinyin/blob/main/";

const DOCUMENTS = {
  "README.md": {
    path: "docs.html",
    title: "Documentation of chinese_pinyin",
    description:
      "How to convert Chinese text to Pinyin in Node.js, the browser or the terminal with chinese_pinyin: installation, tone marks, URL slugs and other options.",
  },
  "PRIVACY.md": {
    path: "privacy.html",
    title: "Privacy notice of chinese_pinyin",
    description:
      "What chinese_pinyin and its website do with your data, how Google Analytics and Google AdSense use cookies, and how to opt out.",
  },
};

const read = (path) => readFile(join(import.meta.dirname, "..", path), "utf8");

/**
 * Returns the path and the HTML of every page.
 */
export async function renderPages(config, version) {
  const layout = await read("site/layout.html");
  const converter = await read("site/converter.html");
  const pages = [];

  function addPage(path, messages, values) {
    const { tags, notices } = renderServices(config, messages);
    const page = {
      ...messages,
      root: path.includes("/") ? "../" : "./",
      url: config.url + path,
      keywords: escapeHtml(config.keywords),
      services: tags,
      notices,
      revision: version,
      ...values,
    };
    const body = values.body ?? fill(converter, page);
    pages.push({ path, html: fill(layout, { ...page, body }) });
  }

  for (const { code, dir = "ltr" } of LANGUAGES) {
    const messages = await readMessages(code);
    addPage(pathOf(code), messages, {
      lang: code,
      dir,
      description: `${messages.tagline} ${messages.privacy}`,
      alternates: renderAlternates(config.url),
      languageOptions: renderLanguageOptions(code),
    });
  }

  const english = await readMessages("en");
  for (const [source, { path, title, description }] of Object.entries(
    DOCUMENTS,
  )) {
    addPage(path, english, {
      lang: "en",
      dir: "ltr",
      title,
      description,
      alternates: "",
      body: `<nav><a href="./">${english.title}</a></nav>\n    <main>${renderMarkdown(await read(source))}</main>`,
    });
  }

  return pages;
}

export function renderSitemap(config, pages) {
  const urls = pages.map(
    ({ path }) => `  <url><loc>${config.url}${path}</loc></url>\n`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("")}</urlset>
`;
}

// The Google services that site/config.json turns on, each with a notice and a way to opt out.
function renderServices({ analytics, adsense }, messages) {
  const services = [];

  if (analytics.enabled) {
    services.push({
      tag: `<script async src="${analytics.src}"></script>`,
      notice: messages.analyticsNotice,
      optOut: "https://tools.google.com/dlpage/gaoptout",
    });
  }
  if (adsense.enabled) {
    if (!/^ca-pub-\d{16}$/.test(adsense.client)) {
      throw new Error(
        `site/config.json: "${adsense.client}" is not an AdSense client ID`,
      );
    }
    services.push({
      tag: `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsense.client}" crossorigin="anonymous"></script>`,
      notice: messages.adsNotice,
      optOut: "https://adssettings.google.com/",
    });
  }

  return {
    tags: services.map(({ tag }) => tag).join("\n    "),
    notices: services
      .map(
        ({ notice, optOut }) =>
          `<p>${notice} <a href="${optOut}">${messages.optOut}</a></p>`,
      )
      .join("\n      "),
  };
}

// Tells search engines about the same page in the other languages.
function renderAlternates(url) {
  const alternates = LANGUAGES.map(({ code }) => [code, code]);
  alternates.push(["x-default", "en"]);
  return alternates
    .map(
      ([hreflang, code]) =>
        `<link rel="alternate" hreflang="${hreflang}" href="${url}${pathOf(code)}" />`,
    )
    .join("\n    ");
}

function renderLanguageOptions(current) {
  return LANGUAGES.map(({ code, name }) => {
    const selected = code === current ? " selected" : "";
    return `<option value="${code}" lang="${code}"${selected}>${name}</option>`;
  }).join("\n        ");
}

function renderMarkdown(text) {
  const markdown = new Marked(gfmHeadingId(), {
    // Links between files lead to the page made from the file, or to the file on GitHub.
    walkTokens(token) {
      if (token.type === "link" && !/^(\w+:|#)/.test(token.href)) {
        token.href =
          DOCUMENTS[token.href]?.path ?? `${REPOSITORY}${token.href}`;
      }
    },
  });
  // The badges at the top of the README are for GitHub.
  return markdown.parse(text.replace(/\[!\[[\s\S]*?<\/details>/, ""));
}

async function readMessages(code) {
  const messages = JSON.parse(await read(`site/lang/${code}.json`));
  return Object.fromEntries(
    Object.entries(messages).map(([key, text]) => [key, escapeHtml(text)]),
  );
}

function escapeHtml(text) {
  return text.replace(
    /[&<>"]/g,
    (character) => `&#${character.charCodeAt(0)};`,
  );
}

function fill(template, values) {
  return template.replace(/{{(\w+)}}/g, (placeholder, name) => {
    if (values[name] === undefined) {
      throw new Error(`The website has no text for ${placeholder}`);
    }
    return values[name];
  });
}
