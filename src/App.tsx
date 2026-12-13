import { useState, type SubmitEvent } from "react";
import { useAuth } from "./context/AuthContext";
import { usePreferences } from "./context/PreferencesContext";
import DestinationsSection from "./features/destinations/DestinationsSection";
import ItinerarySection from "./features/itinerary/ItinerarySection";
import BudgetSection from "./features/budget/BudgetSection";
import CheckoutSection from "./features/booking/CheckoutSection";

export default function App() {
  const { user, login, logout } = useAuth();
  const { theme, currency, toggleTheme, toggleCurrency } = usePreferences();
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");

  const handleLogin = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!nameInput.trim() || !emailInput.trim()) return;
    login(nameInput, emailInput);
    setNameInput("");
    setEmailInput("");
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <header className="border-b bg-white dark:bg-slate-800 dark:border-slate-700 px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
            Rwanda Explorer Trips
          </h1>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleCurrency}
              className="rounded border px-2.5 py-1 text-xs font-medium dark:border-slate-600"
            >
              Currency: {currency}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded border px-2.5 py-1 text-xs font-medium dark:border-slate-600"
            >
              Theme: {theme === "light" ? "Dark" : "Light"}
            </button>

            {user ? (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-semibold">Hi, {user.name}</span>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded bg-slate-800 text-white px-2.5 py-1 dark:bg-slate-600"
                >
                  Logout
                </button>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="flex items-center gap-1.5">
                <label htmlFor="login-name" className="sr-only">Name</label>
                <input
                  id="login-name"
                  type="text"
                  placeholder="Name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-24 rounded border px-2 py-1 text-xs dark:bg-slate-700 dark:border-slate-600"
                />
                <label htmlFor="login-email" className="sr-only">Email</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="Email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-28 rounded border px-2 py-1 text-xs dark:bg-slate-700 dark:border-slate-600"
                />
                <button
                  type="submit"
                  className="rounded bg-emerald-600 px-2.5 py-1 text-xs text-white"
                >
                  Login
                </button>
              </form>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-8">
        <BudgetSection />
        <DestinationsSection />
        <ItinerarySection />
        <CheckoutSection key={user?.email ?? "guest"} />
      </main>
    </div>
  );
}
