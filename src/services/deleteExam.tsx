// src/services/deleteExam.ts
export async function deleteExam(id: number): Promise<void> {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/examenes/${id}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Error al eliminar el examen");
    }
  } catch (error) {
    console.error("Error eliminando el examen:", error);
    throw error;
  }
}
