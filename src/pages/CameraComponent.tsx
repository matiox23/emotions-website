import { useState, useRef, useCallback, useEffect } from "react";
import { Camera, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useFaceMonitor } from "@/hooks/useFaceMonitor";

const GAZE_TOAST_ID = "gaze-warning-camera-component";
const SPOOF_TOAST_ID = "spoof-warning-camera-component";
const CHALLENGE_TOAST_ID = "challenge-camera-component";

interface CameraComponentProps {
  onFaceDetected: (detected: boolean) => void;
  isFaceDetected: boolean;
  detectionStatus: string;
  setDetectionStatus: (status: string) => void;
}

export default function CameraComponent({
  onFaceDetected,
  isFaceDetected,
  detectionStatus,
  setDetectionStatus,
}: CameraComponentProps) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraActive(true);
        setDetectionStatus("Cámara activada. Buscando rostro...");
      }
    } catch (err) {
      console.error("Error accessing the camera:", err);
      setError(
        "No se pudo acceder a la cámara. Por favor, asegúrese de que tiene una cámara conectada y que ha dado permiso para usarla."
      );
    }
  }, [setDetectionStatus]);

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    onFaceDetected(false);
    setDetectionStatus("Cámara desactivada");
    toast.dismiss(GAZE_TOAST_ID);
    toast.dismiss(SPOOF_TOAST_ID);
    toast.dismiss(CHALLENGE_TOAST_ID);
  }, [onFaceDetected, setDetectionStatus]);

  const { isLoading, error: modelError, faceDetected } = useFaceMonitor({
    videoRef,
    canvasRef,
    enabled: isCameraActive,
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

  useEffect(() => {
    onFaceDetected(faceDetected);
  }, [faceDetected, onFaceDetected]);

  useEffect(() => {
    if (!isCameraActive) return;
    if (isLoading) {
      setDetectionStatus("Cargando modelos de detección…");
    } else if (faceDetected) {
      setDetectionStatus("Rostro detectado.");
    } else {
      setDetectionStatus(
        "No se detectó ningún rostro. Por favor, ajuste su posición."
      );
    }
  }, [isCameraActive, isLoading, faceDetected, setDetectionStatus]);

  return (
    <div className="flex flex-col gap-4">
      <div className="aspect-video bg-muted rounded-lg overflow-hidden relative">
        <video
          ref={videoRef}
          className={`w-full h-full object-cover ${
            isCameraActive ? "block" : "hidden"
          }`}
          autoPlay
          playsInline
          muted
          aria-label="Cámara de reconocimiento facial"
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full object-cover pointer-events-none"
        />
        {!isCameraActive && (
          <div className="flex items-center justify-center h-full">
            <Camera
              className="h-24 w-24 text-muted-foreground"
              aria-label="Cámara inactiva"
            />
          </div>
        )}
      </div>
      <Button
        size="lg"
        className="w-full px-8"
        onClick={isCameraActive ? stopCamera : startCamera}
        aria-label={isCameraActive ? "Detener cámara" : "Iniciar cámara"}
      >
        {isCameraActive ? "Detener cámara" : "Activar cámara"}
      </Button>
      <Alert variant={isFaceDetected ? "default" : "destructive"}>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>
          {isFaceDetected ? "Rostro Detectado" : "Rostro No Detectado"}
        </AlertTitle>
        <AlertDescription>{detectionStatus}</AlertDescription>
      </Alert>
      {(error || modelError) && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error ?? modelError}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
