import { request } from "./http";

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
  return request<AnalyzeEmotionResponse>(
    "/emotions/analyze",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
    "Error al analizar la emoción."
  );
}
