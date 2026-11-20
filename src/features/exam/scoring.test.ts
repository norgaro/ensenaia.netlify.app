// Puntaje con aritmética entera (D-05, ADR-11, HU-08-CA5).
import { describe, expect, it } from 'vitest';
import { isPassing, requiredCorrect, scorePercent } from './scoring.ts';

describe('isPassing / requiredCorrect', () => {
  it.each([
    [5, 4],
    [6, 5],
    [7, 5],
    [8, 6],
  ])('con %i preguntas hacen falta %i correctas', (total, required) => {
    expect(requiredCorrect(total)).toBe(required);
    expect(isPassing(required, total)).toBe(true);
    expect(isPassing(required - 1, total)).toBe(false);
  });

  it('tabla completa de 5 a 8 preguntas: aprueba si correctas × 10 ≥ total × 7', () => {
    for (let total = 5; total <= 8; total += 1) {
      for (let correct = 0; correct <= total; correct += 1) {
        expect(isPassing(correct, total)).toBe(correct >= requiredCorrect(total));
        expect(isPassing(correct, total)).toBe(correct * 10 >= total * 7);
      }
    }
  });

  it('caso límite: 4 de 6 es 67 % y no aprueba; 7 de 10 (70 % justo) aprueba', () => {
    expect(scorePercent(4, 6)).toBe(67);
    expect(isPassing(4, 6)).toBe(false);
    expect(isPassing(7, 10)).toBe(true);
    expect(requiredCorrect(10)).toBe(7);
  });

  it('sin preguntas no se aprueba', () => {
    expect(isPassing(0, 0)).toBe(false);
  });
});

describe('scorePercent', () => {
  it('redondea con Math.round(correctas / total × 100)', () => {
    expect(scorePercent(5, 6)).toBe(83);
    expect(scorePercent(5, 7)).toBe(71);
    expect(scorePercent(6, 8)).toBe(75);
    expect(scorePercent(4, 5)).toBe(80);
    expect(scorePercent(2, 3)).toBe(67);
    expect(scorePercent(0, 6)).toBe(0);
    expect(scorePercent(6, 6)).toBe(100);
    expect(scorePercent(0, 0)).toBe(0);
  });
});
