export function getUserRole(): string | null {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      return user.role; // Asegúrate de que el objeto `user` tenga un campo `role`
    }
    return null;
  }
  