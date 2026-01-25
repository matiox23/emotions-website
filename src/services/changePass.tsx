interface PasswordChangeData {
  correo: string;
  old_password: string;
  new_password: string;
}

interface PasswordChangeResponse {
  message: string;
  status: string;
}

export async function changePassword(
  data: PasswordChangeData
): Promise<PasswordChangeResponse> {
  console.log("Enviando solicitud de cambio de contraseña:", data); // Log para ver los datos enviados

  const response = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/users/change-password`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    throw new Error("Error al cambiar la contraseña");
  }

  const responseData = await response.json();
  return responseData;
}
