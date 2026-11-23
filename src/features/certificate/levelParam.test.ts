// Lectura del nivel de la dirección de P7 (HU-10-CA11).
import { describe, expect, it } from 'vitest';
import { parseLevelParam } from './levelParam.ts';

describe('parseLevelParam', () => {
  it('acepta números enteros positivos', () => {
    expect(parseLevelParam('1')).toBe(1);
    expect(parseLevelParam('2')).toBe(2);
    expect(parseLevelParam('99')).toBe(99);
  });

  it.each([undefined, '', '0', 'abc', '01', '1.5', '-1', '1a', ' 1', '99999'])('rechaza %j', (value) => {
    expect(parseLevelParam(value)).toBeNull();
  });
});
