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
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      // Ưu tiên dùng config nếu có
      return (
        CONFIGS.Layout.Options.isUseDarkMode ??
        window.matchMedia("(prefers-color-scheme: dark)").matches
      );
    }
    return false;
  });

  useEffect(() => {
    console.log(darkMode);
    
    const root = document.documentElement;
    root.classList.toggle("dark", darkMode);
    root.classList.toggle("light", !darkMode);
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const setDarkModeFromConfig = () => {
    setDarkMode(CONFIGS.Layout.Options.isUseDarkMode);
  };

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
