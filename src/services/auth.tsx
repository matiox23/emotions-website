import { request } from "./http";

interface LoginCredentials {
  correo: string;
  password: string;
  tipo_usuario: string;
}

interface LoginResponse {
  correo: string;
  id: number;
  nombre: string;
  tipo_usuario: string;
}

export async function loginUser(
  credentials: LoginCredentials
): Promise<LoginResponse> {
  return request<LoginResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(credentials),
    },
    "Error en el inicio de sesión"
  );
}
