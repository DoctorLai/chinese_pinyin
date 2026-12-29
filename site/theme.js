import { load, save } from "./storage.js";

const root = document.documentElement;

export function initTheme() {
  const saved = load("theme");
  const system = matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  root.dataset.theme = saved === "dark" || saved === "light" ? saved : system;
}

export function isDark() {
  return root.dataset.theme === "dark";
}

export function toggleTheme() {
  root.dataset.theme = isDark() ? "light" : "dark";
  save("theme", root.dataset.theme);
}
