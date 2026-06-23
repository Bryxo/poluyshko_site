"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";

type Theme = "warm" | "high-contrast";
type FontSize = "normal" | "large" | "xl";

interface AccessibilityState {
  theme: Theme;
  fontSize: FontSize;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  setFontSize: (s: FontSize) => void;
  bumpFontUp: () => void;
  bumpFontDown: () => void;
}

const AccessibilityContext = createContext<AccessibilityState | null>(null);

const FONT_SIZE_PX: Record<FontSize, number> = {
  normal: 18,
  large: 20,
  xl: 24,
};

/* Lazy-читаем localStorage — безопасно для SSR (вернёт default) */
function readInitialTheme(): Theme {
  if (typeof window === "undefined") return "warm";
  try {
    const t = localStorage.getItem("polyushko-theme");
    return t === "high-contrast" ? "high-contrast" : "warm";
  } catch {
    return "warm";
  }
}

function readInitialFont(): FontSize {
  if (typeof window === "undefined") return "normal";
  try {
    const f = localStorage.getItem("polyushko-font");
    if (f === "large" || f === "xl") return f;
    return "normal";
  } catch {
    return "normal";
  }
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(readInitialTheme);
  const [fontSize, setFontSizeState] = useState<FontSize>(readInitialFont);

  // Применяем тему к <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "high-contrast") {
      root.setAttribute("data-theme", "high-contrast");
    } else {
      root.removeAttribute("data-theme");
    }
    try {
      localStorage.setItem("polyushko-theme", theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  // Применяем размер шрифта к <html>
  useEffect(() => {
    document.documentElement.style.fontSize = `${FONT_SIZE_PX[fontSize]}px`;
    try {
      localStorage.setItem("polyushko-font", fontSize);
    } catch {
      /* ignore */
    }
  }, [fontSize]);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);
  const toggleTheme = useCallback(
    () =>
      setThemeState((t) => (t === "warm" ? "high-contrast" : "warm")),
    []
  );
  const setFontSize = useCallback((s: FontSize) => setFontSizeState(s), []);
  const bumpFontUp = useCallback(() => {
    setFontSizeState((s) => (s === "normal" ? "large" : s === "large" ? "xl" : "xl"));
  }, []);
  const bumpFontDown = useCallback(() => {
    setFontSizeState((s) => (s === "xl" ? "large" : s === "large" ? "normal" : "normal"));
  }, []);

  return (
    <AccessibilityContext.Provider
      value={{
        theme,
        fontSize,
        setTheme,
        toggleTheme,
        setFontSize,
        bumpFontUp,
        bumpFontDown,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error("useAccessibility must be used within AccessibilityProvider");
  }
  return ctx;
}
