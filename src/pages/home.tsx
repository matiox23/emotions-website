import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BookOpen, CheckCircle, Clock, Menu, PenTool } from "lucide-react";
import { motion } from "framer-motion";

const App: React.FC = () => {
  const navigate = useNavigate();

  const register = () => {
    navigate("/register");
  };

  const login = () => {
    navigate("/login");
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-background text-foreground">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="px-4 lg:px-6 h-14 flex items-center border-b border-border w-full"
      >
        <a className="flex items-center justify-center" href="#">
          <PenTool className="h-6 w-6 text-primary" />
          <span className="ml-2 text-lg font-bold">FaceNet</span>
        </a>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={register}>
            Registrarse
          </Button>
          <Button onClick={login}>Iniciar Sesión</Button>
        </div>
        <Button className="md:hidden ml-2" size="icon" variant="outline">
          <Menu className="h-6 w-6" />
          <span className="sr-only">Toggle navigation menu</span>
        </Button>
      </motion.header>
      <main className="flex-1 w-full">
        <motion.section
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-gradient-to-b from-accent/40 to-background"
        >
          <div className="px-4 md:px-6 w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                  Bienvenido a{" "}
                  <span className="text-primary">FaceNet</span>
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                  La plataforma líder en exámenes virtuales. Evalúa
                  conocimientos de forma segura y eficiente.
                </p>
              </div>
              <div className="flex gap-3 mt-2">
                <Button size="lg" onClick={register}>
                  Empezar ahora
                </Button>
                <Button size="lg" variant="outline" onClick={login}>
                  Iniciar Sesión
                </Button>
              </div>
            </motion.div>
          </div>
        </motion.section>
        <motion.section
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="w-full py-12 md:py-24 lg:py-32 bg-background"
        >
          <div className="px-4 md:px-6 w-full max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-center mb-8">
              Características principales
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 justify-items-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border w-full max-w-xs"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <CheckCircle className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold">Evaluación precisa</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Evalúa conocimientos con preguntas adaptativas y resultados
                  instantáneos.
                </p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border w-full max-w-xs"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold">Control de tiempo</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Gestiona la duración de los exámenes y establece límites de
                  tiempo por pregunta.
                </p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center gap-3 p-4 rounded-lg border border-border w-full max-w-xs"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold">Variedad de formatos</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Crea exámenes con múltiples tipos de preguntas: opción
                  múltiple, verdadero/falso, ensayo, etc.
                </p>
              </motion.div>
            </div>
          </div>
        </motion.section>
      </main>
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t border-border"
      >
        <p className="text-xs text-muted-foreground">
          © 2024 FaceNet. Todos los derechos reservados.
        </p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <a className="text-xs hover:underline underline-offset-4" href="#">
            Términos de servicio
          </a>
          <a className="text-xs hover:underline underline-offset-4" href="#">
            Política de privacidad
          </a>
        </nav>
      </motion.footer>
    </div>
  );
};

export default App;
