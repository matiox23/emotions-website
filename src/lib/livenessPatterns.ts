export type LivenessPatternId =
  | "turn-head"
  | "nod-down"
  | "look-up"
  | "blink-twice"
  | "open-mouth";

export interface LivenessPattern {
  id: LivenessPatternId;
  /** Instrucción mostrada al alumno durante el reto. */
  instruction: string;
}

/**
 * Los 5 patrones de movimiento entre los que se sortea el reto de
 * verificación al iniciar el examen. Se evita distinguir "izquierda" vs.
 * "derecha" porque el video de getUserMedia no está espejado y la
 * correspondencia con la mano del alumno no es fiable; el resto de los
 * patrones usan señales (vertical, parpadeo, boca) que no dependen de eso.
 */
export const LIVENESS_PATTERNS: LivenessPattern[] = [
  {
    id: "turn-head",
    instruction: "Gira la cabeza hacia un costado y vuelve al centro",
  },
  {
    id: "nod-down",
    instruction: "Baja la mirada, como asintiendo, y vuelve al centro",
  },
  {
    id: "look-up",
    instruction: "Levanta la mirada hacia arriba y vuelve al centro",
  },
  {
    id: "blink-twice",
    instruction: "Parpadea dos veces seguidas",
  },
  {
    id: "open-mouth",
    instruction: "Abre la boca y vuelve a cerrarla",
  },
];

export function pickRandomLivenessPattern(): LivenessPattern {
  const index = Math.floor(Math.random() * LIVENESS_PATTERNS.length);
  return LIVENESS_PATTERNS[index];
}
