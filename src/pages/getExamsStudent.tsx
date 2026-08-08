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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Field,
  FieldLabel,
  FieldTitle,
  FieldSet,
  FieldLegend,
} from "@/components/ui/field";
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
import { useLivenessChallenge } from "@/hooks/useLivenessChallenge";
import { useAuth } from "./auth/useAuth";

const GAZE_TOAST_ID = "gaze-warning-get-exams-student";
const SPOOF_TOAST_ID = "spoof-warning-get-exams-student";
const CHALLENGE_TOAST_ID = "challenge-get-exams-student";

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

  // Reto de verificación de presencia: un patrón de movimiento aleatorio
  // (entre 5 posibles) que el alumno debe completar antes de poder
  // responder el examen, además del monitoreo continuo de abajo.
  const [examUnlocked, setExamUnlocked] = useState(false);
  const {
    status: challengeStatus,
    pattern: challengePattern,
    failCount: challengeFailCount,
    start: startLivenessChallenge,
    reset: resetLivenessChallenge,
  } = useLivenessChallenge({ videoRef });

  useEffect(() => {
    if (challengeStatus === "passed") {
      setExamUnlocked(true);
    }
  }, [challengeStatus]);

  // Verde mientras el reto se resuelve correctamente, rojo si falla; en
  // cualquier otro momento se usan los colores por defecto de la malla.
  const challengeMaskColor =
    challengeStatus === "passed"
      ? "#22c55e"
      : challengeStatus === "failed"
        ? "#ef4444"
        : undefined;

  useFaceMonitor({
    videoRef,
    canvasRef: maskCanvasRef,
    enabled: isCameraOn,
    maskColor: challengeMaskColor,
    onLookAway: () => {
      toast.warning("Debes mirar la pantalla", { id: GAZE_TOAST_ID });
    },
    onLookBack: () => {
      toast.dismiss(GAZE_TOAST_ID);
    },
    onSuspectedSpoof: () => {
      toast.error(
        "No se detectó ningún parpadeo en varios segundos. Verifica que seas tú frente a la cámara.",
        { id: SPOOF_TOAST_ID }
      );
    },
    onChallengeStart: () => {
      toast.message("Gira la cabeza hacia un lado y vuelve al centro para verificar tu presencia.", {
        id: CHALLENGE_TOAST_ID,
        duration: 8000,
      });
    },
    onChallengeResult: (passed) => {
      toast.dismiss(CHALLENGE_TOAST_ID);
      if (!passed) {
        toast.error("No se detectó el movimiento solicitado.", {
          id: CHALLENGE_TOAST_ID,
        });
      }
    },
  });

  // Estado para el modal de resultado
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultScore, setResultScore] = useState<number | null>(null);

  // Conectar el stream al elemento <video> vía efecto (no en un callback
  // ref inline): un ref inline se re-ejecuta en cada re-render del
  // componente (p. ej. al marcar una respuesta), reasignando srcObject y
  // llamando play() de nuevo, lo que hacía parpadear el video.
  useEffect(() => {
    const video = videoRef.current;
    if (video && stream && isCameraOn) {
      video.srcObject = stream;
      video.play().catch(() => {
        // El autoplay puede rechazarse; el atributo muted lo evita.
      });
    }
  }, [stream, isCameraOn, selectedExam, examUnlocked]);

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

  const answeredCount = respuestas.filter((r) => r.opcionId !== null).length;

  const indexOfLastExam = currentPage * examsPerPage;
  const indexOfFirstExam = indexOfLastExam - examsPerPage;
  const currentExams = examenes.slice(indexOfFirstExam, indexOfLastExam);
  const totalPages = Math.ceil(examenes.length / examsPerPage);

  const handleExamClick = (examen: Exam) => {
    setSelectedExam(examen);
    setExamUnlocked(false);
    resetLivenessChallenge();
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

    if (!examUnlocked) {
      setError("Debes completar la verificación de presencia antes de enviar.");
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
    setExamUnlocked(false);
    resetLivenessChallenge();
    toast.dismiss(GAZE_TOAST_ID);
    toast.dismiss(SPOOF_TOAST_ID);
    toast.dismiss(CHALLENGE_TOAST_ID);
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

      {selectedExam && !examUnlocked ? (
        <div className="w-full max-w-2xl">
          {/* Antes de ver las preguntas hay que validar la identidad con la
              cámara y completar un patrón de movimiento aleatorio. */}
          <Card>
            <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
              <div>
                <CardTitle className="text-xl font-bold">
                  Verificación de identidad
                </CardTitle>
                <CardDescription className="mt-1">
                  Debes validar tu identidad antes de ver las preguntas de{" "}
                  <span className="font-medium">{selectedExam.titulo}</span>.
                </CardDescription>
              </div>
              {challengeFailCount > 0 && (
                <Badge variant="destructive" className="shrink-0">
                  {challengeFailCount} intento
                  {challengeFailCount === 1 ? "" : "s"} fallido
                  {challengeFailCount === 1 ? "" : "s"}
                </Badge>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="relative overflow-hidden rounded-lg border bg-black aspect-video">
                {isCameraOn ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="h-full w-full object-cover"
                    />
                    <canvas
                      ref={maskCanvasRef}
                      className="absolute inset-0 h-full w-full object-cover pointer-events-none"
                    />
                  </>
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-4 text-center">
                    <p className="text-sm text-muted-foreground">
                      Activa la cámara para comenzar la verificación.
                    </p>
                  </div>
                )}
              </div>

              {!isCameraOn ? (
                <Button onClick={startCamera}>Activar Cámara</Button>
              ) : (
                <div className="flex flex-col gap-3">
                  {challengeStatus === "idle" && (
                    <Button onClick={startLivenessChallenge}>
                      Iniciar Examen
                    </Button>
                  )}
                  {challengeStatus === "loading" && (
                    <p className="text-sm text-muted-foreground">
                      Cargando verificación…
                    </p>
                  )}
                  {challengeStatus === "active" && challengePattern && (
                    <p className="text-sm font-medium">
                      {challengePattern.instruction}
                    </p>
                  )}
                  {challengeStatus === "failed" && (
                    <>
                      <Alert variant="destructive">
                        <AlertDescription>
                          No se detectó el movimiento a tiempo. Intenta de
                          nuevo.
                        </AlertDescription>
                      </Alert>
                      <Button onClick={startLivenessChallenge}>
                        Reintentar
                      </Button>
                    </>
                  )}
                </div>
              )}

              <Separator />

              <Button variant="outline" onClick={handleBackToList}>
                Volver a la Lista
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : selectedExam && examUnlocked ? (
        <div className="w-full max-w-3xl">
          {/* Contenedor de Preguntas */}
          <Card>
            <CardHeader className="flex-row items-start justify-between gap-4 space-y-0 border-b pb-6">
              <div>
                <CardTitle className="text-xl font-bold">
                  {selectedExam.titulo}
                </CardTitle>
                {selectedExam.descripcion && (
                  <CardDescription className="mt-1">
                    {selectedExam.descripcion}
                  </CardDescription>
                )}
              </div>
              <Badge variant="secondary" className="shrink-0">
                {answeredCount}/{selectedExam.preguntas.length} respondidas
              </Badge>
            </CardHeader>
            <CardContent className="flex flex-col gap-6 pt-6">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex flex-col gap-6">
                {selectedExam.preguntas.map((pregunta, index) => (
                  <FieldSet key={pregunta.id} className="gap-3">
                    <FieldLegend variant="label" className="text-base">
                      <span className="text-muted-foreground font-normal">
                        Pregunta {index + 1}
                      </span>
                      <br />
                      {pregunta.texto}
                    </FieldLegend>
                    <RadioGroup
                      value={
                        respuestas
                          .find((r) => r.preguntaId === pregunta.id)
                          ?.opcionId?.toString() ?? ""
                      }
                      onValueChange={(value) =>
                        handleOptionChange(pregunta.id, Number(value))
                      }
                      className="gap-2"
                    >
                      {pregunta.opciones_respuesta.map((opcion) => (
                        <FieldLabel
                          key={opcion.id}
                          htmlFor={`opcion-${opcion.id}`}
                        >
                          <Field orientation="horizontal">
                            <FieldTitle>{opcion.texto}</FieldTitle>
                            <RadioGroupItem
                              value={opcion.id.toString()}
                              id={`opcion-${opcion.id}`}
                            />
                          </Field>
                        </FieldLabel>
                      ))}
                    </RadioGroup>
                  </FieldSet>
                ))}
              </div>

              <Separator />

              <div className="flex gap-3">
                <Button onClick={handleSubmit} variant="success">
                  Enviar Respuestas
                </Button>
                <Button variant="outline" onClick={handleBackToList}>
                  Volver a la Lista
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Cámara flotante: fija en pantalla para que siga visible
              mientras el estudiante hace scroll por las preguntas. */}
          <div className="fixed bottom-4 right-4 z-50 w-80 sm:w-96 overflow-hidden rounded-lg border bg-card shadow-lg">
            {isCameraOn ? (
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-60 sm:h-72 bg-black object-cover"
                />
                <canvas
                  ref={maskCanvasRef}
                  className="absolute inset-0 h-full w-full object-cover pointer-events-none"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={stopCamera}
                  className="absolute top-2 right-2"
                >
                  Apagar
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 p-4 text-center">
                <p className="text-sm text-muted-foreground">
                  La cámara debe estar activa durante el examen.
                </p>
                <Button size="sm" onClick={startCamera}>
                  Activar Cámara
                </Button>
              </div>
            )}
          </div>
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
