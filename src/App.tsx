import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./pages/auth/AuthContext";
import ProtectedRoute from "./pages/auth/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import { Toaster } from "@/components/ui/sonner";
import LoginForm from "./pages/login";
import Home from "./pages/home";
import Register from "./pages/LoginEstudent";
import Component from "./pages/ChangePass";

const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const ExamInterface = lazy(() => import("./pages/exam-view"));
const ExamenesEstudiantes = lazy(() => import("./pages/ViewEstudents"));

function RouteFallback() {
  return (
    <div className="min-h-screen w-screen flex items-center justify-center">
      <p className="text-muted-foreground">Cargando…</p>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Toaster richColors position="top-center" />
        <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<LoginForm />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<Component />} />
              <Route
                path="/home"
                element={
                  <ProtectedRoute allowedRole="profesor">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/exam"
                element={
                  <ProtectedRoute>
                    <ExamInterface />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/view-estudent"
                element={
                  <ProtectedRoute allowedRole="estudiante">
                    <ExamenesEstudiantes />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
