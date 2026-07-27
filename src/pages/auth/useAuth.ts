import { createContext, useContext } from "react";

export interface AuthUser {
  id: number;
  correo: string;
  nombre: string;
  apellido?: string;
  tipo_usuario: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (
    correo: string,
    password: string,
    tipo_usuario: string
  ) => Promise<AuthUser>;
  setSession: (user: AuthUser) => void;
  logout: () => void;
}

export const AUTH_STORAGE_KEY = "emotions.auth.v1";

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
}

export function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}
