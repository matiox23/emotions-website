import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Pagination from "@/components/Pagination";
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
      className="flex flex-col gap-6 p-6 bg-gray-50 min-h-screen"
    >
      <motion.h2
        variants={itemVariants}
        className="text-3xl font-bold text-customBlue"
      >
        Estudiantes Registrados
      </motion.h2>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <motion.div variants={itemVariants} className="flex flex-col gap-4">
          <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-lg">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-100 hover:bg-gray-100">
                    <TableHead>Código Estudiante</TableHead>
                    <TableHead>Nombre Completo</TableHead>
                    <TableHead>Correo Electrónico</TableHead>
                    <TableHead>Tipo de Usuario</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentStudents.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell>{`000000000${student.id}`}</TableCell>
                      <TableCell>{student.nombre}</TableCell>
                      <TableCell>{student.correo}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            student.tipo_usuario === "estudiante"
                              ? "secondary"
                              : "success"
                          }
                        >
                          {student.tipo_usuario === "estudiante"
                            ? "Estudiante"
                            : "Profesor"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </motion.div>
      )}
    </motion.div>
  );
}
