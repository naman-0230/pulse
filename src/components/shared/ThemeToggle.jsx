import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { getTheme, toggleTheme } from "../../lib/theme";

export default function ThemeToggle() {
  const [theme, setTh] = useState(getTheme());

  useEffect(() => {
    // Keep state in sync if theme changes elsewhere
    const observer = new MutationObserver(() => {
      const current =
        document.documentElement.getAttribute("data-theme") || "light";
      setTh(current);
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  function handleClick() {
    const next = toggleTheme();
    setTh(next);
  }

  return (
    <button
      className="theme-toggle"
      onClick={handleClick}
      aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
      title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    >
      {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}