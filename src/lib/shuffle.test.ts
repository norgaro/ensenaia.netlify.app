// Mezcla Fisher–Yates con aleatorio inyectable (ADR-11).
import { describe, expect, it } from 'vitest';
import { seededRandom, shuffle } from './shuffle.ts';

/** Generador que devuelve los valores dados, en orden. */
function sequence(values: number[]): () => number {
  let index = 0;
  return () => values[index++ % values.length] ?? 0;
}

describe('shuffle', () => {
  it('no cambia la lista original y conserva todos los elementos', () => {
    const items = [1, 2, 3, 4, 5];
    const result = shuffle(items, seededRandom(7));
    expect(items).toEqual([1, 2, 3, 4, 5]);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('es determinista con el mismo generador', () => {
    expect(shuffle(['a', 'b', 'c', 'd'], seededRandom(42))).toEqual(shuffle(['a', 'b', 'c', 'd'], seededRandom(42)));
  });

  it('aplica Fisher–Yates: con aleatorio 0 rota, con aleatorio casi 1 deja igual', () => {
    // i=3 → j=0; i=2 → j=0; i=1 → j=0.
    expect(shuffle(['a', 'b', 'c', 'd'], () => 0)).toEqual(['b', 'c', 'd', 'a']);
    expect(shuffle(['a', 'b', 'c', 'd'], () => 0.999)).toEqual(['a', 'b', 'c', 'd']);
    // i=2: floor(0.5×3)=1 → [a,c,b]; i=1: floor(0×2)=0 → [c,a,b].
    expect(shuffle(['a', 'b', 'c'], sequence([0.5, 0]))).toEqual(['c', 'a', 'b']);
  });

  it('tolera un generador que devuelve 1', () => {
    expect(shuffle([1, 2, 3], () => 1)).toEqual([1, 2, 3]);
  });

  it('listas vacías o de un elemento quedan igual', () => {
    expect(shuffle([], Math.random)).toEqual([]);
    expect(shuffle(['x'], Math.random)).toEqual(['x']);
  });
});

describe('seededRandom', () => {
  it('da valores en [0, 1) y la misma secuencia con la misma semilla', () => {
    const a = seededRandom(1);
    const b = seededRandom(1);
    for (let i = 0; i < 50; i += 1) {
      const value = a();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      expect(b()).toBe(value);
    }
  });
});
