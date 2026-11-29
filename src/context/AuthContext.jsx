/**
 * src/context/AuthContext.jsx
 * Provides session state to the entire app.
 * Reads the persisted session on mount, then listens for changes.
 */

import { createContext, useContext, useEffect, useState } from "react";
import { getSession, onAuthChange } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession]   = useState(undefined); // undefined = still loading
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    // Load any existing persisted session
    getSession()
      .then((s) => setSession(s))
      .catch(() => setSession(null))
      .finally(() => setLoading(false));

    // Keep in sync with auth state changes (login, logout, token refresh)
    const subscription = onAuthChange((s) => {
      setSession(s);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ session, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

/** Returns { session, loading } */
export function useAuth() {
  return useContext(AuthContext);
}
