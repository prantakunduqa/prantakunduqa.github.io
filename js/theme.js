window.Portfolio = window.Portfolio || {};

window.Portfolio.theme = (function () {
  const STORAGE_KEY = "portfolio-theme";
  const DEFAULT_THEME = "light";
  let toggleBtn = null;

  function getSavedTheme() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === "dark" || saved === "light" ? saved : null;
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* Ignore storage quota / privacy mode errors */
    }
  }

  function getCurrentTheme() {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    return getSavedTheme() || DEFAULT_THEME;
  }

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);

    if (toggleBtn) {
      const isDark = resolved === "dark";
      toggleBtn.setAttribute("aria-pressed", String(isDark));
      toggleBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to day mode" : "Switch to dark mode"
      );
      toggleBtn.setAttribute(
        "title",
        isDark ? "Switch to day mode" : "Switch to dark mode"
      );
    }
  }

  function init() {
    toggleBtn = document.getElementById("theme-toggle");
    applyTheme(getCurrentTheme());

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        saveTheme(nextTheme);
      });
    }
  }

  return { init, applyTheme };
})();
