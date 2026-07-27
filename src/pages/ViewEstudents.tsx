"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardCheck, BookOpen, LogOut } from "lucide-react";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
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
import { Separator } from "@/components/ui/separator";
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
import ExamenesEstudiantes from "./getExamsStudent.tsx";
import NotasEstudiante from "./NotasEstudiante";
import { useAuth } from "./auth/useAuth";

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState("examenes");
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const displayName = user
    ? `${user.nombre} ${user.apellido ?? ""}`.trim()
    : "Estudiante";

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="px-2 py-1.5">
            <p className="font-semibold truncate">{displayName}</p>
            <p className="text-xs text-muted-foreground">Estudiante</p>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Panel</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={activeTab === "examenes"}
                    onClick={() => setActiveTab("examenes")}
                  >
                    <ClipboardCheck />
                    <span>Exámenes</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={activeTab === "notas"}
                    onClick={() => setActiveTab("notas")}
                  >
                    <BookOpen />
                    <span>Notas</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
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
                      Tendrás que iniciar sesión de nuevo para volver a ver
                      tus exámenes.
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
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <h1 className="text-sm font-medium">
            {activeTab === "examenes" ? "Exámenes" : "Notas"}
          </h1>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 bg-muted/30">
          {activeTab === "examenes" && <ExamenesEstudiantes />}
          {activeTab === "notas" && (
            <div className="text-center">
              <h2 className="text-xl md:text-2xl font-bold text-foreground mb-4">
                Notas del Estudiante
              </h2>
              <p className="mb-6 text-muted-foreground">
                Aquí puedes ver tus notas obtenidas en los exámenes.
              </p>
              <NotasEstudiante />
            </div>
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
