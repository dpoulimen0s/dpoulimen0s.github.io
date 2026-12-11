/**
 * ============================================================
 * Author: dpoulimen0s (Dimitrios Poulimenos)
 * File:   assets/js/theme.js — pick light or dark before first paint
 *
 * Loaded in <head> (not deferred) so the right colors are applied
 * before anything is drawn, avoiding a white flash in dark mode.
 *
 * Order of preference:
 *   1. the visitor's saved choice (localStorage "theme")
 *   2. their system setting (prefers-color-scheme)
 *
 * The toggle button itself is wired up in main.js.
 * ============================================================
 */
(function () {
  "use strict";

  let theme = null;
  try {
    theme = localStorage.getItem("theme");  // may throw in private modes
  } catch (e) { /* ignore and fall back to the system setting */ }

  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  // Bootstrap 5.3 reads data-bs-theme; index.css uses it too
  document.documentElement.setAttribute("data-bs-theme", theme);
})();
