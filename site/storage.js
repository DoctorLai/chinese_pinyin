// Every site on doctorlai.github.io shares one storage area, so keys carry the app's name.
const PREFIX = "chinese_pinyin:";

// Browsers can block storage, for example in private windows. The page works without it.
export function load(key) {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, value);
  } catch {
    // The setting lasts until the page is closed.
  }
}
