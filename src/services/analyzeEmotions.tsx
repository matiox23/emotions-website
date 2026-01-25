export interface AnalyzeEmotionRequest {
  id_usuario: number;
  img_base64: string;
}

export interface AnalyzeEmotionResponse {
  emotion: string;
  confidence: number;
}

export async function analyzeEmotion(
  payload: AnalyzeEmotionRequest
): Promise<AnalyzeEmotionResponse> {
  const url = `${import.meta.env.VITE_BACKEND_URL}/emotions/analyze`;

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
      throw new Error(errorData.message || "Error al analizar la emoción.");
    }

    const data: AnalyzeEmotionResponse = await response.json();
    return data; // Devuelve la emoción detectada y el nivel de confianza.
  } catch (error) {
    console.error("Error en el servicio analyzeEmotion:", error);
    throw error;
  }
}
