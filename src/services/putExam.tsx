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

  try {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/examenes/${examenId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedExam), // Convertir el examen actualizado a JSON
      }
    );

    if (!response.ok) {
      // Obtener detalles del error desde la respuesta del servidor
      const errorData = await response.json().catch(() => null);
      if (response.status === 404) {
        throw new Error(`Examen con ID ${examenId} no encontrado.`);
      } else if (response.status === 400) {
        const errorMsg =
          errorData?.description ||
          "Solicitud inválida. Verifica los datos enviados.";
        throw new Error(errorMsg);
      } else {
        throw new Error(
          `Error inesperado al actualizar el examen con ID: ${examenId}`
        );
      }
    }

    console.log(`Examen con ID ${examenId} actualizado exitosamente.`);
  } catch (error) {
    console.error(`Error al actualizar el examen con ID ${examenId}:`, error);
    throw error; // Lanzar el error para manejarlo en la interfaz
  }
}
