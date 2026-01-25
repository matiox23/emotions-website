export type Resultado = {
  resultado_id: number;
  examen_id: number;
  puntaje: number;
  fecha: string;
  nombre: string;
  apellido: string;
  correo: string;
  examen_nombre: string;
  usuario_id: number; // Agregamos el examen_nombre
};

export async function obtenerResultadosConUsuarios(): Promise<Resultado[]> {
  console.log("Obteniendo resultados con detalles de usuarios...");

  try {
    const response = await fetch(
      `${import.meta.env.VITE_BACKEND_URL}/resultados/usuarios`, // URL configurada en .env
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      // Puedes agregar más detalles sobre el error aquí.
      throw new Error(
        `Error al obtener los resultados con usuarios. Estado: ${response.status}`
      );
    }

    const data: Resultado[] = await response.json();

    // Validación adicional si es necesario (ejemplo: asegurar que los datos son un array)
    if (!Array.isArray(data)) {
      throw new Error("Los datos obtenidos no son un array.");
    }

    return data; // Devuelve los resultados
  } catch (error) {
    // Maneja los errores, mostrando el mensaje del error en la consola.
    console.error("Error en obtenerResultadosConUsuarios:", error);
    throw new Error("Hubo un problema al obtener los resultados con usuarios.");
  }
}
