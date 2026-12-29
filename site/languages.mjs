// Each language has a file with the same name in lang/, and gets a page of its own.
export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "zh-CN", name: "简体中文" },
  { code: "zh-TW", name: "繁體中文" },
  { code: "ar", name: "العربية", dir: "rtl" },
  { code: "bn", name: "বাংলা" },
  { code: "de", name: "Deutsch" },
  { code: "es", name: "Español" },
  { code: "fa", name: "فارسی", dir: "rtl" },
  { code: "fr", name: "Français" },
  { code: "hi", name: "हिन्दी" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "it", name: "Italiano" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "mr", name: "मराठी" },
  { code: "pl", name: "Polski" },
  { code: "pt", name: "Português" },
  { code: "ru", name: "Русский" },
  { code: "ta", name: "தமிழ்" },
  { code: "te", name: "తెలుగు" },
  { code: "th", name: "ไทย" },
  { code: "tr", name: "Türkçe" },
  { code: "uk", name: "Українська" },
  { code: "ur", name: "اردو", dir: "rtl" },
  { code: "vi", name: "Tiếng Việt" },
];

/**
 * The path of the page in a language. English is the start page.
 */
export function pathOf(code) {
  return code === "en" ? "" : `${code}/`;
}

export function isSupported(code) {
  return LANGUAGES.some((language) => language.code === code);
}

/**
 * Finds the best supported language for a list of tags such as ["zh-HK", "en"].
 */
export function matchLanguage(tags) {
  for (const tag of tags) {
    const { language, script } = parseTag(tag);
    let code = language;
    if (language === "zh") {
      code = script === "Hant" ? "zh-TW" : "zh-CN";
    }
    if (isSupported(code)) {
      return code;
    }
  }
  return "en";
}

function parseTag(tag) {
  try {
    return new Intl.Locale(tag).maximize();
  } catch {
    // Some browsers on Linux report invalid tags, such as "en-US@posix".
    return {};
  }
}
