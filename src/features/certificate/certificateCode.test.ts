// HU-10-CA8: código EIA-N{n}-XXXX-XXXX, alfabeto sin caracteres confusos, crypto.getRandomValues.
import { describe, expect, it, vi } from 'vitest';
import { CODE_ALPHABET, CODE_PATTERN, generateCertificateCode, type RandomBytes } from './certificateCode.ts';

/** Generador que devuelve siempre los mismos bytes. */
const fixed =
  (...values: number[]): RandomBytes =>
  (bytes) => {
    bytes.forEach((_, index) => {
      bytes[index] = values[index % values.length] ?? 0;
    });
    return bytes;
  };

describe('generateCertificateCode', () => {
  it('tiene el formato EIA-N{nivel}-XXXX-XXXX', () => {
    expect(generateCertificateCode(1)).toMatch(CODE_PATTERN);
    expect(generateCertificateCode(12)).toMatch(/^EIA-N12-/);
  });

  it('el alfabeto no tiene 0, O, 1, I, L ni U', () => {
    expect(CODE_ALPHABET).toHaveLength(30);
    for (const char of '01OILU') expect(CODE_ALPHABET).not.toContain(char);
    for (let index = 0; index < 200; index += 1) {
      const body = generateCertificateCode(1).slice(7).replace('-', '');
      for (const char of body) expect(CODE_ALPHABET).toContain(char);
    }
  });

  it('con un generador inyectado el resultado es predecible', () => {
    expect(generateCertificateCode(1, fixed(0, 1, 2, 3, 4, 5, 6, 7))).toBe('EIA-N1-2345-6789');
  });

  it('descarta los bytes que sesgarían el reparto (≥ 240)', () => {
    expect(generateCertificateCode(1, fixed(255, 240, 29))).toBe('EIA-N1-ZZZZ-ZZZZ');
  });

  it('usa crypto.getRandomValues y dos códigos seguidos difieren', () => {
    const spy = vi.spyOn(crypto, 'getRandomValues');
    const first = generateCertificateCode(1);
    const second = generateCertificateCode(1);
    expect(spy).toHaveBeenCalled();
    expect(first).not.toBe(second);
  });
});
