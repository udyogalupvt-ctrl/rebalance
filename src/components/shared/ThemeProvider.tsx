import * as React from "react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light";

const ThemeProviderContext = createContext<
  { theme: Theme; setTheme: (theme: Theme) => void } | undefined
>(undefined);

/**
 * The visitor's own choice, saved only when they use the switch. The old
 * "theme" key is ignored: it also stored the phone's setting, so it would keep
 * past visitors in dark mode without their having asked for it.
 */
const STORAGE_KEY = "gr_theme_choice";

/** The site opens in light mode for everyone, whatever the device is set to. */
function readInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    /* storage blocked */
  }
  return "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Resolved during the first client render so the correct theme is applied
  // before paint, rather than flashing light and then correcting in an effect.
  const [theme, setThemeState] = useState<Theme>(readInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    root.style.colorScheme = theme;
    // Enable colour transitions only after the first paint, so switching
    // themes animates but the initial load does not.
    const id = requestAnimationFrame(() => root.classList.add("theme-ready"));
    return () => cancelAnimationFrame(id);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage blocked */
    }
  }, []);

  return (
    <ThemeProviderContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};
