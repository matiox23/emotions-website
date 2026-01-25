import { Button } from "@/components/ui/button";
import {
  List,
  Smile,
  LayoutDashboard,
  Users,
  ClipboardList,
  Bell,
  LogOut,
  ClipboardCheck,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  closeSidebarIfMobile: () => void; // Función para cerrar la barra lateral en móvil
  setActiveTab: (tab: string) => void; // Función para cambiar la pestaña activa
}

export default function Sidebar({
  isOpen,
  closeSidebarIfMobile,
  setActiveTab,
}: SidebarProps) {
  // Lógica para cerrar sesión
  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "¿Estás seguro de que deseas cerrar sesión?"
    );
    if (confirmLogout) {
      localStorage.removeItem("authToken"); // Elimina el token de autenticación
      localStorage.removeItem("user"); // Elimina los datos del usuario
      window.location.href = "/login"; // Redirige a la página de inicio de sesión
    }
  };

  return (
    <aside
      className={`${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-[#1E3A8A] to-[#1E40AF] text-white p-6 overflow-y-auto transition-transform duration-300 ease-in-out`}
    >
      <nav className="space-y-8">
        <Button
          variant="ghost"
          className="w-full justify-start text-[#E0F2FE] hover:bg-[#2563EB] hover:text-white bg-gray-800"
          onClick={() => {
            setActiveTab("dashboard");
            closeSidebarIfMobile();
          }}
        >
          <LayoutDashboard className="mr-2 h-4 w-4 text-[#BFDBFE]" /> Dashboard
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start text-[#E0F2FE] hover:bg-[#2563EB] hover:text-white bg-gray-800"
          onClick={() => {
            setActiveTab("students");
            closeSidebarIfMobile();
          }}
        >
          <Users className="mr-2 h-4 w-4 text-[#BFDBFE]" /> Estudiantes
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start text-[#E0F2FE] hover:bg-[#2563EB] hover:text-white bg-gray-800"
          onClick={() => {
            setActiveTab("evaluation");
            closeSidebarIfMobile();
          }}
        >
          <ClipboardList className="mr-2 h-4 w-4 text-[#BFDBFE]" /> Ver
          Resultados
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start text-[#E0F2FE] hover:bg-[#2563EB] hover:text-white bg-gray-800"
          onClick={() => {
            setActiveTab("notifications");
            closeSidebarIfMobile();
          }}
        >
          <Bell className="mr-2 h-4 w-4 text-[#BFDBFE]" /> Notificaciones
        </Button>

        <Button
          variant="ghost"
          className="w-full justify-start text-[#E0F2FE] hover:bg-[#2563EB] hover:text-white bg-gray-800"
          onClick={() => {
            setActiveTab("createExam");
            closeSidebarIfMobile();
          }}
        >
          <ClipboardCheck className="mr-2 h-4 w-4 text-[#BFDBFE]" /> Crear
          Exámenes
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start text-[#E0F2FE] hover:bg-[#2563EB] hover:text-white bg-gray-800"
          onClick={() => {
            setActiveTab("verExamenes");
            closeSidebarIfMobile();
          }}
        >
          <List className="mr-2 h-4 w-4 text-[#BFDBFE]" /> Ver Exámenes
        </Button>

        <Button
          variant="ghost"
          className="w-full justify-start text-[#E0F2FE] hover:bg-[#2563EB] hover:text-white bg-gray-800"
          onClick={() => {
            setActiveTab("EmocionesDetectadas");
            closeSidebarIfMobile();
          }}
        >
          <Smile className="mr-2 h-4 w-4 text-[#BFDBFE]" /> Ver Emociones
        </Button>
        {/* Botón para Cerrar Sesión */}
        <Button
          variant="ghost"
          className="w-full justify-start text-[#E0F2FE] hover:bg-[#DC2626] hover:text-white bg-gray-800"
          onClick={handleLogout} // Llama directamente a la lógica de cierre de sesión
        >
          <LogOut className="mr-2 h-4 w-4 text-[#ff0000d8]" /> Cerrar Sesión
        </Button>
      </nav>
    </aside>
  );
}
