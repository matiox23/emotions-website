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
    const url = `${import.meta.env.VITE_BACKEND_URL}/emotions`;
  
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Error al obtener las emociones.");
      }
  
      const data: EmotionResponse[] = await response.json();
      return data; // Devuelve las emociones
    } catch (error) {
      console.error("Error en el servicio getAllEmotions:", error);
      throw error;
    }
  }
  