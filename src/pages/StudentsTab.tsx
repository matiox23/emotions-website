import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react"; // Importa el icono de carga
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

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 12,
    },
  },
};

export default function StudentsTab() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Estados para la paginación
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 5; // Número de estudiantes por página

  // Calcular los índices para la paginación
  const indexOfLastStudent = currentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = students.slice(
    indexOfFirstStudent,
    indexOfLastStudent
  );

  // Total de páginas
  const totalPages = Math.ceil(students.length / studentsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  useEffect(() => {
    // Fetch students data using the service
    getAllStudents()
      .then((data) => {
        setStudents(data);
      })
      .catch((error) => {
        console.error("Error fetching students:", error);
      })
      .finally(() => {
        setIsLoading(false); // Set loading to false once the data is fetched
      });
  }, []);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 p-6 bg-gray-50 min-h-screen"
    >
      <motion.h2
        variants={itemVariants}
        className="text-3xl font-bold mb-6 text-customBlue"
      >
        Estudiantes Registrados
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
        <motion.div variants={itemVariants}>
          <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-lg">
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="text-left p-4 font-semibold text-gray-600">
                      Código Estudiante
                    </th>
                    <th className="text-left p-4 font-semibold text-gray-600">
                      Nombre Completo
                    </th>
                    <th className="text-left p-4 font-semibold text-gray-600">
                      Correo Electrónico
                    </th>
                    <th className="text-left p-4 font-semibold text-gray-600">
                      Tipo de Usuario
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentStudents.map((student, index) => (
                    <motion.tr
                      key={student.id}
                      variants={itemVariants}
                      custom={index}
                      whileHover={{
                        backgroundColor: "rgba(59, 130, 246, 0.05)",
                      }}
                      className="border-b border-gray-200 last:border-b-0"
                    >
                      <td className="p-4">
                        {"000000000"}
                        {student.id}
                      </td>
                      <td className="p-4">{student.nombre}</td>
                      <td className="p-4">{student.correo}</td>
                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            student.tipo_usuario === "estudiante"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {student.tipo_usuario === "estudiante"
                            ? "Estudiante"
                            : "Profesor"}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
          {/* Paginación */}
          <div className="flex justify-between items-center mt-4">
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
            <p className="text-gray-600">
              Página {currentPage} de {totalPages}
            </p>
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
        </motion.div>
      )}
    </motion.div>
  );
}
