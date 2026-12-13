import { createContext, useContext, useState, useMemo, useCallback, type ReactNode } from "react";
import { useAppDispatch } from "../app/hooks";
import { sessionEnded } from "../app/actions";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  login: (name: string, email: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const dispatch = useAppDispatch();

  const login = useCallback((name: string, email: string) => {
    setUser({ name: name.trim(), email: email.trim() });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    dispatch(sessionEnded());
  }, [dispatch]);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
