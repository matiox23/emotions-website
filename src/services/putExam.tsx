import { request } from "./http";

export type OpcionRespuesta = {
  id?: number; // Opcional si es una nueva opción
  texto: string;
  es_correcta: boolean;
};

export type Pregunta = {
  id?: number; // Opcional si es una nueva pregunta
  texto: string;
  opciones_respuesta: OpcionRespuesta[];
};

export type ExamUpdateDTO = {
  titulo: string;
  descripcion: string;
  preguntas: Pregunta[];
};

/**
 * Valida el objeto ExamUpdateDTO antes de enviarlo al backend.
 * @param exam - El examen que se validará.
 */
function validateExam(exam: ExamUpdateDTO): void {
  if (!exam.titulo || exam.titulo.trim() === "") {
    throw new Error("El título del examen no puede estar vacío.");
  }

  if (!exam.preguntas || exam.preguntas.length === 0) {
    throw new Error("El examen debe contener al menos una pregunta.");
  }

  exam.preguntas.forEach((pregunta, index) => {
    if (!pregunta.texto || pregunta.texto.trim() === "") {
      throw new Error(
        `El texto de la pregunta en la posición ${
          index + 1
        } no puede estar vacío.`
      );
    }

    if (
      !pregunta.opciones_respuesta ||
      pregunta.opciones_respuesta.length === 0
    ) {
      throw new Error(
        `La pregunta en la posición ${
          index + 1
        } debe tener al menos una opción de respuesta.`
      );
    }

    const tieneRespuestaCorrecta = pregunta.opciones_respuesta.some(
      (opcion) => opcion.es_correcta
    );
    if (!tieneRespuestaCorrecta) {
      throw new Error(
        `La pregunta en la posición ${
          index + 1
        } debe tener al menos una respuesta correcta.`
      );
    }

    pregunta.opciones_respuesta.forEach((opcion, opcionIndex) => {
      if (!opcion.texto || opcion.texto.trim() === "") {
        throw new Error(
          `El texto de la opción en la posición ${
            opcionIndex + 1
          } de la pregunta ${index + 1} no puede estar vacío.`
        );
      }
    });
  });
}

export async function updateExam(
  examenId: number,
  updatedExam: ExamUpdateDTO
): Promise<void> {
  // Validar que el ID del examen sea válido
  if (!examenId || examenId <= 0) {
    throw new Error("El ID del examen no es válido.");
  }

  // Validar la estructura y contenido del examen
  validateExam(updatedExam);

  await request<void>(
    `/examenes/${examenId}`,
    {
      method: "PUT",
      body: JSON.stringify(updatedExam),
    },
    `Error inesperado al actualizar el examen con ID: ${examenId}`
  );
}
