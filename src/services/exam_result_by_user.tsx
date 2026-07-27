import { request } from "./http";

export type ResultadoPorUsuario = {
  resultado_id: number;
  examen_id: number;
  examen_nombre: string;
  usuario_nombre: string;
  usuario_apellido: string;
  puntaje: number;
  fecha: string; // ISO string
};

/**
 * Obtiene los resultados de un usuario por su ID desde el endpoint `/usuarios/{usuario_id}/resultados`.
 */
export async function getResultadosByUsuarioId(
  usuarioId: number
): Promise<ResultadoPorUsuario[]> {
  return request<ResultadoPorUsuario[]>(
    `/usuarios/${usuarioId}/resultados`,
    { method: "GET" },
    "No hay ningún examen resuelto."
  );
}
