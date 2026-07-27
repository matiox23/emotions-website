"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardCheck, BookOpen, LogOut, Menu } from "lucide-react";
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
import { cn } from "@/lib/utils";
import ExamenesEstudiantes from "./getExamsStudent.tsx";
import NotasEstudiante from "./NotasEstudiante";
import { useAuth } from "./auth/useAuth";

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState("examenes");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const toggleSidebar = () => setIsSidebarOpen((open) => !open);

  return (
    <div className="flex flex-col md:flex-row bg-gray-100 text-gray-800 min-h-screen w-screen overflow-x-hidden">
      {/* Mobile Header */}
      <header className="md:hidden bg-blue-600 p-4 flex justify-between items-center">
        <h1 className="text-lg font-bold text-white">
          {user ? `${user.nombre} ${user.apellido ?? ""}`.trim() : "Estudiante"}
        </h1>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="text-white hover:bg-blue-700 hover:text-white"
          aria-label="Alternar barra lateral"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </header>

      {/* Sidebar */}
      <aside
        className={cn(
          isSidebarOpen ? "block" : "hidden",
          "md:block w-full md:w-64 bg-blue-600 p-6 flex flex-col shadow-md transition-transform duration-300"
        )}
      >
        <h1 className="text-lg font-bold text-center mb-6 hidden md:block text-white">
          {user ? `${user.nombre} ${user.apellido ?? ""}`.trim() : "Estudiante"}
        </h1>
        <nav className="flex flex-col gap-4">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-white hover:bg-blue-700 hover:text-white",
              activeTab === "examenes" && "bg-blue-500 font-bold shadow-lg hover:bg-blue-500"
            )}
            onClick={() => {
              setActiveTab("examenes");
              setIsSidebarOpen(false);
            }}
          >
            <ClipboardCheck className="mr-2 h-5 w-5" />
            Exámenes
          </Button>
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start text-white hover:bg-blue-700 hover:text-white",
              activeTab === "notas" && "bg-blue-500 font-bold shadow-lg hover:bg-blue-500"
            )}
            onClick={() => {
              setActiveTab("notas");
              setIsSidebarOpen(false);
            }}
          >
            <BookOpen className="mr-2 h-5 w-5" />
            Notas
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-start text-white hover:bg-red-700 hover:text-white"
              >
                <LogOut className="mr-2 h-5 w-5" />
                Cerrar Sesión
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Cerrar sesión?</AlertDialogTitle>
                <AlertDialogDescription>
                  Tendrás que iniciar sesión de nuevo para volver a ver tus
                  exámenes.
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

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 bg-white shadow-lg rounded-md m-4 overflow-auto">
        {activeTab === "examenes" && <ExamenesEstudiantes />}
        {activeTab === "notas" && (
          <div className="text-center">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-4">
              Notas del Estudiante
            </h2>
            <p className="mb-6 text-gray-600">
              Aquí puedes ver tus notas obtenidas en los exámenes.
            </p>
            <NotasEstudiante />
          </div>
        )}
      </main>
    </div>
  );
}
