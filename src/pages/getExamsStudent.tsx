"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import { enviarRespuestas, ResultadoRequest } from "@/services/sendResults";
import { format } from "date-fns";
import { analyzeEmotion } from "@/services/analyzeEmotions";
import { useFaceMonitor } from "@/hooks/useFaceMonitor";
import { useAuth } from "./auth/useAuth";

const GAZE_TOAST_ID = "gaze-warning-get-exams-student";

interface Respuesta {
  preguntaId: number;
  opcionId: number | null;
}

export default function VerExamenes() {
  const [examenes, setExamenes] = useState<Exam[]>([]);
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [respuestas, setRespuestas] = useState<Respuesta[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const examsPerPage = 5;

  const [isCameraOn, setIsCameraOn] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const captureInterval = useRef<NodeJS.Timeout | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const { user } = useAuth();

  useFaceMonitor({
    videoRef,
    canvasRef: maskCanvasRef,
    enabled: isCameraOn,
    onLookAway: () => {
      toast.warning("Debes mirar la pantalla", { id: GAZE_TOAST_ID });
    },
    onLookBack: () => {
      toast.dismiss(GAZE_TOAST_ID);
    },
  });

  // Estado para el modal de resultado
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultScore, setResultScore] = useState<number | null>(null);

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
    setRespuestas(
      examen.preguntas.map((pregunta) => ({
        preguntaId: pregunta.id,
        opcionId: null,
      }))
    );
  };

  const handleOptionChange = (preguntaId: number, opcionId: number) => {
    setRespuestas((prevRespuestas) =>
      prevRespuestas.map((respuesta) =>
        respuesta.preguntaId === preguntaId
          ? { ...respuesta, opcionId }
          : respuesta
      )
    );
  };

  const handleSubmit = async () => {
    if (!user) {
      setError(
        "No se pudo identificar al usuario. Por favor, inicie sesión nuevamente."
      );
      return;
    }

    if (!isCameraOn) {
      setError("Debes activar la cámara para enviar las respuestas.");
      return;
    }

    if (!selectedExam) {
      setError("No hay un examen seleccionado.");
      return;
    }

    const sinResponder = respuestas.some((r) => r.opcionId === null);
    if (sinResponder) {
      setError("Debes responder todas las preguntas antes de enviar.");
      return;
    }

    const payload: ResultadoRequest = {
      usuario_id: user.id,
      respuestas: respuestas.map((respuesta) => ({
        pregunta_id: respuesta.preguntaId,
        opcion_id: respuesta.opcionId as number,
      })),
    };

    try {
      const resultado = await enviarRespuestas(selectedExam.id, payload);

      // Mostrar el modal con el puntaje
      setResultScore(resultado.puntaje);
      setShowResultModal(true);

      stopCamera();
      setSelectedExam(null);
    } catch {
      setError("Error al enviar las respuestas. Inténtalo nuevamente.");
    }
  };

  const handleBackToList = () => {
    stopCamera();
    setSelectedExam(null);
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      setStream(mediaStream);
      setIsCameraOn(true);

      // Iniciar la captura periódica cada 3 segundos
      captureInterval.current = setInterval(captureImage, 3000);
    } catch {
      setError("No se pudo acceder a la cámara.");
    }
  };

  const stopCamera = () => {
    if (captureInterval.current) {
      clearInterval(captureInterval.current);
      captureInterval.current = null;
    }

    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
    setIsCameraOn(false);
    toast.dismiss(GAZE_TOAST_ID);
  };

  const captureImage = async () => {
    const video = videoRef.current;
    if (!user) {
      setError(
        "No se pudo identificar al usuario. Por favor, inicie sesión nuevamente."
      );
      return;
    }

    if (video) {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");

      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64Image = canvas.toDataURL("image/png");

        try {
          await analyzeEmotion({
            id_usuario: user.id,
            img_base64: base64Image,
          });
        } catch {
          // La detección de emoción es best-effort; no interrumpe el examen.
        }
      }
    }
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Modal de resultado */}
      <Dialog open={showResultModal} onOpenChange={setShowResultModal}>
        <DialogContent className="text-center sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-success">
              ¡Examen enviado exitosamente!
            </DialogTitle>
            <DialogDescription>
              Tu puntaje obtenido es:{" "}
              <span className="font-bold text-primary">{resultScore}%</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-center">
            <Button onClick={() => setShowResultModal(false)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {selectedExam ? (
        <div className="flex flex-col md:flex-row w-full max-w-5xl gap-4">
          {/* Contenedor de Preguntas */}
          <Card className="flex-1">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-center">
                Resolver Examen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <h3 className="text-xl font-bold">{selectedExam.titulo}</h3>
              <p className="text-muted-foreground">{selectedExam.descripcion}</p>
              <p className="text-sm text-muted-foreground">
                Fecha de creación:{" "}
                {format(new Date(selectedExam.fecha_creacion), "dd/MM/yyyy")}
              </p>

              {error && (
                <Alert variant="destructive" className="mt-4">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <h4 className="text-lg font-semibold mt-4">Preguntas:</h4>
              <ul className="flex flex-col gap-4 mt-2">
                {selectedExam.preguntas.map((pregunta) => (
                  <li key={pregunta.id} className="border-t pt-2">
                    <p className="font-medium mb-2">{pregunta.texto}</p>
                    <RadioGroup
                      value={
                        respuestas
                          .find((r) => r.preguntaId === pregunta.id)
                          ?.opcionId?.toString() ?? ""
                      }
                      onValueChange={(value) =>
                        handleOptionChange(pregunta.id, Number(value))
                      }
                      disabled={!isCameraOn}
                      className="ml-4 gap-2"
                    >
                      {pregunta.opciones_respuesta.map((opcion) => (
                        <div
                          key={opcion.id}
                          className="flex items-center gap-2"
                        >
                          <RadioGroupItem
                            value={opcion.id.toString()}
                            id={`opcion-${opcion.id}`}
                          />
                          <Label htmlFor={`opcion-${opcion.id}`}>
                            {opcion.texto}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </li>
                ))}
              </ul>
              <div className="flex gap-4 mt-6">
                <Button
                  onClick={handleSubmit}
                  disabled={!isCameraOn}
                  variant="success"
                >
                  Enviar Respuestas
                </Button>
                <Button variant="outline" onClick={handleBackToList}>
                  Volver a la Lista
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Contenedor de Cámara */}
          <Card className="w-full md:w-1/3 md:sticky md:top-4 h-fit">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-center">
                Cámara
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              {isCameraOn ? (
                <div className="relative w-full">
                  <video
                    ref={(video) => {
                      videoRef.current = video;
                      if (video && stream) {
                        video.srcObject = stream;
                        video.play();
                      }
                    }}
                    className="w-full h-64 bg-black rounded-md object-cover"
                  />
                  <canvas
                    ref={maskCanvasRef}
                    className="absolute inset-0 h-64 w-full object-cover pointer-events-none"
                  />
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={stopCamera}
                    className="absolute top-2 right-2"
                  >
                    Apagar Cámara
                  </Button>
                </div>
              ) : (
                <Button onClick={startCamera}>Activar Cámara</Button>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="w-full max-w-4xl">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Exámenes Disponibles
            </CardTitle>
            <CardDescription className="text-center">
              {examenes.length} examen{examenes.length === 1 ? "" : "es"}{" "}
              disponible{examenes.length === 1 ? "" : "s"} para rendir.
            </CardDescription>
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
                  <EmptyTitle>No hay exámenes disponibles</EmptyTitle>
                  <EmptyDescription>
                    Cuando tu profesor publique un examen, aparecerá aquí.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ul className="flex flex-col gap-4">
                {currentExams.map((examen) => (
                  <li key={examen.id}>
                    <Card
                      onClick={() => handleExamClick(examen)}
                      className="cursor-pointer hover:bg-accent transition-colors"
                    >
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
