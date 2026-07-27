import { request } from "./http";

export async function deleteExam(id: number): Promise<void> {
  await request<void>(
    `/examenes/${id}`,
    { method: "DELETE" },
    "Error al eliminar el examen"
  );
}
