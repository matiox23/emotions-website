import { request } from "./http";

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

interface GetExamsResponse {
  examenes: Exam[];
}

export async function getAllExams(): Promise<Exam[]> {
  const data = await request<GetExamsResponse>(
    "/examenes",
    { method: "GET" },
    "Error al obtener la lista de exámenes"
  );
  return data.examenes;
}
