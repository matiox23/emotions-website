import { HttpError, request } from "./http";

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
  try {
    const result = await request<UserResponse>(
      "/users",
      {
        method: "POST",
        body: JSON.stringify(data),
      },
      "Error en el registro de usuario."
    );

    // Formatear la fecha en ISO para asegurarse de la consistencia
    result.fecha_registro = new Date(result.fecha_registro).toISOString();

    return result;
  } catch (error) {
    if (error instanceof HttpError && error.status === 409) {
      throw new Error("Correo ya registrado.");
    }
    throw error;
  }
}
