// src/services/resultService.ts

export type ResultadoPorUsuario = {
  resultado_id: number;
  examen_id: number;
  examen_nombre: string;
  usuario_nombre: string;
  usuario_apellido: string;
  puntaje: number;
  fecha: string; // ISO string
};

/**
 * Obtiene los resultados de un usuario por su ID desde el endpoint `/usuarios/{usuario_id}/resultados`.
 *
 * @param usuarioId El ID del usuario.
 * @returns Una promesa con los resultados del usuario.
 */
export async function getResultadosByUsuarioId(
  usuarioId: number
): Promise<ResultadoPorUsuario[]> {
  console.log(`Obteniendo resultados para el usuario con ID: ${usuarioId}...`);

  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/usuarios/${usuarioId}/resultados`, // Ajusta esta URL según tu backend
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(
      errorData.error || `NO HAY NINGUN EXAMEN RESUELTO`
      //  ${usuarioId}
    );
  }

  const data: ResultadoPorUsuario[] = await response.json();
  return data;
}
