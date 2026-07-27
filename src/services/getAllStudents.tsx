import { request } from "./http";

export type Student = {
  id: number;
  nombre: string;
  correo: string;
  tipo_usuario: string;
  apellido: string;
  sexo: string;
  fecha_registro: string;
  dominantEmotion?: string; // Propiedad opcional para la emoción dominante
};

export async function getAllStudents(): Promise<Student[]> {
  return request<Student[]>(
    "/users/students",
    { method: "GET" },
    "Error al obtener la lista de estudiantes"
  );
}
