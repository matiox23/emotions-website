import { memo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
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
  PenTool,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "./auth/useAuth";

interface AppSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const PANEL_ITEMS: { tab: string; label: string; icon: LucideIcon }[] = [
  { tab: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { tab: "students", label: "Estudiantes", icon: Users },
  { tab: "evaluation", label: "Ver Resultados", icon: ClipboardList },
  { tab: "notifications", label: "Notificaciones", icon: Bell },
];

const EXAM_ITEMS: { tab: string; label: string; icon: LucideIcon }[] = [
  { tab: "createExam", label: "Crear Exámenes", icon: ClipboardCheck },
  { tab: "verExamenes", label: "Ver Exámenes", icon: List },
  { tab: "EmocionesDetectadas", label: "Ver Emociones", icon: Smile },
];

function AppSidebar({ activeTab, setActiveTab }: AppSidebarProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <PenTool className="h-5 w-5 text-primary" />
          <span className="font-semibold">FaceNet</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Panel</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {PANEL_ITEMS.map(({ tab, label, icon: Icon }) => (
                <SidebarMenuItem key={tab}>
                  <SidebarMenuButton
                    isActive={activeTab === tab}
                    onClick={() => setActiveTab(tab)}
                  >
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Exámenes</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {EXAM_ITEMS.map(({ tab, label, icon: Icon }) => (
                <SidebarMenuItem key={tab}>
                  <SidebarMenuButton
                    isActive={activeTab === tab}
                    onClick={() => setActiveTab(tab)}
                  >
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <SidebarMenuButton className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                  <LogOut />
                  <span>Cerrar Sesión</span>
                </SidebarMenuButton>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tendrás que iniciar sesión de nuevo para volver a acceder
                    al panel.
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
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

export default memo(AppSidebar);
