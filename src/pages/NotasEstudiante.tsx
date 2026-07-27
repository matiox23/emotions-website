"use client";

import { useState, useEffect } from "react";
import {
  getResultadosByUsuarioId,
  ResultadoPorUsuario,
} from "@/services/exam_result_by_user";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Pagination from "@/components/Pagination";
import { useAuth } from "./auth/useAuth";

export default function ResultadosUsuario() {
  const [resultados, setResultados] = useState<ResultadoPorUsuario[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 3; // Cambia este valor para ajustar el número de resultados por página

  const totalPages = Math.ceil(resultados.length / resultsPerPage);
  const indexOfLastResult = currentPage * resultsPerPage;
  const indexOfFirstResult = indexOfLastResult - resultsPerPage;
  const currentResults = resultados.slice(
    indexOfFirstResult,
    indexOfLastResult
  );

  useEffect(() => {
    const fetchResultados = async () => {
      if (!user) {
        setError(
          "No se encontró el ID del usuario. Por favor, inicia sesión."
        );
        setIsLoading(false);
        return;
      }

      try {
        const data = await getResultadosByUsuarioId(user.id);
        setResultados(data);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Error al cargar los resultados."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchResultados();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3 max-w-md mx-auto">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive" className="max-w-md mx-auto">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold text-center mb-6 text-foreground">
        Resultados del Estudiante
      </h2>
      {resultados.length === 0 ? (
        <p className="text-muted-foreground text-center">
          No hay resultados disponibles.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 max-w-md mx-auto w-full">
            {currentResults.map((resultado) => (
              <Card key={resultado.resultado_id} className="shadow-md">
                <CardHeader className="flex-row items-center justify-between space-y-0">
                  <h3 className="text-lg font-bold">
                    {resultado.examen_nombre}
                  </h3>
                  <Badge>{resultado.puntaje}%</Badge>
                </CardHeader>
                <CardContent>
                  <p>
                    <strong>Nombre:</strong> {resultado.usuario_nombre}{" "}
                    {resultado.usuario_apellido}
                  </p>
                  <p>
                    <strong>Fecha:</strong>{" "}
                    {new Date(resultado.fecha).toLocaleDateString("es-ES")}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </div>
  );
}
