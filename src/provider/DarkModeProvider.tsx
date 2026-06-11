import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { CONFIGS } from "../data/configs";

interface DarkModeContextType {
  darkMode: boolean;
  toggleDarkMode: () => void;
  setDarkMode: (value: boolean) => void;
  setDarkModeFromConfig: () => void;
}

const DarkModeContext = createContext<DarkModeContextType | undefined>(
  undefined
);

export function DarkModeProvider({ children }: { children: ReactNode }) {
  const hasConfig = CONFIGS.Layout.Options.isUseDarkMode !== undefined;

  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;

    // ✅ Ưu tiên dùng config nếu có
    if (hasConfig) return CONFIGS.Layout.Options.isUseDarkMode!;

    // Nếu không có config thì fallback theo device
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // ✅ Sync class trên root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", darkMode);
    root.classList.toggle("light", !darkMode);
  }, [darkMode]);

  // ✅ Nếu không có config, lắng nghe thay đổi từ device (tự động cập nhật)
  useEffect(() => {
    if (!hasConfig) {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = (e: MediaQueryListEvent) => setDarkMode(e.matches);
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }
  }, [hasConfig]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const setDarkModeFromConfig = () => setDarkMode(CONFIGS.Layout.Options.isUseDarkMode!);

  return (
    <DarkModeContext.Provider
      value={{ darkMode, toggleDarkMode, setDarkMode, setDarkModeFromConfig }}
    >
      {children}
    </DarkModeContext.Provider>
  );
}

export function useDarkMode() {
  const context = useContext(DarkModeContext);
  if (!context) {
    throw new Error("useDarkMode must be used within a DarkModeProvider");
  }
  return context;
}
