"use client";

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
import { Skeleton } from "@/components/ui/skeleton";
import Pagination from "@/components/Pagination";
import { motion } from "framer-motion";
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

export default function EvaluationTab() {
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
        Resultados de Estudiantes
      </motion.h2>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-lg">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-100 hover:bg-gray-100">
                      <TableHead>Código Estudiante</TableHead>
                      <TableHead>Nombre Completo</TableHead>
                      <TableHead>Correo Electrónico</TableHead>
                      <TableHead>Nombre del Examen</TableHead>
                      <TableHead>Puntaje</TableHead>
                      <TableHead>Fecha</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.map((resultado) => (
                      <TableRow key={resultado.resultado_id}>
                        <TableCell>{`00000000${resultado.usuario_id}`}</TableCell>
                        <TableCell>{`${resultado.nombre} ${resultado.apellido}`}</TableCell>
                        <TableCell>{resultado.correo}</TableCell>
                        <TableCell>{resultado.examen_nombre}</TableCell>
                        <TableCell>{resultado.puntaje}</TableCell>
                        <TableCell>
                          {new Date(resultado.fecha).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </motion.div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </motion.div>
  );
}
