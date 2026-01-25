"use client";

import { useState, useEffect } from "react";
import {
  getResultadosByUsuarioId,
  ResultadoPorUsuario,
} from "@/services/exam_result_by_user";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function ResultadosUsuario() {
  const [resultados, setResultados] = useState<ResultadoPorUsuario[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const fetchResultados = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      setError("No se encontró el ID del usuario. Por favor, inicia sesión.");
      setIsLoading(false);
      return;
    }

    try {
      const data = await getResultadosByUsuarioId(parseInt(userId, 10));
      setResultados(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Error al cargar los resultados.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResultados();
  }, []);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return <p className="text-red-500 text-center">{error}</p>;
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
        Resultados del Estudiante
      </h2>
      {resultados.length === 0 ? (
        <p className="text-gray-600 text-center">
          No hay resultados disponibles.
        </p>
      ) : (
        <>
          <div className="space-y-2 max-w-md  mx-auto">
            {currentResults.map((resultado) => (
              <Card key={resultado.resultado_id} className="shadow-md">
                <CardHeader>
                  <h3 className="text-lg font-bold">
                    {resultado.examen_nombre}
                  </h3>
                </CardHeader>
                <CardContent>
                  <p>
                    <strong>Nombre:</strong> {resultado.usuario_nombre}{" "}
                    {resultado.usuario_apellido}
                  </p>
                  <p>
                    <strong>Puntaje:</strong> {resultado.puntaje}
                  </p>
                  <p>
                    <strong>Fecha:</strong>{" "}
                    {new Date(resultado.fecha).toLocaleDateString("es-ES")}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Paginación */}
          <div className="flex justify-center items-center space-x-4 mt-6">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-md text-sm ${
                currentPage === 1
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              Anterior
            </button>
            <p className="text-gray-700">
              Página {currentPage} de {totalPages}
            </p>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-md text-sm ${
                currentPage === totalPages
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-blue-500 text-white hover:bg-blue-600"
              }`}
            >
              Siguiente
            </button>
          </div>
        </>
      )}
    </div>
  );
}
