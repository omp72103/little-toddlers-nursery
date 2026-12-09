import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "ltn-theme";

// Small, dependency-free dark/light mode hook. Persists the choice and
// toggles the `dark` class on <html>, which the existing Tailwind
// `darkMode: ["class"]` config + the .dark CSS variables in index.css
// already know how to respond to.
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
    // Default is always light regardless of OS/browser preference — dark
    // mode is strictly opt-in via the toggle, never auto-selected.
    return "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // ignore storage failures (e.g. private browsing)
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return { theme, toggleTheme, isDark: theme === "dark" };
}
