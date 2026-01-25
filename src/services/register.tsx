export interface UserRegistrationData {
  correo: string;
  nombre: string;
  apellido: string;
  password: string;
  sexo: string;
  tipo_usuario: string;
}

export interface UserResponse {
  id: number;
  correo: string;
  nombre: string;
  apellido: string;
  sexo: string;
  fecha_registro: string; // ISO string format expected
  tipo_usuario: string;
}

export async function registerUser(
  data: UserRegistrationData
): Promise<UserResponse> {
  console.log("Registrando usuario...");

  const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    if (response.status === 409) {
      throw new Error("Correo ya registrado.");
    }
    throw new Error("Error en el registro de usuario.");
  }

  const result: UserResponse = await response.json();

  // Formatear la fecha en ISO para asegurarse de la consistencia
  result.fecha_registro = new Date(result.fecha_registro).toISOString();

  return result;
}
