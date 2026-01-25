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
  const url = `${
    import.meta.env.VITE_BACKEND_URL
  }/examenes/${examenId}/resultados`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Error al enviar las respuestas.");
    }

    const data: ResultadoResponse = await response.json();
    return data; // Devuelve el puntaje y los detalles.
  } catch (error) {
    console.error("Error en el servicio enviarRespuestas:", error);
    throw error;
  }
}
