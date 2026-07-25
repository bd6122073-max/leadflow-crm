import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem("leadflow_token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me", token)
      .then((res) => setUser(res.user))
      .catch(() => {
        setToken(null);
        sessionStorage.removeItem("leadflow_token");
      })
      .finally(() => setLoading(false));
  }, [token]);

  async function login(email, password) {
    const res = await api.post("/auth/login", { email, password });
    setToken(res.token);
    setUser(res.user);
    sessionStorage.setItem("leadflow_token", res.token);
  }

  function logout() {
    setToken(null);
    setUser(null);
    sessionStorage.removeItem("leadflow_token");
  }

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
