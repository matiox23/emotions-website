// src/pages/auth/AuthContext.tsx
import { useState, useMemo, useCallback, type ReactNode } from "react";
import { loginUser } from "@/services/auth";
import {
  AuthContext,
  readStoredUser,
  AUTH_STORAGE_KEY,
  type AuthUser,
  type AuthContextType,
} from "./useAuth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());

  const setSession = useCallback((nextUser: AuthUser) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (correo: string, password: string, tipo_usuario: string) => {
      const response = await loginUser({ correo, password, tipo_usuario });
      const nextUser: AuthUser = {
        id: response.id,
        correo: response.correo,
        nombre: response.nombre,
        tipo_usuario: response.tipo_usuario,
      };
      setSession(nextUser);
      return nextUser;
    },
    [setSession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isAuthenticated: user !== null,
      login,
      setSession,
      logout,
    }),
    [user, login, setSession, logout]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}
