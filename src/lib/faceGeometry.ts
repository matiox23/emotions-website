import type { IPoint } from "face-api.js";

const dist = (a: IPoint, b: IPoint) => Math.hypot(a.x - b.x, a.y - b.y);

const centerOf = (points: IPoint[]) => ({
  x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
  y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
});

/**
 * Estima el giro horizontal de la cabeza comparando la punta de la nariz
 * (landmark 33) contra el punto medio entre los ojos, normalizado por la
 * distancia entre ojos (face-api.js no expone un modelo de head-pose
 * dedicado). Cerca de 0 = mirando al frente; crece con el giro.
 */
export function getHorizontalOffsetRatio(positions: IPoint[]): number {
  const leftEye = positions.slice(36, 42);
  const rightEye = positions.slice(42, 48);
  const noseTip = positions[33];

  const leftEyeCenter = centerOf(leftEye);
  const rightEyeCenter = centerOf(rightEye);
  const eyeMidX = (leftEyeCenter.x + rightEyeCenter.x) / 2;
  const faceWidth = dist(leftEyeCenter, rightEyeCenter);

  if (faceWidth === 0) return 0;
  return Math.abs(noseTip.x - eyeMidX) / faceWidth;
}

/**
 * Posición vertical relativa de la nariz entre la línea de ojos y el mentón
 * (landmark 8): sube (ratio menor) al mirar hacia arriba, baja (ratio mayor)
 * al mirar hacia abajo. Depende de la geometría de cada rostro, por eso se
 * usa siempre como delta contra una línea base capturada al inicio del
 * reto, nunca como valor absoluto.
 */
export function getVerticalRatio(positions: IPoint[]): number {
  const leftEye = positions.slice(36, 42);
  const rightEye = positions.slice(42, 48);
  const eyeMidY = (centerOf(leftEye).y + centerOf(rightEye).y) / 2;
  const chinY = positions[8].y;
  const noseTipY = positions[33].y;

  const faceHeight = chinY - eyeMidY;
  if (faceHeight === 0) return 0.5;
  return (noseTipY - eyeMidY) / faceHeight;
}

/**
 * EAR (eye aspect ratio) promediado entre ambos ojos:
 * (||p2-p6|| + ||p3-p5||) / (2 * ||p1-p4||). Cae cuando el párpado cubre el
 * ojo y se recupera al volver a abrirse.
 */
export function getEyeAspectRatio(positions: IPoint[]): number {
  const earFor = (eye: IPoint[]) => {
    const vertical1 = dist(eye[1], eye[5]);
    const vertical2 = dist(eye[2], eye[4]);
    const horizontal = dist(eye[0], eye[3]);
    if (horizontal === 0) return 1;
    return (vertical1 + vertical2) / (2 * horizontal);
  };

  const leftEye = positions.slice(36, 42);
  const rightEye = positions.slice(42, 48);
  return (earFor(leftEye) + earFor(rightEye)) / 2;
}

/**
 * MAR (mouth aspect ratio): apertura vertical de labios sobre el ancho de
 * boca. Igual que el ratio vertical, varía por persona, así que se usa como
 * delta contra una línea base.
 */
export function getMouthAspectRatio(positions: IPoint[]): number {
  const vertical = dist(positions[51], positions[57]);
  const horizontal = dist(positions[48], positions[54]);
  if (horizontal === 0) return 0;
  return vertical / horizontal;
}

export function isLookingAtCamera(
  positions: IPoint[],
  offsetThreshold: number
): boolean {
  return getHorizontalOffsetRatio(positions) < offsetThreshold;
}

/**
 * Detector de parpadeo con umbral adaptativo: un umbral fijo de EAR falla
 * porque el EAR "ojos abiertos" varía bastante entre personas (forma de
 * ojo, ángulo/distancia de cámara). En vez de eso se sigue el máximo de EAR
 * observado (que converge al valor de ojos abiertos) y se considera cerrado
 * cualquier caída relativa por debajo de ese máximo, sea cual sea su valor
 * absoluto.
 */
export function createBlinkDetector(closedRatio = 0.78) {
  let openEar = 0;
  let eyesClosed = false;

  return {
    /** Devuelve true si esta muestra completa un parpadeo (cerrado -> abierto). */
    update(ear: number): boolean {
      const closedThreshold = openEar * closedRatio;
      const isClosed = openEar > 0 && ear < closedThreshold;

      if (isClosed) {
        eyesClosed = true;
      } else {
        // Solo se actualiza el máximo con ojos abiertos, para no dejar que
        // un parpadeo sostenido "baje" el umbral y quede sin poder
        // detectarse de nuevo.
        openEar = Math.max(openEar, ear);
        if (eyesClosed) {
          eyesClosed = false;
          return true;
        }
      }
      return false;
    },
    reset() {
      openEar = 0;
      eyesClosed = false;
    },
  };
}

/**
 * Interpola linealmente entre dos sets de landmarks (mismo largo y orden).
 * Se usa para animar la máscara punto a punto entre dos detecciones reales,
 * en vez de saltar de una posición a la siguiente cada vez que llega un
 * resultado nuevo del modelo.
 */
export function lerpPositions(
  from: IPoint[],
  to: IPoint[],
  t: number
): IPoint[] {
  return to.map((p, i) => {
    const start = from[i] ?? p;
    return {
      x: start.x + (p.x - start.x) * t,
      y: start.y + (p.y - start.y) * t,
    };
  });
}

interface DrawFaceMeshOptions {
  lineColor?: string;
  pointColor?: string;
  lineWidth?: number;
  pointSize?: number;
}

function drawContour(
  ctx: CanvasRenderingContext2D,
  points: IPoint[],
  isClosed = false
) {
  ctx.beginPath();
  points.slice(1).forEach((point, prevIdx) => {
    const from = points[prevIdx];
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(point.x, point.y);
  });
  if (isClosed) {
    const from = points[points.length - 1];
    const to = points[0];
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
  }
  ctx.stroke();
}

/**
 * Dibuja la malla de 68 landmarks directamente sobre un contexto 2D, igual
 * que face-api.js's drawFaceLandmarks, pero operando sobre un array de
 * puntos plano en vez de una instancia de FaceLandmarks68 — así puede
 * recibir posiciones interpoladas cuadro a cuadro en vez de solo los
 * resultados crudos de cada detección.
 */
export function drawFaceMesh(
  ctx: CanvasRenderingContext2D,
  positions: IPoint[],
  options: DrawFaceMeshOptions = {}
) {
  const {
    lineColor = "rgba(0, 255, 255, 1)",
    pointColor = "rgba(255, 0, 255, 1)",
    lineWidth = 1,
    pointSize = 2,
  } = options;

  ctx.strokeStyle = lineColor;
  ctx.lineWidth = lineWidth;
  drawContour(ctx, positions.slice(0, 17)); // mandíbula
  drawContour(ctx, positions.slice(17, 22)); // ceja derecha
  drawContour(ctx, positions.slice(22, 27)); // ceja izquierda
  drawContour(ctx, positions.slice(27, 36)); // nariz
  drawContour(ctx, positions.slice(36, 42), true); // ojo derecho
  drawContour(ctx, positions.slice(42, 48), true); // ojo izquierdo
  drawContour(ctx, positions.slice(48, 68), true); // boca

  ctx.fillStyle = pointColor;
  positions.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, pointSize, 0, 2 * Math.PI);
    ctx.fill();
  });
}
