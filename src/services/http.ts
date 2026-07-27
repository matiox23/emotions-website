const BASE_URL = import.meta.env.VITE_BACKEND_URL;

export class HttpError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

async function parseErrorMessage(
  response: Response,
  fallback: string
): Promise<string> {
  const text = await response.text();
  if (!text) return fallback;

  try {
    const data = JSON.parse(text) as {
      message?: string;
      error?: string;
      description?: string;
    };
    return data.message ?? data.error ?? data.description ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Cliente fetch compartido para todos los servicios: concatena
 * VITE_BACKEND_URL, agrega Content-Type y convierte respuestas no-ok
 * en un HttpError con el mensaje real del backend (sin enmascarar el
 * error si el cuerpo no es JSON).
 */
export async function request<T>(
  path: string,
  init: RequestInit = {},
  fallbackErrorMessage = "Ocurrió un error en la solicitud."
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response, fallbackErrorMessage);
    throw new HttpError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
