"use client";

import { useState, useEffect } from "react";
import { ClipboardCheck, BookOpen, LogOut, Menu } from "lucide-react";
import ExamenesEstudiantes from "./getExamsStudent.tsx";
import NotasEstudiante from "./NotasEstudiante";

export default function StudentDashboard() {
  const [activeTab, setActiveTab] = useState("examenes");
  const [user, setUser] = useState<{ nombre: string; apellido: string } | null>(
    null
  );
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setUser(user);
    }
  }, []);

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "¿Estás seguro de que deseas cerrar sesión?"
    );
    if (confirmLogout) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      window.location.href = "/login"; // Redirige a la página de inicio de sesión
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex flex-col md:flex-row bg-gray-100 text-gray-800 min-h-screen w-screen overflow-x-hidden">
      {/* Mobile Header */}
      <header className="md:hidden bg-blue-600 p-4 flex justify-between items-center">
        <h1 className="text-lg font-bold text-white">
          {user ? `${user.nombre} ${user.apellido}` : "Estudiante"}
        </h1>
        <button
          onClick={toggleSidebar}
          className="text-white"
          aria-label="Toggle Sidebar"
        >
          <Menu className="h-6 w-6" />
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          isSidebarOpen ? "block" : "hidden"
        } md:block w-full md:w-64 bg-blue-600 p-6 flex flex-col shadow-md transition-transform duration-300`}
      >
        <h1 className="text-lg font-bold text-center mb-6 hidden md:block text-white">
          {user ? `${user.nombre} ${user.apellido}` : "Estudiante"}
        </h1>
        <nav className="space-y-4">
          <button
            onClick={() => {
              setActiveTab("examenes");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center px-4 py-2 rounded-md text-white ${
              activeTab === "examenes"
                ? "bg-blue-500 font-bold shadow-lg"
                : "hover:bg-blue-700 transition"
            }`}
          >
            <ClipboardCheck className="mr-2 h-5 w-5" />
            Exámenes
          </button>
          <button
            onClick={() => {
              setActiveTab("notas");
              setIsSidebarOpen(false);
            }}
            className={`w-full flex items-center px-4 py-2 rounded-md text-white ${
              activeTab === "notas"
                ? "bg-blue-500 font-bold shadow-lg"
                : "hover:bg-blue-700 transition"
            }`}
          >
            <BookOpen className="mr-2 h-5 w-5" />
            Notas
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-2 rounded-md hover:bg-red-700 transition text-white"
          >
            <LogOut className="mr-2 h-5 w-5" />
            Cerrar Sesión
          </button>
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
