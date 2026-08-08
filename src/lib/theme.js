const THEME_KEY = "pulse_theme";

/**
 * Get current theme: "light" | "dark"
 * Order: user override → system pref → light
 */
export function getTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  if (
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

/**
 * Apply theme to <html> element
 */
export function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
}

/**
 * Save + apply theme
 */
export function setTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
}

/**
 * Toggle between light and dark
 */
export function toggleTheme() {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "light" ? "dark" : "light";
  setTheme(next);
  return next;
}

/**
 * Initialize theme on app load
 * Also listens for system preference changes when no override is set
 */
export function initTheme() {
  applyTheme(getTheme());

  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", (e) => {
      // Only follow system if user hasn't manually chosen
      if (!localStorage.getItem(THEME_KEY)) {
        applyTheme(e.matches ? "dark" : "light");
      }
    });
  }
}