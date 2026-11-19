import { describe, expect, it } from 'vitest';
import { parseSectionNumber, sectionPath } from './sectionNumber.ts';

describe('parseSectionNumber', () => {
  it.each([
    ['1', 1],
    ['3', 3],
    ['5', 5],
  ])('acepta %s', (param, expected) => {
    expect(parseSectionNumber(param, 5)).toBe(expected);
  });

  it.each(['0', '6', '9', 'abc', '-1', '01', '2.5', '1a', '', ' 1'])('rechaza "%s"', (param) => {
    expect(parseSectionNumber(param, 5)).toBeNull();
  });

  it('rechaza un parámetro ausente', () => {
    expect(parseSectionNumber(undefined, 5)).toBeNull();
  });

  it('arma la dirección de la sección', () => {
    expect(sectionPath(2)).toBe('/introduccion/2');
  });
});
