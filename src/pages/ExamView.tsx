"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSet,
  FieldLegend,
} from "@/components/ui/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import Pagination from "@/components/Pagination";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { FileQuestion } from "lucide-react";
import { getAllExams, Exam } from "@/services/getExams";
import { deleteExam } from "@/services/deleteExam";
import { updateExam } from "@/services/putExam";
import { format } from "date-fns";
import { ExamUpdateDTO } from "@/services/putExam";
import { toast } from "sonner";

export default function VerExamenes() {
  const [examenes, setExamenes] = useState<Exam[]>([]);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [editExam, setEditExam] = useState<Exam | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const examsPerPage = 5;

  useEffect(() => {
    const fetchExamenes = async () => {
      try {
        const data = await getAllExams();
        setExamenes(data);
      } catch {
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

  const handleExamClick = (examen: Exam) => {
    setSelectedExam(examen);
  };

  const handleEditExam = (examen: Exam) => {
    setEditExam(examen);
  };

  const handleDeleteExam = async (id: number) => {
    try {
      await deleteExam(id);
      setExamenes((prev) => prev.filter((examen) => examen.id !== id));
      toast.success("Examen eliminado exitosamente.");
    } catch (error) {
      toast.error(
        `Error al eliminar el examen: ${(error as Error).message}`
      );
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
      toast.error("No hay un examen en modo edición.");
      return;
    }

    // Validación de campos
    if (!editExam.titulo || !editExam.descripcion) {
      toast.error("Por favor, completa el título y la descripción del examen.");
      return;
    }

    for (const pregunta of editExam.preguntas) {
      if (!pregunta.texto) {
        toast.error("Por favor, completa el título de la pregunta.");
        return;
      }

      if (pregunta.opciones_respuesta.length < 2) {
        toast.error(
          `La pregunta "${pregunta.id}" debe tener al menos dos opciones.`
        );
        return;
      }

      for (const opcion of pregunta.opciones_respuesta) {
        if (!opcion.texto) {
          toast.error("Por favor, completa el texto de la opción en la pregunta.");
          return;
        }
      }
    }

    try {
      // Las preguntas/opciones agregadas localmente (handleAddQuestion,
      // handleAddOption) reciben un id temporal (Date.now()) solo para
      // poder renderizarse como key de React. Ese id no existe en el
      // backend, así que hay que compararlo contra el examen original y
      // omitirlo (undefined) para que el backend las cree como nuevas en
      // vez de intentar actualizar una pregunta/opción inexistente.
      const original = examenes.find((examen) => examen.id === editExam.id);
      const originalPreguntaIds = new Set(
        original?.preguntas.map((p) => p.id) ?? []
      );
      const originalOpcionIdsByPregunta = new Map(
        original?.preguntas.map((p) => [
          p.id,
          new Set(p.opciones_respuesta.map((o) => o.id)),
        ]) ?? []
      );

      const updatedExam: ExamUpdateDTO = {
        titulo: editExam.titulo,
        descripcion: editExam.descripcion,
        preguntas: editExam.preguntas.map((pregunta) => {
          const isExistingPregunta = originalPreguntaIds.has(pregunta.id);
          const originalOpcionIds = originalOpcionIdsByPregunta.get(
            pregunta.id
          );

          return {
            id: isExistingPregunta ? pregunta.id : undefined,
            texto: pregunta.texto,
            opciones_respuesta: pregunta.opciones_respuesta.map((opcion) => ({
              id: originalOpcionIds?.has(opcion.id) ? opcion.id : undefined,
              texto: opcion.texto,
              es_correcta: opcion.es_correcta,
            })),
          };
        }),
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

      toast.success("Examen actualizado exitosamente.");
      setEditExam(null);
    } catch (error) {
      toast.error(
        `Error al actualizar el examen: ${(error as Error).message}`
      );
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
    <div className="flex flex-col items-center">
      {editExam ? (
        <Card className="w-full max-w-4xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Editar Examen
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="edit-titulo">
                  Título del Examen
                </FieldLabel>
                <Input
                  id="edit-titulo"
                  value={editExam.titulo}
                  onChange={(e) =>
                    setEditExam({ ...editExam, titulo: e.target.value })
                  }
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-descripcion">
                  Descripción
                </FieldLabel>
                <Textarea
                  id="edit-descripcion"
                  value={editExam.descripcion ?? ""}
                  onChange={(e) =>
                    setEditExam({ ...editExam, descripcion: e.target.value })
                  }
                />
              </Field>
            </FieldGroup>
            {editExam.preguntas.map((pregunta, preguntaIndex) => (
              <FieldSet key={pregunta.id} className="border-b pb-4 gap-3">
                <div className="flex justify-between items-center">
                  <FieldLegend variant="label">
                    Pregunta {preguntaIndex + 1}
                  </FieldLegend>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteQuestion(pregunta.id)}
                  >
                    Eliminar Pregunta
                  </Button>
                </div>
                <Input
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
                />
                {pregunta.opciones_respuesta.map((opcion, opcionIndex) => (
                  <div key={opcion.id} className="flex items-center gap-2">
                    <Input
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
                      placeholder="Opción de respuesta"
                    />
                    <Label className="flex items-center gap-1.5 whitespace-nowrap">
                      <Checkbox
                        checked={opcion.es_correcta}
                        onCheckedChange={(checked) =>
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
                                              es_correcta: checked === true,
                                            }
                                          : o
                                      ),
                                  }
                                : p
                            ),
                          })
                        }
                      />
                      Correcta
                    </Label>

                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() =>
                        handleDeleteOption(preguntaIndex, opcionIndex)
                      }
                    >
                      Eliminar Opción
                    </Button>
                  </div>
                ))}

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleAddOption(preguntaIndex)}
                  className="w-fit"
                >
                  Agregar Opción
                </Button>
              </FieldSet>
            ))}
            <Button
              type="button"
              variant="secondary"
              onClick={handleAddQuestion}
              className="w-fit"
            >
              Agregar Pregunta
            </Button>
            <div className="flex justify-end gap-4">
              <Button onClick={handleSaveExam} variant="success">
                Guardar Cambios
              </Button>
              <Button variant="outline" onClick={handleBackToList}>
                Cancelar
              </Button>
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
            <p className="text-muted-foreground">{selectedExam.descripcion}</p>
            <p className="text-sm text-muted-foreground">
              Fecha de creación:{" "}
              {format(new Date(selectedExam.fecha_creacion), "dd/MM/yyyy")}
            </p>
            <h4 className="text-lg font-semibold mt-4">Preguntas:</h4>
            <ul className="flex flex-col gap-4 mt-2">
              {selectedExam.preguntas.map((pregunta) => (
                <li key={pregunta.id} className="border-t pt-2">
                  <p className="font-medium">{pregunta.texto}</p>
                  <ul className="ml-4 list-disc">
                    {pregunta.opciones_respuesta.map((opcion) => (
                      <li key={opcion.id}>
                        {opcion.texto}{" "}
                        {opcion.es_correcta && (
                          <span className="text-success">(Correcta)</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <div className="flex justify-end mt-6 gap-4">
              <Button
                variant="secondary"
                onClick={() => handleEditExam(selectedExam)}
              >
                Editar
              </Button>
              <Button variant="outline" onClick={handleBackToList}>
                Volver
              </Button>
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
          <CardContent className="flex flex-col gap-4">
            {isLoading ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : error ? (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : currentExams.length === 0 ? (
              <Empty className="border border-dashed">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <FileQuestion />
                  </EmptyMedia>
                  <EmptyTitle>No hay exámenes creados</EmptyTitle>
                  <EmptyDescription>
                    Los exámenes que crees aparecerán aquí.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul className="flex flex-col gap-4">
                {currentExams.map((examen) => (
                  <li key={examen.id}>
                    <Card>
                      <CardContent className="p-4">
                        <h3 className="text-lg font-bold">{examen.titulo}</h3>
                        <p className="text-muted-foreground">{examen.descripcion}</p>
                        <p className="text-sm text-muted-foreground">
                          Fecha de creación:{" "}
                          {format(new Date(examen.fecha_creacion), "dd/MM/yyyy")}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Número de preguntas: {examen.preguntas.length}
                        </p>
                        <div className="flex justify-end mt-2 gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleExamClick(examen)}
                          >
                            Ver Detalles
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleEditExam(examen)}
                          >
                            Editar
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="destructive">
                                Eliminar
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  ¿Eliminar este examen?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Esta acción no se puede deshacer. Se
                                  eliminará "{examen.titulo}" de forma
                                  permanente.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteExam(examen.id)}
                                >
                                  Eliminar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </CardContent>
                    </Card>
                  </li>
                ))}
              </ul>
            )}
            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
