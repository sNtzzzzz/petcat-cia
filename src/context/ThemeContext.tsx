import { createContext, useContext, useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";

type Theme = "light" | "dark";
const KEY = "petcat.theme";
const ThemeContext = createContext<{
  dark: boolean;
  toggle: () => void;
  resetPreferences: () => boolean;
  remoteImages: boolean;
  setRemoteImages: (enabled: boolean) => void;
} | null>(null);
function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "dark" ? "#191b1a" : "#ffffff");
}
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );
  const [remoteImages, setRemoteImages] = useState(false);
  function resetPreferences() {
    setRemoteImages(false);
    setTheme("light");
    try {
      localStorage.removeItem("petcat.admin-theme");
      localStorage.removeItem(KEY);
      sessionStorage.removeItem("pet-cat-cia:intro:v2");
      return true;
    } catch {
      return false;
    }
  }
  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);
  useLayoutEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === KEY || event.key === null)
        setTheme(event.newValue === "dark" ? "dark" : "light");
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return (
    <ThemeContext.Provider
      value={{
        dark: theme === "dark",
        remoteImages,
        setRemoteImages,
        resetPreferences,
        toggle: () => {
          const next = theme === "dark" ? "light" : "dark";
          setTheme(next);
          try {
            localStorage.setItem(KEY, next);
          } catch {
            /* Use in-memory theme. */
          }
        },
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("ThemeProvider ausente");
  return value;
}
