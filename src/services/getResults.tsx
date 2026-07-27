import { request } from "./http";

export type DetalleResultado = {
  correcta: boolean;
  pregunta_id: number;
};

export type Resultado = {
  usuario_id: number;
  examen_id: number;
  puntaje: number;
  fecha: string; // ISO string
  detalles: DetalleResultado[];
};

/**
 * Obtiene todos los resultados desde el endpoint `/resultados`.
 */
export async function getAllResultados(): Promise<Resultado[]> {
  return request<Resultado[]>(
    "/resultados",
    { method: "GET" },
    "Error al obtener los resultados"
  );
}
