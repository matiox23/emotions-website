import { request } from "./http";

export interface RespuestaDTO {
  pregunta_id: number;
  opcion_id: number;
}

export interface ResultadoRequest {
  usuario_id: number;
  respuestas: RespuestaDTO[];
}

export interface ResultadoResponse {
  puntaje: number;
  detalles: {
    pregunta_id: number;
    correcta: boolean;
  }[];
}

export async function enviarRespuestas(
  examenId: number,
  payload: ResultadoRequest
): Promise<ResultadoResponse> {
  return request<ResultadoResponse>(
    `/examenes/${examenId}/resultados`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Error al enviar las respuestas."
  );
}
