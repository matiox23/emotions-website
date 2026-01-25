// src/services/resultService.ts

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
   * Obtiene todos los resultados desde el endpoint `/api/resultados`.
   */
  export async function getAllResultados(): Promise<Resultado[]> {
    console.log("Obteniendo todos los resultados...");
  
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/resultados`, // Ajusta esta URL según tu backend
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Error al obtener los resultados");
    }
  
    const data: Resultado[] = await response.json();
    return data;
  }
  