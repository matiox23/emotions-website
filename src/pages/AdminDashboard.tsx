"use client";
import { useState } from "react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import AppSidebar from "./Sidebar";
import DashboardTab from "./DashboardTab";
import StudentsTab from "./StudentsTab";
import EvaluationTab from "./EvaluationTab";
import NotificationsTab from "./NotificationsTab.tsx";
import AdminTab from "./AdminTab";
import CrearExamen from "./CreateExam.tsx";
import VerExamenes from "./ExamView";
import EmocionesDetectadas from "./EmocionesDetectadas";

const TAB_TITLES: Record<string, string> = {
  dashboard: "Dashboard",
  students: "Estudiantes",
  evaluation: "Ver Resultados",
  notifications: "Notificaciones",
  admin: "Administrador",
  createExam: "Crear Exámenes",
  verExamenes: "Ver Exámenes",
  EmocionesDetectadas: "Ver Emociones",
};

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <SidebarProvider>
      <AppSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <h1 className="text-sm font-medium">
            {TAB_TITLES[activeTab] ?? "Panel"}
          </h1>
        </header>
        <main className="flex-1 overflow-auto p-4 md:p-6 bg-muted/30">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="dashboard">
              <DashboardTab />
            </TabsContent>
            <TabsContent value="students">
              <StudentsTab />
            </TabsContent>
            <TabsContent value="evaluation">
              <EvaluationTab />
            </TabsContent>
            <TabsContent value="notifications">
              <NotificationsTab />
            </TabsContent>
            <TabsContent value="admin">
              <AdminTab />
            </TabsContent>
            <TabsContent value="createExam">
              <CrearExamen />
            </TabsContent>
            <TabsContent value="verExamenes">
              <VerExamenes />
            </TabsContent>
            <TabsContent value="EmocionesDetectadas">
              <EmocionesDetectadas />
            </TabsContent>
          </Tabs>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
