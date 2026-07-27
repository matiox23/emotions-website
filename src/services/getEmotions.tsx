import { request } from "./http";

export interface EmotionResponse {
  angry: number;
  disgust: number;
  dominant_emotions: string;
  fear: number;
  happy: number;
  id: number;
  id_usuario: number;
  neutral: number;
  sad: number;
  surprise: number;
}

export async function getAllEmotions(): Promise<EmotionResponse[]> {
  return request<EmotionResponse[]>(
    "/emotions",
    { method: "GET" },
    "Error al obtener las emociones."
  );
}
