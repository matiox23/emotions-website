export interface Usuario {
  id: string;
  nombre: string;
  // Otros campos si los necesitas
}

export async function getUserById(usuario_id: string): Promise<Usuario> {
  console.log("Obteniendo datos del usuario con ID:", usuario_id); // Verificar el ID solicitado

  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/users/${usuario_id}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error("Error al obtener el usuario");
  }

  const userData = await response.json();
  console.log("Usuario obtenido:", userData); // Verificar que el nombre esté aquí
  return userData;
}
