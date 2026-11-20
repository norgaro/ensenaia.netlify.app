// Duración aproximada de un video en minutos: redondeo al minuto más cercano, mínimo 1
// (65 s → 1 min, 51 s → 1 min, 150 s → 3 min).
export function videoMinutes(seconds: number): number {
  return Math.max(1, Math.round(seconds / 60));
}
