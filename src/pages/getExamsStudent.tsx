"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllExams, Exam } from "@/services/getExams";
import { enviarRespuestas, ResultadoRequest } from "@/services/sendResults";
import { format } from "date-fns";
import { RotatingLines } from "react-loader-spinner";
import { analyzeEmotion } from "@/services/analyzeEmotions";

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

  // Estado para el modal de resultado
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultScore, setResultScore] = useState<number | null>(null);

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
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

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
    const userId = localStorage.getItem("userId");
    if (!userId) {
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
      console.error("No hay un examen seleccionado.");
      return;
    }

    const payload: ResultadoRequest = {
      usuario_id: parseInt(userId, 10),
      respuestas: respuestas.map((respuesta) => ({
        pregunta_id: respuesta.preguntaId,
        opcion_id: respuesta.opcionId || 0,
      })),
    };

    try {
      const resultado = await enviarRespuestas(selectedExam.id, payload);

      // Mostrar el modal con el puntaje
      setResultScore(resultado.puntaje);
      setShowResultModal(true);

      stopCamera();
      setSelectedExam(null);
    } catch (error) {
      console.error("Error al enviar las respuestas:", error);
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
  };

  const captureImage = async () => {
    const video = document.querySelector("video");
    const userId = localStorage.getItem("userId");
    if (!userId) {
      console.error("ID del usuario no encontrado en localStorage.");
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
          const response = await analyzeEmotion({
            id_usuario: parseInt(userId, 10),
            img_base64: base64Image,
          });

          console.log("Emoción detectada:", response.emotion);
          console.log("Confianza:", response.confidence);
        } catch (error) {
          console.error("Error al analizar la emoción:", error);
        }
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start p-4 bg-gradient-to-br overflow-x-hidden">
      {/* Modal de resultado */}
      {showResultModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg p-6 shadow-lg text-center">
            <h3 className="text-lg font-bold text-green-600">
              ¡Examen enviado exitosamente!
            </h3>
            <p className="mt-2">
              Tu puntaje obtenido es:{" "}
              <span className="font-bold text-blue-600">{resultScore}%</span>
            </p>
            <button
              onClick={() => setShowResultModal(false)}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {selectedExam ? (
        <div className="flex w-full max-w-5xl">
          {/* Contenedor de Preguntas */}
          <Card className="flex-1 mr-4">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-center">
                Resolver Examen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <h3 className="text-xl font-bold">{selectedExam?.titulo}</h3>
              <p className="text-gray-600">{selectedExam?.descripcion}</p>
              <p className="text-sm text-gray-500">
                Fecha de creación:{" "}
                {selectedExam
                  ? format(new Date(selectedExam.fecha_creacion), "dd/MM/yyyy")
                  : ""}
              </p>

              <h4 className="text-lg font-semibold mt-4">Preguntas:</h4>
              <ul className="space-y-4 mt-2">
                {selectedExam?.preguntas.map((pregunta) => (
                  <li key={pregunta.id} className="border-t pt-2">
                    <p className="font-medium">{pregunta.texto}</p>
                    <ul className="ml-4 space-y-2">
                      {pregunta.opciones_respuesta.map((opcion) => (
                        <li key={opcion.id}>
                          <label className="flex items-center space-x-2">
                            <input
                              type="radio"
                              name={`pregunta-${pregunta.id}`}
                              value={opcion.id}
                              checked={
                                respuestas.find(
                                  (r) => r.preguntaId === pregunta.id
                                )?.opcionId === opcion.id
                              }
                              onChange={() =>
                                handleOptionChange(pregunta.id, opcion.id)
                              }
                              disabled={!isCameraOn}
                            />
                            <span>{opcion.texto}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              <button
                onClick={handleSubmit}
                disabled={!isCameraOn}
                className={`mt-6 px-4 py-2 rounded ${
                  isCameraOn
                    ? "bg-green-500 text-white hover:bg-green-600"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Enviar Respuestas
              </button>
              <button
                onClick={handleBackToList}
                className="mt-6 ml-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Volver a la Lista
              </button>
            </CardContent>
          </Card>

          {/* Contenedor de Cámara */}
          <Card className="w-1/3 sticky top-4">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-center">
                Cámara
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              {isCameraOn ? (
                <div className="relative">
                  <video
                    ref={(video) => {
                      if (video && stream) {
                        video.srcObject = stream;
                        video.play();
                      }
                    }}
                    className="w-full h-64 bg-black rounded-md"
                  />
                  <button
                    onClick={stopCamera}
                    className="absolute top-2 right-2 px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                  >
                    Apagar Cámara
                  </button>
                </div>
              ) : (
                <button
                  onClick={startCamera}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Activar Cámara
                </button>
              )}
            </CardContent>
          </Card>
        </div>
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
                    onClick={() => handleExamClick(examen)}
                    className="p-4 border border-gray-300 rounded shadow-md bg-white cursor-pointer hover:bg-gray-100"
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
