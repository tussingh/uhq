import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../api";

const AuthContext = createContext({ isAdmin: false });

export function AuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function check() {
      // Check URL for ?admin=KEY  (first time setup on your phone)
      const params = new URLSearchParams(window.location.search);
      const urlKey = params.get("admin");

      if (urlKey) {
        const { isAdmin: valid } = await api.verifyAdmin(urlKey).catch(() => ({ isAdmin: false }));
        if (valid) {
          localStorage.setItem("uhq_admin_key", urlKey);
          window.history.replaceState({}, "", window.location.pathname);
          setIsAdmin(true);
          setChecking(false);
          return;
        }
      }

      // Check saved key in localStorage
      const saved = localStorage.getItem("uhq_admin_key");
      if (saved) {
        const { isAdmin: valid } = await api.verifyAdmin(saved).catch(() => ({ isAdmin: false }));
        setIsAdmin(valid);
        if (!valid) localStorage.removeItem("uhq_admin_key");
      }

      setChecking(false);
    }
    check();
  }, []);

  return (
    <AuthContext.Provider value={{ isAdmin, checking }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
