import { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";

const PreferencesContext = createContext(null);
const PREFS_KEY = "rwanda_explorer_prefs";
const USD_RATE = 1350; // 1 USD = 1350 RWF

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY))?.theme || "light";
    } catch {
      return "light";
    }
  });

  const [currency, setCurrency] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY))?.currency || "RWF";
    } catch {
      return "RWF";
    }
  });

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
    (amountRwf) => {
      if (currency === "USD") {
        return `$${(amountRwf / USD_RATE).toFixed(2)}`;
      }
      return `${Number(amountRwf).toLocaleString()} RWF`;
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

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return context;
}