// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { renderPages } from "../scripts/pages.mjs";
import { startApp } from "../site/app.js";
import config from "../site/config.json";
import { initTheme } from "../site/theme.js";

const pages = await renderPages(config, "");

const find = (id) => document.getElementById(id);
const output = () => find("output").value;
const setting = (name) => find("settings").elements[name];

function change(control, value) {
  control[control.type === "checkbox" ? "checked" : "value"] = value;
  control.dispatchEvent(new Event("change", { bubbles: true }));
}

function type(text) {
  find("input").value = text;
  find("input").dispatchEvent(new Event("input", { bubbles: true }));
}

function openPage(path = "") {
  const { html } = pages.find((page) => page.path === path);
  document.documentElement.lang = html.match(/<html lang="([^"]+)"/)[1];
  // The tests start the app themselves, so they leave out its script.
  document.body.innerHTML = html.match(/<body>(.*)<script/s)[1];
  initTheme();
  startApp();
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.spyOn(navigator, "languages", "get").mockReturnValue(["en-GB"]);
  vi.spyOn(location, "assign").mockImplementation(() => {});
  vi.spyOn(location, "replace").mockImplementation(() => {});
  openPage();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("converter", () => {
  test("converts while typing and shows the matching code", () => {
    type("你好，世界");
    expect(output()).toBe("nǐ hǎo，shì jiè");
    expect(find("call").textContent).toBe(
      'pinyin(text, { tone: "mark", tidy: true })',
    );

    change(setting("tone"), "none");
    change(setting("tidy"), false);
    expect(output()).toBe("ni hao ，shi jie");
    expect(find("call").textContent).toBe("pinyin(text)");
  });

  test("offers slugs and first letters, which have no options", () => {
    type("你好，世界");
    change(setting("format"), "slugify");
    expect(output()).toBe("ni-hao-shi-jie");
    expect(find("call").textContent).toBe("pinyin.slugify(text)");
    expect(setting("tone").disabled).toBe(true);

    change(setting("format"), "firstLetters");
    expect(output()).toBe("nh，sj");

    change(setting("format"), "pinyin");
    expect(setting("tone").disabled).toBe(false);
  });

  test("clears the text and brings back the example", () => {
    const example = find("input").value;
    find("clear").click();
    expect([find("input").value, output()]).toEqual(["", ""]);
    find("example").click();
    expect(find("input").value).toBe(example);
    expect(output()).not.toBe("");
  });

  test("remembers settings under prefixed keys, but never the text", async () => {
    type("秘密");
    change(setting("tone"), "number");
    change(setting("capitalize"), true);
    change(setting("tidy"), false);
    find("theme").click();
    change(find("language"), "fr");

    expect({ ...localStorage }).toEqual({
      "chinese_pinyin:tone": "number",
      "chinese_pinyin:capitalize": "true",
      "chinese_pinyin:tidy": "false",
      "chinese_pinyin:theme": "dark",
      "chinese_pinyin:language": "fr",
    });

    openPage();
    type("你好，");
    expect(output()).toBe("Ni3 Hao3 ，");
  });

  test("ignores saved settings that do not exist", async () => {
    localStorage.setItem("chinese_pinyin:tone", "loud");
    localStorage.setItem("chinese_pinyin:language", "xx");
    localStorage.setItem("chinese_pinyin:theme", "pink");
    openPage();
    expect(setting("tone").value).toBe("mark");
    expect(find("language").value).toBe("en");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  test("works when the browser blocks storage", async () => {
    vi.stubGlobal("localStorage", {
      getItem() {
        throw new Error("blocked");
      },
      setItem() {
        throw new Error("blocked");
      },
    });
    openPage();
    type("你好");
    change(setting("tone"), "number");
    expect(output()).toBe("ni3 hao3");
  });
});

describe("theme", () => {
  test("follows the system until the visitor chooses", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    openPage();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(find("theme").getAttribute("aria-pressed")).toBe("true");

    find("theme").click();
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(find("theme").getAttribute("aria-pressed")).toBe("false");

    openPage();
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});

describe("copy", () => {
  test("copies the result and says so for a moment", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue();
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    type("你好");
    find("copy").click();
    await vi.advanceTimersByTimeAsync(0);
    expect(writeText).toHaveBeenCalledWith("nǐ hǎo");
    expect(find("status").textContent).toBe("Copied");
    await vi.advanceTimersByTimeAsync(2000);
    expect(find("status").textContent).toBe("");
  });

  test("selects the result when the browser denies access", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const select = vi.spyOn(find("output"), "select");
    find("copy").click();
    await vi.waitFor(() => expect(select).toHaveBeenCalled());
    expect(find("status").textContent).toBe("");
  });
});

describe("language", () => {
  test("sends visitors of the start page on to their own language", () => {
    expect(location.replace).not.toHaveBeenCalled();
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["zh-HK"]);
    openPage();
    expect(location.replace).toHaveBeenLastCalledWith("zh-TW/");

    localStorage.setItem("chinese_pinyin:language", "fr");
    openPage();
    expect(location.replace).toHaveBeenLastCalledWith("fr/");
  });

  test("lets visitors stay on a page that they opened or chose", () => {
    openPage("fr/");
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["zh-HK"]);
    localStorage.setItem("chinese_pinyin:language", "en");
    openPage();
    expect(location.replace).not.toHaveBeenCalled();
  });

  test("remembers a choice and opens its page", () => {
    change(find("language"), "fr");
    expect(location.assign).toHaveBeenLastCalledWith("./fr/");
    expect(localStorage.getItem("chinese_pinyin:language")).toBe("fr");

    openPage("fr/");
    change(find("language"), "ar");
    expect(location.assign).toHaveBeenLastCalledWith("../ar/");
    expect(find("language").value).toBe("fr");

    change(find("language"), "en");
    expect(location.assign).toHaveBeenLastCalledWith("../");
  });
});
