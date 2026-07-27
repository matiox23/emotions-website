export type FaceApiModule = typeof import("face-api.js");

const MODEL_URL = "/models";

let loadPromise: Promise<FaceApiModule> | null = null;

/**
 * Carga face-api.js (~600 KB) de forma perezosa vía import() dinámico, solo
 * cuando alguien realmente activa la cámara — así el resto de la app no paga
 * ese peso en el bundle inicial. Idempotente: los pesos y el módulo solo se
 * descargan una vez aunque la cámara se apague/encienda varias veces.
 */
export function loadFaceApiModels(): Promise<FaceApiModule> {
  if (!loadPromise) {
    loadPromise = import("face-api.js").then(async (faceapi) => {
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      ]);
      return faceapi;
    });
  }
  return loadPromise;
}
