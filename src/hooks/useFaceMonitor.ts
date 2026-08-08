import { useEffect, useRef, useState, type RefObject } from "react";
import type { IPoint } from "face-api.js";
import { loadFaceApiModels, type FaceApiModule } from "@/lib/faceapi";
import {
  createBlinkDetector,
  drawFaceMesh,
  getEyeAspectRatio,
  getHorizontalOffsetRatio,
  lerpPositions,
} from "@/lib/faceGeometry";

const DETECTION_INTERVAL_MS = 250;
const LOOK_AWAY_OFFSET_THRESHOLD = 0.25;
const LOOK_AWAY_GRACE_MS = 1500;
/** Cuántos ciclos de detección fallidos se toleran antes de borrar la
 * máscara. Un solo frame sin rostro (parpadeo, movimiento brusco) no debe
 * hacer que la malla desaparezca y reaparezca — solo se limpia el canvas
 * tras perder el rostro de forma sostenida. */
const MISS_TOLERANCE_MS = DETECTION_INTERVAL_MS * 2.5;

/** Si no se detecta ningún parpadeo durante este tiempo con un rostro
 * presente de forma continua, es sospechoso de ser una foto/video estático
 * en vez de una persona real (liveness check barato, sin modelo dedicado). */
const NO_BLINK_TIMEOUT_MS = 15000;

/** Cada cuánto se le pide al usuario un "reto" de movimiento (girar la
 * cabeza) para confirmar que hay una persona real frente a la cámara. */
const CHALLENGE_INTERVAL_MS = 45000;
/** Tiempo que el usuario tiene para completar el reto antes de que se
 * marque como fallido. */
const CHALLENGE_DURATION_MS = 8000;
/** El giro debe ser claramente mayor al umbral de "mirando a la pantalla"
 * para no confundirse con un desvío casual de la mirada. */
const CHALLENGE_OFFSET_THRESHOLD = 0.45;

interface UseFaceMonitorOptions {
  videoRef: RefObject<HTMLVideoElement>;
  canvasRef: RefObject<HTMLCanvasElement>;
  /** Solo corre el bucle de detección mientras la cámara está activa. */
  enabled: boolean;
  /** Se dispara una sola vez cuando el desvío de mirada se sostiene por LOOK_AWAY_GRACE_MS. */
  onLookAway?: () => void;
  /** Se dispara cuando el usuario vuelve a mirar a la pantalla tras un aviso. */
  onLookBack?: () => void;
  /** Se dispara cuando pasa mucho tiempo con rostro presente pero sin ningún
   * parpadeo — señal de que podría tratarse de una foto o video en vez de
   * una persona real. */
  onSuspectedSpoof?: () => void;
  /** Se dispara cuando se pide al usuario que gire la cabeza para confirmar
   * que está presente. */
  onChallengeStart?: () => void;
  /** Se dispara con el resultado del reto (true si el usuario giró la
   * cabeza a tiempo, false si expiró sin movimiento). */
  onChallengeResult?: (passed: boolean) => void;
  /** Color (CSS) de la malla y los puntos dibujados sobre el rostro. Permite
   * que quien consume el hook la pinte de verde/rojo según el resultado de
   * un reto de verificación externo. Por defecto usa los colores propios de
   * face-api.js. */
  maskColor?: string;
}

interface FaceMonitorState {
  isLoading: boolean;
  error: string | null;
  faceDetected: boolean;
  isLookingAtScreen: boolean;
  blinkCount: number;
  isLikelySpoof: boolean;
}

