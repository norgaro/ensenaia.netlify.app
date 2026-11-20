// Puntaje del examen con aritmética entera (D-05, ADR-11, arquitectura §6.2).

/** Aprobación con 70 %: correctas / total ≥ PASS_NUMERATOR / PASS_DENOMINATOR (D-05). */
export const PASS_NUMERATOR = 7;
export const PASS_DENOMINATOR = 10;

/** true si se aprueba: correctas × 10 ≥ total × 7 (sin decimales, sin errores de redondeo). */
export function isPassing(correct: number, total: number): boolean {
  return total > 0 && correct * PASS_DENOMINATOR >= total * PASS_NUMERATOR;
}

/** Nota visible en porcentaje redondeado: Math.round(correctas / total × 100). */
export function scorePercent(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

/** Respuestas correctas mínimas para aprobar (5 → 4, 6 → 5, 7 → 5, 8 → 6). */
export function requiredCorrect(total: number): number {
  // Techo con enteros: el menor n con n × 10 ≥ total × 7.
  return Math.floor((total * PASS_NUMERATOR + PASS_DENOMINATOR - 1) / PASS_DENOMINATOR);
}
