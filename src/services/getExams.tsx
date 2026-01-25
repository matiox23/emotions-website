export type OpcionRespuesta = {
  id: number;
  texto: string;
  es_correcta: boolean;
};

export type Pregunta = {
  id: number;
  texto: string;
  opciones_respuesta: OpcionRespuesta[];
};

export type Exam = {
  id: number;
  titulo: string;
  descripcion: string;
  fecha_creacion: string;
  preguntas: Pregunta[];
};

export async function getAllExams(): Promise<Exam[]> {
  console.log("Obteniendo lista de exámenes...");

  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/examenes`, // Ajusta la ruta según tu backend
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Error al obtener la lista de exámenes");
  }

  const data = await response.json();
  return data.examenes; // Asegúrate de devolver el array de exámenes desde el objeto recibido
}
