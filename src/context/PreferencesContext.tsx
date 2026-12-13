import { createContext, useContext, useState, useEffect, useMemo, useCallback, type ReactNode } from "react";
import type { Currency, Preferences, Theme } from "../types";

interface PreferencesContextValue extends Preferences {
  toggleTheme: () => void;
  toggleCurrency: () => void;
  formatMoney: (amountRwf: number) => string;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);
const PREFS_KEY = "rwanda_explorer_prefs";
const USD_RATE = 1350; // 1 USD = 1350 RWF

// Generic: the return type follows the key you ask for
function readPref<K extends keyof Preferences>(key: K, fallback: Preferences[K]): Preferences[K] {
  try {
    // Partial: the saved object may be missing fields
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "null") as Partial<Preferences> | null;
    return saved?.[key] || fallback;
  } catch {
    return fallback;
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => readPref("theme", "light"));
  const [currency, setCurrency] = useState<Currency>(() => readPref("currency", "RWF"));

  useEffect(() => {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ theme, currency }));
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme, currency]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrency((prev) => (prev === "RWF" ? "USD" : "RWF"));
  }, []);

  const formatMoney = useCallback(
    (amountRwf: number) => {
      if (currency === "USD") {
        return `$${(amountRwf / USD_RATE).toFixed(2)}`;
      }
      return `${amountRwf.toLocaleString()} RWF`;
    },
    [currency]
  );

  const value = useMemo(
    () => ({ theme, currency, toggleTheme, toggleCurrency, formatMoney }),
    [theme, currency, toggleTheme, toggleCurrency, formatMoney]
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return context;
}
