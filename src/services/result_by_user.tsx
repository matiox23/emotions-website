import { request } from "./http";

export type Resultado = {
  resultado_id: number;
  examen_id: number;
  puntaje: number;
  fecha: string;
  nombre: string;
  apellido: string;
  correo: string;
  examen_nombre: string;
  usuario_id: number;
};

export async function obtenerResultadosConUsuarios(): Promise<Resultado[]> {
  return request<Resultado[]>(
    "/resultados/usuarios",
    { method: "GET" },
    "Hubo un problema al obtener los resultados con usuarios."
  );
}
