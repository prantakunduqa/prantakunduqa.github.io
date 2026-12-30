window.Portfolio = window.Portfolio || {};

window.Portfolio.theme = (function () {
  const STORAGE_KEY = "portfolio-theme";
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

  function getSystemTheme() {
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
    return "light";
  }

  function getCurrentTheme() {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
    return getSavedTheme() || getSystemTheme();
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

    if (window.matchMedia) {
      const media = window.matchMedia("(prefers-color-scheme: dark)");
      const onMediaChange = event => {
        if (!getSavedTheme()) {
          applyTheme(event.matches ? "dark" : "light");
        }
      };
      if (typeof media.addEventListener === "function") {
        media.addEventListener("change", onMediaChange);
      } else if (typeof media.addListener === "function") {
        media.addListener(onMediaChange);
      }
    }
  }

  return { init, applyTheme };
})();
