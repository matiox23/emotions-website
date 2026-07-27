import { request } from "./http";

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
  return request<PasswordChangeResponse>(
    "/users/change-password",
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
    "Error al cambiar la contraseña"
  );
}
