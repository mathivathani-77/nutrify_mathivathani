import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

// Reads { id, role, email } out of the JWT your /login route signs
function decode(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("nutrify_token"));
  const user = token ? decode(token) : null;

  const login = (t) => {
    localStorage.setItem("nutrify_token", t);
    setToken(t);
  };
  const logout = () => {
    localStorage.removeItem("nutrify_token");
    setToken(null);
  };

  return <AuthContext.Provider value={{ token, user, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);