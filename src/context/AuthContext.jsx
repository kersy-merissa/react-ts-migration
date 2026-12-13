import { createContext, useContext, useState, useMemo, useCallback } from "react";
import { useDispatch } from "react-redux";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const dispatch = useDispatch();

  const login = useCallback((name, email) => {
    setUser({ name: name.trim(), email: email.trim() });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    dispatch({ type: "session/ended" });
  }, [dispatch]);

  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}