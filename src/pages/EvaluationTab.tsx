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
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import Pagination from "@/components/Pagination";
import { ClipboardList } from "lucide-react";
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
      className="flex flex-col gap-6"
    >
      <motion.div variants={itemVariants}>
        <p className="text-sm text-muted-foreground">
          {resultados.length} resultado{resultados.length === 1 ? "" : "s"} de
          examen registrado{resultados.length === 1 ? "" : "s"}.
        </p>
      </motion.div>

      {isLoading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : resultados.length === 0 ? (
        <motion.div variants={itemVariants}>
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ClipboardList />
              </EmptyMedia>
              <EmptyTitle>Sin resultados todavía</EmptyTitle>
              <EmptyDescription>
                Cuando los estudiantes completen exámenes, sus resultados
                aparecerán aquí.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </motion.div>
      ) : (
        <div className="flex flex-col gap-4">
          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden transition-shadow duration-300 hover:shadow-md">
              <CardContent className="p-0 overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted hover:bg-muted">
                      <TableHead>Código</TableHead>
                      <TableHead>Nombre completo</TableHead>
                      <TableHead>Correo electrónico</TableHead>
                      <TableHead>Examen</TableHead>
                      <TableHead>Puntaje</TableHead>
                      <TableHead>Fecha</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentItems.map((resultado) => (
                      <TableRow key={resultado.resultado_id}>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {`ID-${String(resultado.usuario_id).padStart(6, "0")}`}
                        </TableCell>
                        <TableCell className="font-medium">
                          {resultado.nombre} {resultado.apellido}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {resultado.correo}
                        </TableCell>
                        <TableCell>{resultado.examen_nombre}</TableCell>
                        <TableCell className="font-medium">
                          {resultado.puntaje}%
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(resultado.fecha).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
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
        </div>
      )}
    </motion.div>
  );
}
