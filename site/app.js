import pinyin from "../index.js";
import { isSupported, LANGUAGES, matchLanguage, pathOf } from "./languages.mjs";
import { load, save } from "./storage.js";
import { isDark, toggleTheme } from "./theme.js";

const EXAMPLE = "你好，世界！我住在北京市朝阳区建国路1号。";
const DEFAULT_OPTIONS = { tone: "none", tidy: false, capitalize: false };

const find = (id) => document.getElementById(id);

/**
 * Connects the page to the library.
 */
export function startApp() {
  startLanguage();
  startTheme();
  startConverter();
  startCopy();
}

function startTheme() {
  const button = find("theme");
  button.setAttribute("aria-pressed", isDark());
  button.addEventListener("click", () => {
    toggleTheme();
    button.setAttribute("aria-pressed", isDark());
  });
}

function startConverter() {
  const input = find("input");
  const settings = find("settings");

  function render() {
    const { format, tone, tidy, capitalize } = settings.elements;
    const options = {
      tone: tone.value,
      tidy: tidy.checked,
      capitalize: capitalize.checked,
    };
    const isPinyin = format.value === "pinyin";

    // The other formats have no options.
    for (const control of [tone, tidy, capitalize]) {
      control.disabled = !isPinyin;
    }
    find("output").value = isPinyin
      ? pinyin(input.value, options)
      : pinyin[format.value](input.value);
    find("call").textContent = isPinyin
      ? describeCall(options)
      : `pinyin.${format.value}(text)`;
  }

  function setInput(text) {
    input.value = text;
    render();
  }

  restoreSettings(settings);
  settings.addEventListener("change", ({ target }) => {
    save(
      target.name,
      target.type === "checkbox" ? target.checked : target.value,
    );
    render();
  });
  input.addEventListener("input", render);
  find("example").addEventListener("click", () => setInput(EXAMPLE));
  find("clear").addEventListener("click", () => {
    setInput("");
    input.focus();
  });
  setInput(EXAMPLE);
}

function restoreSettings(settings) {
  for (const control of settings.elements) {
    const saved = load(control.name);
    if (control.type === "checkbox") {
      control.checked = saved === null ? control.checked : saved === "true";
    } else if ([...control.options].some(({ value }) => value === saved)) {
      control.value = saved;
    }
  }
}

// Leaves out options that have their default value.
function describeCall(options) {
  const changed = Object.entries(options)
    .filter(([name, value]) => value !== DEFAULT_OPTIONS[name])
    .map(([name, value]) => `${name}: ${JSON.stringify(value)}`);
  return changed.length > 0
    ? `pinyin(text, { ${changed.join(", ")} })`
    : "pinyin(text)";
}

function startCopy() {
  const output = find("output");
  const status = find("status");

  find("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(output.value);
      status.textContent = status.dataset.copied;
      setTimeout(() => (status.textContent = ""), 2000);
    } catch {
      // The browser denied access, so select the text for copying by hand.
      output.select();
    }
  });
}

function startLanguage() {
  const select = find("language");
  const current = document.documentElement.lang;
  const saved = load("language");

  // The start page is in English. Visitors who prefer another language go on to its page.
  const preferred = isSupported(saved)
    ? saved
    : matchLanguage(navigator.languages);
  if (current === "en" && preferred !== "en") {
    location.replace(pathOf(preferred));
  }

  select.addEventListener("change", () => {
    const { code } = LANGUAGES.find(
      (language) => language.code === select.value,
    );
    save("language", code);
    // The browser can come back to this page, which should then show its own language.
    select.value = current;
    location.assign((current === "en" ? "./" : "../") + pathOf(code));
  });
}
