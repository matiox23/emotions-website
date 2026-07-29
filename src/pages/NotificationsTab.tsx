import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { getAllStudents, Student } from "@/services/getAllStudents";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 10 },
};

type StudentNotification = {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  fecha_registro: string;
  sexo: string;
  tipo_usuario: string;
  timestamp: number;
};

export default function NotificationsTab() {
  const [notifications, setNotifications] = useState<StudentNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const notificationsPerPage = 5;

  useEffect(() => {
    const fetchStudentRegistrations = async () => {
      try {
        const students: Student[] = await getAllStudents();

        const studentNotifications = students
          .filter((student) => student.tipo_usuario === "estudiante")
          .map((student) => ({
            id: student.id,
            nombre: student.nombre,
            apellido: student.apellido,
            correo: student.correo,
            fecha_registro: student.fecha_registro,
            sexo: student.sexo,
            tipo_usuario: student.tipo_usuario,
            timestamp: new Date().getTime(),
          }));

        setNotifications(studentNotifications);
      } catch (error) {
        console.error("Error fetching student registrations:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentRegistrations();
  }, []);

  const totalPages = Math.ceil(notifications.length / notificationsPerPage);

  const currentNotifications = notifications.slice(
    (currentPage - 1) * notificationsPerPage,
    currentPage * notificationsPerPage
  );

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="flex flex-col gap-6"
    >
      <motion.h2
        className="text-2xl font-bold mb-6 text-primary"
        variants={cardVariants}
      >
        Notificaciones de Registro de Estudiantes
      </motion.h2>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : (
        <>
          <motion.div variants={cardVariants}>
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardContent>
                <motion.ul
                  className="flex flex-col gap-4"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={containerVariants}
                >
                  {currentNotifications.map((notification) => (
                    <motion.li
                      key={notification.id}
                      variants={itemVariants}
                      whileHover={{ scale: 1.02 }}
                      className="flex flex-col gap-1 border-b pb-2 transition-transform duration-300"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {notification.nombre} {notification.apellido}
                        </span>
                        <Badge variant="secondary">
                          {notification.tipo_usuario.charAt(0).toUpperCase() +
                            notification.tipo_usuario.slice(1).toLowerCase()}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <strong>Correo:</strong> {notification.correo}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <strong>Código Estudiante:</strong> {"00000000"}
                        {notification.id}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <strong>Sexo:</strong>{" "}
                        {notification.sexo.charAt(0).toUpperCase() +
                          notification.sexo.slice(1).toLocaleLowerCase()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <strong>Fecha y Hora de Registro:</strong>{" "}
                        {new Date(notification.fecha_registro).toLocaleString()}
                      </div>
                    </motion.li>
                  ))}
                </motion.ul>
              </CardContent>
            </Card>
          </motion.div>

          {/* Paginado */}
          <div className="flex justify-center items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Anterior
            </Button>
            {Array.from({ length: totalPages }, (_, index) => (
              <Button
                key={index + 1}
                variant={currentPage === index + 1 ? "default" : "outline"}
                size="sm"
                onClick={() => handlePageChange(index + 1)}
                className={cn("w-9")}
              >
                {index + 1}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Siguiente
            </Button>
          </div>
        </>
      )}
    </motion.div>
  );
}
