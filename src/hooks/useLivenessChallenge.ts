import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { loadFaceApiModels } from "@/lib/faceapi";
import {
  createBlinkDetector,
  getEyeAspectRatio,
  getHorizontalOffsetRatio,
  getMouthAspectRatio,
  getVerticalRatio,
} from "@/lib/faceGeometry";
import {
  pickRandomLivenessPattern,
  type LivenessPattern,
} from "@/lib/livenessPatterns";

const DETECTION_INTERVAL_MS = 250;
/** Un parpadeo dura ~100-400ms; a 250ms de intervalo es fácil que la
 * detección se salte por completo el frame con los ojos cerrados. Solo para
 * ese patrón se muestrea más rápido. */
const BLINK_DETECTION_INTERVAL_MS = 100;
const CHALLENGE_TIMEOUT_MS = 10000;
/** Los primeros samples se usan solo para fijar la posición neutral de cada
 * rostro (varía persona a persona); recién después se evalúa el patrón. */
const BASELINE_SAMPLES = 3;

const TURN_HEAD_THRESHOLD = 0.45;
const VERTICAL_DELTA_THRESHOLD = 0.15;
const MOUTH_OPEN_DELTA_THRESHOLD = 0.12;

export type LivenessChallengeStatus =
  | "idle"
  | "loading"
  | "active"
  | "passed"
  | "failed";

interface UseLivenessChallengeOptions {
  videoRef: RefObject<HTMLVideoElement>;
}

interface LivenessChallengeState {
  status: LivenessChallengeStatus;
  pattern: LivenessPattern | null;
  /** Cantidad de veces que el reto se marcó como fallido (movimiento no
   * detectado a tiempo) desde el último reset(). */
  failCount: number;
  start: () => void;
  reset: () => void;
}

export function useLivenessChallenge({
  videoRef,
}: UseLivenessChallengeOptions): LivenessChallengeState {
  const [status, setStatus] = useState<LivenessChallengeStatus>("idle");
  const [pattern, setPattern] = useState<LivenessPattern | null>(null);
  const [failCount, setFailCount] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = useRef<number | null>(null);
  const baselineSamplesRef = useRef<number[]>([]);
  const baselineRef = useRef<number | null>(null);
  const blinkCountRef = useRef(0);
  const blinkDetectorRef = useRef(createBlinkDetector());
  const processingRef = useRef(false);
  const runIdRef = useRef(0);

  const stopInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    stopInterval();
    runIdRef.current += 1;
    startedAtRef.current = null;
    baselineSamplesRef.current = [];
    baselineRef.current = null;
    blinkCountRef.current = 0;
    blinkDetectorRef.current.reset();
    processingRef.current = false;
    setStatus("idle");
    setPattern(null);
    setFailCount(0);
  }, [stopInterval]);

  const start = useCallback(() => {
    stopInterval();
    const runId = ++runIdRef.current;
    startedAtRef.current = null;
    baselineSamplesRef.current = [];
    baselineRef.current = null;
    blinkCountRef.current = 0;
    blinkDetectorRef.current.reset();
    processingRef.current = false;

    const chosen = pickRandomLivenessPattern();
    setPattern(chosen);
    setStatus("loading");

    loadFaceApiModels()
      .then((faceapi) => {
        if (runIdRef.current !== runId) return;

        startedAtRef.current = Date.now();
        setStatus("active");

        const baselineMetricFor = (patternId: LivenessPattern["id"]) => {
          switch (patternId) {
            case "nod-down":
            case "look-up":
              return getVerticalRatio;
            case "open-mouth":
              return getMouthAspectRatio;
            default:
              return null;
          }
        };

        const tick = async () => {
          // detectSingleFace es async; sin este guard, si un ciclo tarda más
          // que el intervalo (habitual con el muestreo rápido de parpadeo),
          // se acumulan llamadas superpuestas que compiten por la cámara.
          if (processingRef.current) return;
          processingRef.current = true;

          try {
            const video = videoRef.current;
            if (!video || video.readyState < 2) return;

            const detection = await faceapi
              .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
              .withFaceLandmarks();

            if (runIdRef.current !== runId) return;

            const now = Date.now();
            const elapsed = now - (startedAtRef.current ?? now);
            if (elapsed >= CHALLENGE_TIMEOUT_MS) {
              stopInterval();
              setStatus("failed");
              setFailCount((count) => count + 1);
              return;
            }

            if (!detection) return;
            const positions = detection.landmarks.positions;

            const ear = getEyeAspectRatio(positions);
            if (blinkDetectorRef.current.update(ear)) {
              blinkCountRef.current += 1;
            }

            const baselineMetric = baselineMetricFor(chosen.id);
            if (baselineMetric && baselineRef.current === null) {
              baselineSamplesRef.current.push(baselineMetric(positions));
              if (baselineSamplesRef.current.length >= BASELINE_SAMPLES) {
                const samples = baselineSamplesRef.current;
                baselineRef.current =
                  samples.reduce((sum, v) => sum + v, 0) / samples.length;
              }
              return;
            }

            let passed = false;
            switch (chosen.id) {
              case "turn-head":
                passed =
                  getHorizontalOffsetRatio(positions) >= TURN_HEAD_THRESHOLD;
                break;
              case "nod-down":
                if (baselineRef.current !== null) {
                  passed =
                    getVerticalRatio(positions) - baselineRef.current >=
                    VERTICAL_DELTA_THRESHOLD;
                }
                break;
              case "look-up":
                if (baselineRef.current !== null) {
                  passed =
                    baselineRef.current - getVerticalRatio(positions) >=
                    VERTICAL_DELTA_THRESHOLD;
                }
                break;
              case "open-mouth":
                if (baselineRef.current !== null) {
                  passed =
                    getMouthAspectRatio(positions) - baselineRef.current >=
                    MOUTH_OPEN_DELTA_THRESHOLD;
                }
                break;
              case "blink-twice":
                passed = blinkCountRef.current >= 2;
                break;
            }

            if (passed) {
              stopInterval();
              setStatus("passed");
            }
          } finally {
            processingRef.current = false;
          }
        };

        const intervalMs =
          chosen.id === "blink-twice"
            ? BLINK_DETECTION_INTERVAL_MS
            : DETECTION_INTERVAL_MS;
        intervalRef.current = setInterval(tick, intervalMs);
      })
      .catch(() => {
        if (runIdRef.current !== runId) return;
        setStatus("failed");
      });
  }, [stopInterval, videoRef]);

  useEffect(() => stopInterval, [stopInterval]);

  return { status, pattern, failCount, start, reset };
}
