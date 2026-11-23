// HU-10-CA1, CA6: nombre y apellido obligatorios, letras con tildes/ü/ñ, espacios, apóstrofo y guion, máx. 40.
import { describe, expect, it } from 'vitest';
import { MAX_NAME_LENGTH, normalizeName, validateName } from './personName.ts';

describe('validateName', () => {
  it.each(['María José', 'Ñandú', "O'Connor", 'Pérez-Gómez', 'Güemes', 'Łukasz', 'O’Brien'])('acepta «%s»', (name) => {
    expect(validateName(name)).toBeNull();
  });

  it('vacío o solo espacios cuenta como vacío', () => {
    expect(validateName('')).toBe('vacio');
    expect(validateName('    ')).toBe('vacio');
  });

  it.each(['Ana2', 'Ana!', 'Ana.', 'Ана', '---', "'"])('rechaza «%s» por los caracteres', (name) => {
    expect(validateName(name)).toBe('caracteres');
  });

  it(`hasta ${MAX_NAME_LENGTH} caracteres; los espacios de los extremos no cuentan`, () => {
    expect(validateName('a'.repeat(MAX_NAME_LENGTH))).toBeNull();
    expect(validateName(`  ${'a'.repeat(MAX_NAME_LENGTH)}  `)).toBeNull();
    expect(validateName('a'.repeat(MAX_NAME_LENGTH + 1))).toBe('largo');
  });

  it('una tilde escrita como letra + acento cuenta como un carácter', () => {
    expect(validateName(`${'a'.repeat(MAX_NAME_LENGTH - 1)}é`)).toBeNull();
  });
});

describe('normalizeName', () => {
  it('recorta, une espacios repetidos y usa el apóstrofo simple', () => {
    expect(normalizeName('  María   José  ')).toBe('María José');
    expect(normalizeName('O’Brien')).toBe("O'Brien");
    expect(normalizeName('José')).toBe('José');
  });
});
