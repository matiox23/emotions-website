import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react"; // Icono de carga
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
      className="space-y-6"
    >
      <motion.h2
        className="text-2xl font-bold mb-6 text-customBlue"
        variants={cardVariants}
      >
        Notificaciones de Registro de Estudiantes
      </motion.h2>

      {isLoading ? (
        <motion.div
          className="flex justify-center items-center h-64"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        </motion.div>
      ) : (
        <>
          <motion.div variants={cardVariants}>
            <Card className="hover:shadow-lg transition-shadow duration-300">
              <CardContent>
                <motion.ul
                  className="space-y-4"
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
                      className="flex flex-col border-b pb-2 transition-transform duration-300"
                    >
                      <div>
                        <strong>Nombre Completo:</strong> {notification.nombre}{" "}
                        {notification.apellido}
                      </div>
                      <div>
                        <strong>Correo:</strong> {notification.correo}
                      </div>
                      <div>
                        <strong>Código Estudiante:</strong> {"00000000"}
                        {notification.id}
                      </div>
                      <div>
                        <strong>Sexo:</strong>{" "}
                        {notification.sexo.charAt(0).toUpperCase() +
                          notification.sexo.slice(1).toLocaleLowerCase()}
                      </div>
                      <div>
                        <strong>Tipo de Usuario:</strong>{" "}
                        {notification.tipo_usuario.charAt(0).toUpperCase() +
                          notification.tipo_usuario.slice(1).toLowerCase()}
                      </div>
                      <div className="">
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
          <div className="flex justify-center items-center mt-4 space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-md text-sm ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              Anterior
            </button>
            {Array.from({ length: totalPages }, (_, index) => (
              <button
                key={index + 1}
                onClick={() => handlePageChange(index + 1)}
                className={`px-3 py-1 rounded-md ${
                  currentPage === index + 1
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-600 hover:bg-blue-600 hover:text-white"
                }`}
              >
                {index + 1}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-md text-sm ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              Siguiente
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
}
