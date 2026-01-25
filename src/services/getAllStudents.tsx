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
  console.log("Obteniendo lista de estudiantes...");

  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/users/students`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Error al obtener la lista de estudiantes");
  }

  const data = await response.json();
  return data;
}
