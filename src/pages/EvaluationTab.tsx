"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import {
  obtenerResultadosConUsuarios,
  Resultado,
} from "@/services/result_by_user";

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
  const [resultados, setResultados] = useState<Resultado[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    obtenerResultadosConUsuarios()
      .then((data) => {
        setResultados(data);
      })
      .catch((error) => {
        console.error("Error fetching results:", error);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = resultados.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(resultados.length / itemsPerPage);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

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
        Resultados de Estudiantes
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
          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-lg">
              <CardContent className="p-0">
                <table className="w-full border-collapse">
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
                        Nombre del Examen
                      </th>
                      <th className="text-left p-4 font-semibold text-gray-600">
                        Puntaje
                      </th>
                      <th className="text-left p-4 font-semibold text-gray-600">
                        Fecha
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentItems.map((resultado, index) => (
                      <motion.tr
                        key={resultado.resultado_id}
                        variants={itemVariants}
                        custom={index}
                        whileHover={{
                          backgroundColor: "rgba(59, 130, 246, 0.05)",
                        }}
                        className="border-b border-gray-200 last:border-b-0"
                      >
                        <td className="p-4">{`00000000${resultado.usuario_id}`}</td>
                        <td className="p-4">{`${resultado.nombre} ${resultado.apellido}`}</td>
                        <td className="p-4">{resultado.correo}</td>
                        <td className="p-4">{resultado.examen_nombre}</td>
                        <td className="p-4">{resultado.puntaje}</td>
                        <td className="p-4">
                          {new Date(resultado.fecha).toLocaleString()}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </motion.div>

          <div className="flex justify-between items-center mt-4">
            <button
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-md ${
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
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-md ${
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
