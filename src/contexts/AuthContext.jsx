// src/contexts/AuthContext.jsx
import { createContext, useContext } from "react";
const AuthContext = createContext({});
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  // Substitua por sua lógica real de autenticação
  const value = { token: "seu-token-aqui", user: { id: 1 } };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}