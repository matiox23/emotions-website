import { request } from "./http";

export interface Usuario {
  id: string;
  nombre: string;
  // Otros campos si los necesitas
}

export async function getUserById(usuario_id: string): Promise<Usuario> {
  return request<Usuario>(
    `/users/${usuario_id}`,
    { method: "GET" },
    "Error al obtener el usuario"
  );
}
