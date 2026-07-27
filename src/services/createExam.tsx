import { request } from "./http";

export interface CrearOpcionRespuestaDTO {
  texto: string;
  es_correcta: boolean;
}

export interface CrearPreguntaDTO {
  texto: string;
  opciones_respuesta: CrearOpcionRespuestaDTO[];
}

export interface ExamenResponse {
  id: number;
  titulo: string;
  descripcion: string | null;
  fecha_creacion: string; // ISO string format expected
  preguntas: PreguntaResponse[];
}

export interface PreguntaResponse {
  id: number;
  texto: string;
  opciones_respuesta: OpcionRespuestaResponse[];
}

export interface OpcionRespuestaResponse {
  id: number;
  texto: string;
  es_correcta: boolean;
}

export interface CrearExamenDTO {
  titulo: string;
  descripcion?: string;
  preguntas: CrearPreguntaDTO[];
}

export async function crearExamen(
  data: CrearExamenDTO
): Promise<ExamenResponse> {
  const result = await request<ExamenResponse>(
    "/examenes",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    "Error al crear el examen."
  );

  // Formatear la fecha de creación en ISO para consistencia
  result.fecha_creacion = new Date(result.fecha_creacion).toISOString();

  return result;
}
