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
