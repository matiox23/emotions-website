import { useEffect, useRef, useState, type RefObject } from "react";
import type { IPoint } from "face-api.js";
import { loadFaceApiModels, type FaceApiModule } from "@/lib/faceapi";

const DETECTION_INTERVAL_MS = 250;
const LOOK_AWAY_OFFSET_THRESHOLD = 0.25;
const LOOK_AWAY_GRACE_MS = 1500;
/** Cuántos ciclos de detección fallidos se toleran antes de borrar la
 * máscara. Un solo frame sin rostro (parpadeo, movimiento brusco) no debe
 * hacer que la malla desaparezca y reaparezca — solo se limpia el canvas
 * tras perder el rostro de forma sostenida. */
const MISS_TOLERANCE_MS = DETECTION_INTERVAL_MS * 2.5;

interface UseFaceMonitorOptions {
  videoRef: RefObject<HTMLVideoElement>;
  canvasRef: RefObject<HTMLCanvasElement>;
  /** Solo corre el bucle de detección mientras la cámara está activa. */
  enabled: boolean;
  /** Se dispara una sola vez cuando el desvío de mirada se sostiene por LOOK_AWAY_GRACE_MS. */
  onLookAway?: () => void;
  /** Se dispara cuando el usuario vuelve a mirar a la pantalla tras un aviso. */
  onLookBack?: () => void;
}

interface FaceMonitorState {
  isLoading: boolean;
  error: string | null;
  faceDetected: boolean;
  isLookingAtScreen: boolean;
}

/**
 * Heurística geométrica de "mirada a cámara": face-api.js no incluye un
 * modelo de gaze/head-pose dedicado, así que se estima el giro horizontal
 * de la cabeza comparando la posición de la punta de la nariz (landmark 33)
 * contra el punto medio entre los ojos, normalizado por la distancia entre
 * ojos (para que la heurística no dependa de qué tan cerca está el rostro
 * de la cámara).
 */
function isLookingAtCamera(positions: IPoint[]): boolean {
  const leftEye = positions.slice(36, 42);
  const rightEye = positions.slice(42, 48);
  const noseTip = positions[33];

  const centerOf = (points: IPoint[]) => ({
    x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
    y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
  });

  const leftEyeCenter = centerOf(leftEye);
  const rightEyeCenter = centerOf(rightEye);
  const eyeMidX = (leftEyeCenter.x + rightEyeCenter.x) / 2;
  const faceWidth = Math.hypot(
    rightEyeCenter.x - leftEyeCenter.x,
    rightEyeCenter.y - leftEyeCenter.y
  );

  if (faceWidth === 0) return false;

  const offsetRatio = Math.abs(noseTip.x - eyeMidX) / faceWidth;
  return offsetRatio < LOOK_AWAY_OFFSET_THRESHOLD;
}

export function useFaceMonitor({
  videoRef,
  canvasRef,
  enabled,
  onLookAway,
  onLookBack,
}: UseFaceMonitorOptions): FaceMonitorState {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [isLookingAtScreen, setIsLookingAtScreen] = useState(false);

  const faceapiRef = useRef<FaceApiModule | null>(null);
  const lookAwaySinceRef = useRef<number | null>(null);
  const isWarningRef = useRef(false);
  const onLookAwayRef = useRef(onLookAway);
  const onLookBackRef = useRef(onLookBack);
  const lastMatchedSizeRef = useRef<{ width: number; height: number } | null>(
    null
  );
  const lastDetectionAtRef = useRef<number | null>(null);
  onLookAwayRef.current = onLookAway;
  onLookBackRef.current = onLookBack;

  useEffect(() => {
    let cancelled = false;
    loadFaceApiModels()
      .then((faceapi) => {
        if (cancelled) return;
        faceapiRef.current = faceapi;
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setIsLoading(false);
        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar los modelos de detección facial."
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!enabled || isLoading || error || !faceapiRef.current) return;
    const faceapi = faceapiRef.current;

    let cancelled = false;

    const handleLookAway = () => {
      const now = Date.now();
      if (lookAwaySinceRef.current === null) {
        lookAwaySinceRef.current = now;
      } else if (
        !isWarningRef.current &&
        now - lookAwaySinceRef.current >= LOOK_AWAY_GRACE_MS
      ) {
        isWarningRef.current = true;
        onLookAwayRef.current?.();
      }
    };

    const handleLookBack = () => {
      lookAwaySinceRef.current = null;
      if (isWarningRef.current) {
        isWarningRef.current = false;
        onLookBackRef.current?.();
      }
    };

    const tick = async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      const displaySize = {
        width: video.videoWidth,
        height: video.videoHeight,
      };
      if (displaySize.width === 0 || displaySize.height === 0) return;

      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks();

      if (cancelled) return;

      // matchDimensions reasigna canvas.width/height, lo que el navegador
      // trata como un resize y borra el contenido del canvas aunque el
      // tamaño no haya cambiado. Solo se llama cuando realmente cambia,
      // para no parpadear la máscara en cada ciclo de detección.
      const lastSize = lastMatchedSizeRef.current;
      if (
        !lastSize ||
        lastSize.width !== displaySize.width ||
        lastSize.height !== displaySize.height
      ) {
        faceapi.matchDimensions(canvas, displaySize);
        lastMatchedSizeRef.current = displaySize;
      }

      if (!detection) {
        // Un solo frame sin rostro (parpadeo, giro rápido) no borra la
        // máscara de inmediato: se conserva el último dibujo mientras la
        // ausencia no se sostenga por MISS_TOLERANCE_MS.
        const sinceLastDetection = lastDetectionAtRef.current
          ? Date.now() - lastDetectionAtRef.current
          : Infinity;
        if (sinceLastDetection >= MISS_TOLERANCE_MS) {
          canvas
            .getContext("2d")
            ?.clearRect(0, 0, canvas.width, canvas.height);
          setFaceDetected(false);
          setIsLookingAtScreen(false);
        }
        handleLookAway();
        return;
      }

      lastDetectionAtRef.current = Date.now();
      const resized = faceapi.resizeResults(detection, displaySize);
      canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
      faceapi.draw.drawFaceLandmarks(canvas, resized);

      const lookingAtScreen = isLookingAtCamera(resized.landmarks.positions);
      setFaceDetected(true);
      setIsLookingAtScreen(lookingAtScreen);

      if (lookingAtScreen) {
        handleLookBack();
      } else {
        handleLookAway();
      }
    };

    const intervalId = setInterval(tick, DETECTION_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(intervalId);
      lookAwaySinceRef.current = null;
      isWarningRef.current = false;
      lastMatchedSizeRef.current = null;
      lastDetectionAtRef.current = null;
    };
  }, [enabled, isLoading, error, videoRef, canvasRef]);

  return { isLoading, error, faceDetected, isLookingAtScreen };
}
