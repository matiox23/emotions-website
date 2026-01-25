"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllExams, Exam } from "@/services/getExams";
import { deleteExam } from "@/services/deleteExam";
import { updateExam } from "@/services/putExam";
import { format } from "date-fns";
import { ExamUpdateDTO } from "@/services/putExam";
import { RotatingLines } from "react-loader-spinner";
import { Button } from "@/components/ui/button";

export default function VerExamenes() {
  const [examenes, setExamenes] = useState<Exam[]>([]);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [editExam, setEditExam] = useState<Exam | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [, setIsPageLoading] = useState(false);
  const examsPerPage = 5;

  useEffect(() => {
    const fetchExamenes = async () => {
      try {
        const data = await getAllExams();
        setExamenes(data);
      } catch (err) {
        setError("Error al cargar los exámenes. Inténtalo nuevamente.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchExamenes();
  }, []);

  const indexOfLastExam = currentPage * examsPerPage;
  const indexOfFirstExam = indexOfLastExam - examsPerPage;
  const currentExams = examenes.slice(indexOfFirstExam, indexOfLastExam);
  const totalPages = Math.ceil(examenes.length / examsPerPage);

  const handlePageChange = (newPage: number) => {
    setIsPageLoading(true);
    setTimeout(() => {
      setCurrentPage(newPage);
      setIsPageLoading(false);
    }, 500);
  };

  const handleExamClick = (examen: Exam) => {
    setSelectedExam(examen);
  };

  const handleEditExam = (examen: Exam) => {
    setEditExam(examen);
  };

  const handleDeleteExam = async (id: number) => {
    if (confirm("¿Estás seguro de que deseas eliminar este examen?")) {
      try {
        await deleteExam(id);
        setExamenes((prev) => prev.filter((examen) => examen.id !== id));
        alert("Examen eliminado exitosamente.");
      } catch (error) {
        alert(`Error al eliminar el examen: ${(error as Error).message}`);
      }
    }
  };

  const handleDeleteOption = (preguntaIndex: number, opcionIndex: number) => {
    if (!editExam) return;
    setEditExam({
      ...editExam,
      preguntas: editExam.preguntas.map((pregunta, index) =>
        index === preguntaIndex
          ? {
              ...pregunta,
              opciones_respuesta: pregunta.opciones_respuesta.filter(
                (_, i) => i !== opcionIndex
              ),
            }
          : pregunta
      ),
    });
  };
  const handleSaveExam = async () => {
    if (!editExam) {
      alert("No hay un examen en modo edición.");
      return;
    }

    // Validación de campos
    if (!editExam.titulo || !editExam.descripcion) {
      alert("Por favor, completa el título y la descripción del examen.");
      return;
    }

    for (let pregunta of editExam.preguntas) {
      if (!pregunta.texto) {
        alert(`Por favor, completa el título de la pregunta`);
        return;
      }

      if (pregunta.opciones_respuesta.length < 2) {
        alert(`La pregunta "${pregunta.id}" debe tener al menos dos opciones.`);
        return;
      }

      for (let opcion of pregunta.opciones_respuesta) {
        if (!opcion.texto) {
          alert(`Por favor, completa el texto de la opción en la pregunta`);
          return;
        }
      }
    }

    try {
      const updatedExam: ExamUpdateDTO = {
        titulo: editExam.titulo,
        descripcion: editExam.descripcion,
        preguntas: editExam.preguntas.map((pregunta) => ({
          id: pregunta.id,
          texto: pregunta.texto,
          opciones_respuesta: pregunta.opciones_respuesta.map((opcion) => ({
            id: opcion.id,
            texto: opcion.texto,
            es_correcta: opcion.es_correcta,
          })),
        })),
      };

      await updateExam(editExam.id, updatedExam);

      setExamenes((prevExamenes) =>
        prevExamenes.map((examen) =>
          examen.id === editExam?.id
            ? {
                ...examen,
                titulo: updatedExam.titulo,
                descripcion: updatedExam.descripcion,
                preguntas: updatedExam.preguntas.map((pregunta, index) => ({
                  id: pregunta.id || Date.now() + index,
                  texto: pregunta.texto,
                  opciones_respuesta: pregunta.opciones_respuesta.map(
                    (opcion, idx) => ({
                      id: opcion.id || Date.now() + idx,
                      texto: opcion.texto,
                      es_correcta: opcion.es_correcta,
                    })
                  ),
                })),
              }
            : examen
        )
      );

      alert("Examen actualizado exitosamente.");
      setEditExam(null);
    } catch (error) {
      console.error("Error al actualizar el examen:", error);
      alert(`Error al actualizar el examen: ${(error as Error).message}`);
    }
  };

  const handleAddQuestion = () => {
    if (!editExam) return;
    setEditExam({
      ...editExam,
      preguntas: [
        ...editExam.preguntas,
        { id: Date.now(), texto: "", opciones_respuesta: [] },
      ],
    });
  };

  const handleAddOption = (preguntaIndex: number) => {
    if (!editExam) return;
    setEditExam({
      ...editExam,
      preguntas: editExam.preguntas.map((pregunta, index) =>
        index === preguntaIndex
          ? {
              ...pregunta,
              opciones_respuesta: [
                ...pregunta.opciones_respuesta,
                { id: Date.now(), texto: "", es_correcta: false },
              ],
            }
          : pregunta
      ),
    });
  };

  const handleDeleteQuestion = (preguntaId: number) => {
    if (!editExam) return;
    setEditExam({
      ...editExam,
      preguntas: editExam.preguntas.filter(
        (pregunta) => pregunta.id !== preguntaId
      ),
    });
  };

  const handleBackToList = () => {
    setSelectedExam(null);
    setEditExam(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-4 bg-gradient-to-br">
      {editExam ? (
        <Card className="w-full max-w-4xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Editar Examen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">
                Título del Examen
              </label>
              <input
                type="text"
                value={editExam.titulo}
                onChange={(e) =>
                  setEditExam({ ...editExam, titulo: e.target.value })
                }
                className="w-full p-2 border border-gray-300 rounded bg-gray-50"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">
                Descripción
              </label>
              <textarea
                value={editExam.descripcion}
                onChange={(e) =>
                  setEditExam({ ...editExam, descripcion: e.target.value })
                }
                className="w-full p-2 border border-gray-300 rounded bg-gray-50"
              />
            </div>
            {editExam.preguntas.map((pregunta, preguntaIndex) => (
              <div key={pregunta.id} className="mb-4 border-b pb-4">
                <div className="flex justify-between items-center">
                  <label className="block text-gray-700 font-medium mb-2">
                    Pregunta {preguntaIndex + 1}
                  </label>
                  <button
                    onClick={() => handleDeleteQuestion(pregunta.id)}
                    className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 mb-2"
                  >
                    Eliminar Pregunta
                  </button>
                </div>
                <input
                  type="text"
                  value={pregunta.texto}
                  onChange={(e) =>
                    setEditExam({
                      ...editExam,
                      preguntas: editExam.preguntas.map((p, index) =>
                        index === preguntaIndex
                          ? { ...p, texto: e.target.value }
                          : p
                      ),
                    })
                  }
                  className="w-full p-2 border border-gray-300 rounded bg-gray-50"
                />
                {pregunta.opciones_respuesta.map((opcion, opcionIndex) => (
                  <div key={opcion.id} className="flex items-center mt-2">
                    <input
                      type="text"
                      value={opcion.texto}
                      onChange={(e) =>
                        setEditExam({
                          ...editExam,
                          preguntas: editExam.preguntas.map((p, index) =>
                            index === preguntaIndex
                              ? {
                                  ...p,
                                  opciones_respuesta: p.opciones_respuesta.map(
                                    (o, i) =>
                                      i === opcionIndex
                                        ? { ...o, texto: e.target.value }
                                        : o
                                  ),
                                }
                              : p
                          ),
                        })
                      }
                      className="flex-1 p-2 border border-gray-300 rounded bg-gray-50"
                      placeholder="Opción de respuesta"
                    />
                    <label className="ml-2 flex items-center space-x-1">
                      <input
                        type="checkbox"
                        checked={opcion.es_correcta}
                        onChange={(e) =>
                          setEditExam({
                            ...editExam,
                            preguntas: editExam.preguntas.map((p, index) =>
                              index === preguntaIndex
                                ? {
                                    ...p,
                                    opciones_respuesta:
                                      p.opciones_respuesta.map((o, i) =>
                                        i === opcionIndex
                                          ? {
                                              ...o,
                                              es_correcta: e.target.checked,
                                            }
                                          : o
                                      ),
                                  }
                                : p
                            ),
                          })
                        }
                      />
                      <span>Correcta</span>
                    </label>

                    <Button
                      type="button"
                      onClick={() =>
                        handleDeleteOption(preguntaIndex, opcionIndex)
                      }
                      className="bg-red-500 text-white hover:bg-red-600 py-1 px-2 ml-2 rounded-md text-sm"
                    >
                      Eliminar Opción
                    </Button>
                  </div>
                ))}

                <button
                  onClick={() => handleAddOption(preguntaIndex)}
                  className="mt-2 px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
                >
                  Agregar Opción
                </button>
              </div>
            ))}
            <button
              onClick={handleAddQuestion}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 mt-4"
            >
              Agregar Pregunta
            </button>
            <div className="flex justify-end mt-4 space-x-4">
              <button
                onClick={handleSaveExam}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Guardar Cambios
              </button>
              <button
                onClick={handleBackToList}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Cancelar
              </button>
            </div>
          </CardContent>
        </Card>
      ) : selectedExam ? (
        <Card className="w-full max-w-4xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Detalles del Examen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <h3 className="text-xl font-bold">{selectedExam.titulo}</h3>
            <p className="text-gray-600">{selectedExam.descripcion}</p>
            <p className="text-sm text-gray-500">
              Fecha de creación:{" "}
              {format(new Date(selectedExam.fecha_creacion), "dd/MM/yyyy")}
            </p>
            <h4 className="text-lg font-semibold mt-4">Preguntas:</h4>
            <ul className="space-y-4 mt-2">
              {selectedExam.preguntas.map((pregunta) => (
                <li key={pregunta.id} className="border-t pt-2">
                  <p className="font-medium">{pregunta.texto}</p>
                  <ul className="ml-4 list-disc">
                    {pregunta.opciones_respuesta.map((opcion) => (
                      <li key={opcion.id}>
                        {opcion.texto}{" "}
                        {opcion.es_correcta && (
                          <span className="text-green-500">(Correcta)</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <div className="flex justify-end mt-6 space-x-4">
              <button
                onClick={() => handleEditExam(selectedExam)}
                className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
              >
                Editar
              </button>
              <button
                onClick={handleBackToList}
                className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Volver
              </button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="w-full max-w-4xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Exámenes Creados
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-10">
                <RotatingLines
                  strokeColor="blue"
                  strokeWidth="5"
                  animationDuration="0.75"
                  width="50"
                  visible={true}
                />
              </div>
            ) : error ? (
              <div className="text-red-500 bg-red-100 border border-red-300 rounded p-2 mb-4 text-center">
                {error}
              </div>
            ) : currentExams.length === 0 ? (
              <p className="text-gray-500 text-center py-6">
                No hay exámenes creados.
              </p>
            ) : (
              <ul className="space-y-4">
                {currentExams.map((examen) => (
                  <li
                    key={examen.id}
                    className="p-4 border border-gray-300 rounded shadow-md bg-white"
                  >
                    <h3 className="text-lg font-bold">{examen.titulo}</h3>
                    <p className="text-gray-600">{examen.descripcion}</p>
                    <p className="text-sm text-gray-500">
                      Fecha de creación:{" "}
                      {format(new Date(examen.fecha_creacion), "dd/MM/yyyy")}
                    </p>
                    <p className="text-sm text-gray-500">
                      Número de preguntas: {examen.preguntas.length}
                    </p>
                    <div className="flex justify-end mt-2 space-x-2">
                      <button
                        onClick={() => handleExamClick(examen)}
                        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                      >
                        Ver Detalles
                      </button>
                      <button
                        onClick={() => handleEditExam(examen)}
                        className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteExam(examen.id)}
                        className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                      >
                        Eliminar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex justify-between items-center mt-6">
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
          </CardContent>
        </Card>
      )}
    </div>
  );
}
