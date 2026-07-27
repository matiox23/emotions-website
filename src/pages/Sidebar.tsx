import { memo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import { useAuth } from "./auth/useAuth";

interface SidebarProps {
  isOpen: boolean;
  closeSidebarIfMobile: () => void; // Función para cerrar la barra lateral en móvil
  setActiveTab: (tab: string) => void; // Función para cambiar la pestaña activa
}

function Sidebar({ isOpen, closeSidebarIfMobile, setActiveTab }: SidebarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-[#1E3A8A] to-[#1E40AF] text-white p-6 overflow-y-auto transition-transform duration-300 ease-in-out`}
    >
      <nav className="flex flex-col gap-8">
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
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              className="w-full justify-start text-[#E0F2FE] hover:bg-[#DC2626] hover:text-white bg-gray-800"
            >
              <LogOut className="mr-2 h-4 w-4 text-[#ff0000d8]" /> Cerrar
              Sesión
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
              <AlertDialogDescription>
                Tendrás que iniciar sesión de nuevo para volver a acceder al
                panel.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleLogout}>
                Cerrar sesión
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </nav>
    </aside>
  );
}

export default memo(Sidebar);
