import { describe, expect, it } from 'vitest';
import { formatTemplate } from './format.ts';

describe('formatTemplate', () => {
  it('reemplaza las variables por sus valores', () => {
    expect(formatTemplate('Sección {actual} de {total}', { actual: 2, total: 5 })).toBe('Sección 2 de 5');
  });

  it('reemplaza la misma variable varias veces', () => {
    expect(formatTemplate('{n} y {n}', { n: 'a' })).toBe('a y a');
  });

  it('deja la variable tal cual si falta el valor', () => {
    expect(formatTemplate('Hola {nombre}', {})).toBe('Hola {nombre}');
  });

  it('no cambia un texto sin variables', () => {
    expect(formatTemplate('Inicio', { actual: 1 })).toBe('Inicio');
  });
});