export function useFaceMonitor({
  videoRef,
  canvasRef,
  enabled,
  onLookAway,
  onLookBack,
  onSuspectedSpoof,
  onChallengeStart,
  onChallengeResult,
  maskColor,
}: UseFaceMonitorOptions): FaceMonitorState {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [isLookingAtScreen, setIsLookingAtScreen] = useState(false);
  const [blinkCount, setBlinkCount] = useState(0);
  const [isLikelySpoof, setIsLikelySpoof] = useState(false);

  const faceapiRef = useRef<FaceApiModule | null>(null);
  const lookAwaySinceRef = useRef<number | null>(null);
  const isWarningRef = useRef(false);
  const onLookAwayRef = useRef(onLookAway);
  const onLookBackRef = useRef(onLookBack);
  const onSuspectedSpoofRef = useRef(onSuspectedSpoof);
  const onChallengeStartRef = useRef(onChallengeStart);
  const onChallengeResultRef = useRef(onChallengeResult);
  const maskColorRef = useRef(maskColor);
  const lastMatchedSizeRef = useRef<{ width: number; height: number } | null>(
    null
  );
  const lastDetectionAtRef = useRef<number | null>(null);
  const processingRef = useRef(false);

  // Posiciones para animar la máscara a 60fps entre detecciones reales
  // (que solo llegan cada DETECTION_INTERVAL_MS): en vez de saltar de una
  // posición a la siguiente, se interpola entre la última y la nueva.
  const prevPositionsRef = useRef<IPoint[] | null>(null);
  const targetPositionsRef = useRef<IPoint[] | null>(null);
  const transitionStartRef = useRef(0);

  // Estado del detector de parpadeo.
  const blinkDetectorRef = useRef(createBlinkDetector());
  const lastBlinkAtRef = useRef<number | null>(null);
  const spoofWarnedRef = useRef(false);

  // Estado del reto de giro de cabeza.
  const nextChallengeAtRef = useRef<number | null>(null);
  const challengeActiveSinceRef = useRef<number | null>(null);
  const challengeMaxOffsetRef = useRef(0);

  onLookAwayRef.current = onLookAway;
  onLookBackRef.current = onLookBack;
  onSuspectedSpoofRef.current = onSuspectedSpoof;
  onChallengeStartRef.current = onChallengeStart;
  onChallengeResultRef.current = onChallengeResult;
  maskColorRef.current = maskColor;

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
    const blinkDetector = blinkDetectorRef.current;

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

    /** Detecta transiciones cerrado -> abierto como un parpadeo y reinicia
     * el contador de "sin parpadeo" que alimenta la sospecha de spoofing. */
    const trackBlink = (positions: IPoint[], now: number) => {
      const ear = getEyeAspectRatio(positions);
      if (blinkDetector.update(ear)) {
        lastBlinkAtRef.current = now;
        spoofWarnedRef.current = false;
        setIsLikelySpoof(false);
        setBlinkCount((count) => count + 1);
      }

      if (lastBlinkAtRef.current === null) {
        lastBlinkAtRef.current = now;
      }
      if (
        !spoofWarnedRef.current &&
        now - lastBlinkAtRef.current >= NO_BLINK_TIMEOUT_MS
      ) {
        spoofWarnedRef.current = true;
        setIsLikelySpoof(true);
        onSuspectedSpoofRef.current?.();
      }
    };

    /** Pide periódicamente un giro de cabeza y verifica que el usuario lo
     * complete a tiempo; una foto o video estático no puede reaccionar al
     * reto. */
    const trackChallenge = (offsetRatio: number, now: number) => {
      if (nextChallengeAtRef.current === null) {
        nextChallengeAtRef.current = now + CHALLENGE_INTERVAL_MS;
        return;
      }

      if (challengeActiveSinceRef.current === null) {
        if (now >= nextChallengeAtRef.current) {
          challengeActiveSinceRef.current = now;
          challengeMaxOffsetRef.current = 0;
          onChallengeStartRef.current?.();
        }
        return;
      }

      challengeMaxOffsetRef.current = Math.max(
        challengeMaxOffsetRef.current,
        offsetRatio
      );

      const elapsed = now - challengeActiveSinceRef.current;
      const passed = challengeMaxOffsetRef.current >= CHALLENGE_OFFSET_THRESHOLD;

      if (passed || elapsed >= CHALLENGE_DURATION_MS) {
        challengeActiveSinceRef.current = null;
        nextChallengeAtRef.current = now + CHALLENGE_INTERVAL_MS;
        onChallengeResultRef.current?.(passed);
      }
    };

    const tick = async () => {
      // detectSingleFace es async y puede tardar más que el intervalo en
      // equipos lentos; sin este guard se acumulan llamadas superpuestas
      // que compiten por CPU y terminan haciendo la máscara menos fluida,
      // no más.
      if (processingRef.current) return;
      processingRef.current = true;

      try {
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
            setFaceDetected(false);
            setIsLookingAtScreen(false);
            prevPositionsRef.current = null;
            targetPositionsRef.current = null;
            // Sin rostro no hay señal de liveness que evaluar: se reinician
            // los relojes en vez de acumular tiempo "sin parpadeo" contra
            // alguien que ni siquiera está frente a la cámara.
            lastBlinkAtRef.current = null;
            blinkDetector.reset();
            spoofWarnedRef.current = false;
            setIsLikelySpoof(false);
            nextChallengeAtRef.current = null;
            challengeActiveSinceRef.current = null;
          }
          handleLookAway();
          return;
        }

        const now = Date.now();
        lastDetectionAtRef.current = now;
        const resized = faceapi.resizeResults(detection, displaySize);
        const positions = resized.landmarks.positions;

        // El siguiente cuadro de animación interpola desde donde iba la
        // máscara (no desde la detección anterior), para que el cambio de
        // color por ejemplo no produzca un salto visible.
        prevPositionsRef.current = targetPositionsRef.current ?? positions;
        targetPositionsRef.current = positions;
        transitionStartRef.current = now;

        const offsetRatio = getHorizontalOffsetRatio(positions);
        const lookingAtScreen = offsetRatio < LOOK_AWAY_OFFSET_THRESHOLD;
        setFaceDetected(true);
        setIsLookingAtScreen(lookingAtScreen);

        trackBlink(positions, now);

        const challengeWasActive = challengeActiveSinceRef.current !== null;
        trackChallenge(offsetRatio, now);

        // Mientras el reto de giro está activo se espera que el usuario mire
        // fuera de cámara a propósito: no tiene sentido dispararle además el
        // aviso de "mirá la pantalla" por el mismo movimiento.
        if (challengeWasActive || challengeActiveSinceRef.current !== null) {
          lookAwaySinceRef.current = null;
        } else if (lookingAtScreen) {
          handleLookBack();
        } else {
          handleLookAway();
        }
      } finally {
        processingRef.current = false;
      }
    };

    // Dibuja cada cuadro de animación (~60fps) interpolando entre la última
    // detección real y la nueva, en vez de esperar a la próxima detección
    // cada DETECTION_INTERVAL_MS para redibujar — eso es lo que hacía que
    // la máscara se viera "a saltos".
    let rafId: number;
    const drawFrame = () => {
      const canvas = canvasRef.current;
      const target = targetPositionsRef.current;
      const ctx = canvas?.getContext("2d");
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (target) {
          const prev = prevPositionsRef.current ?? target;
          const t = Math.min(
            1,
            Math.max(0, (Date.now() - transitionStartRef.current) / DETECTION_INTERVAL_MS)
          );
          const interpolated = lerpPositions(prev, target, t);
          const color = maskColorRef.current;
          drawFaceMesh(
            ctx,
            interpolated,
            color ? { lineColor: color, pointColor: color } : undefined
          );
        }
      }
      rafId = requestAnimationFrame(drawFrame);
    };
    rafId = requestAnimationFrame(drawFrame);

    const intervalId = setInterval(tick, DETECTION_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(intervalId);
      cancelAnimationFrame(rafId);
      lookAwaySinceRef.current = null;
      isWarningRef.current = false;
      lastMatchedSizeRef.current = null;
      lastDetectionAtRef.current = null;
      processingRef.current = false;
      prevPositionsRef.current = null;
      targetPositionsRef.current = null;
      blinkDetector.reset();
      lastBlinkAtRef.current = null;
      spoofWarnedRef.current = false;
      nextChallengeAtRef.current = null;
      challengeActiveSinceRef.current = null;
    };
  }, [enabled, isLoading, error, videoRef, canvasRef]);

  return {
    isLoading,
    error,
    faceDetected,
    isLookingAtScreen,
    blinkCount,
    isLikelySpoof,
  };
}
