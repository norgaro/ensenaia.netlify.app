// Mezcla Fisher–Yates con generador aleatorio inyectable (ADR-11): sin sesgo y determinista en tests.

/** Devuelve un número en [0, 1), como Math.random. */
export type RandomSource = () => number;

/** Copia mezclada de la lista; la original no cambia. */
export function shuffle<T>(items: readonly T[], random: RandomSource = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    // Se acota por si el generador devuelve 1 (no debería).
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    const current = result[i] as T;
    result[i] = result[j] as T;
    result[j] = current;
  }
  return result;
}

/**
 * Generador pseudoaleatorio con semilla (mulberry32), para tests y pruebas reproducibles.
 * Con la misma semilla da siempre la misma secuencia.
 */
export function seededRandom(seed: number): RandomSource {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
