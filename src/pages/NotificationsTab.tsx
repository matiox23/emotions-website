import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import Pagination from "@/components/Pagination";
import { motion } from "framer-motion";
import { BellRing } from "lucide-react";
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

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="flex flex-col gap-6"
    >
      <motion.div variants={cardVariants}>
        <p className="text-sm text-muted-foreground">
          {notifications.length} registro
          {notifications.length === 1 ? "" : "s"} de estudiante
          {notifications.length === 1 ? "" : "s"}.
        </p>
      </motion.div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <motion.div variants={cardVariants}>
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BellRing />
              </EmptyMedia>
              <EmptyTitle>Sin notificaciones</EmptyTitle>
              <EmptyDescription>
                Los nuevos registros de estudiantes aparecerán aquí.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </motion.div>
      ) : (
        <>
          <motion.div variants={cardVariants}>
            <Card className="hover:shadow-md transition-shadow duration-300">
              <CardContent>
                <motion.ul
                  className="flex flex-col divide-y divide-border"
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={containerVariants}
                >
                  {currentNotifications.map((notification) => (
                    <motion.li
                      key={notification.id}
                      variants={itemVariants}
                      className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">
                          {notification.nombre} {notification.apellido}
                        </span>
                        <Badge variant="secondary" className="shrink-0">
                          {notification.tipo_usuario.charAt(0).toUpperCase() +
                            notification.tipo_usuario.slice(1).toLowerCase()}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <strong>Correo:</strong> {notification.correo}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <strong>Código Estudiante:</strong>{" "}
                        {`ID-${String(notification.id).padStart(6, "0")}`}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <strong>Sexo:</strong>{" "}
                        {notification.sexo.charAt(0).toUpperCase() +
                          notification.sexo.slice(1).toLocaleLowerCase()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        <strong>Fecha y hora de registro:</strong>{" "}
                        {new Date(notification.fecha_registro).toLocaleString()}
                      </div>
                    </motion.li>
                  ))}
                </motion.ul>
              </CardContent>
            </Card>
          </motion.div>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}
    </motion.div>
  );
}
