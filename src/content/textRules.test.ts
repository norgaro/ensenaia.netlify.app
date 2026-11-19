import { describe, expect, it } from 'vitest';
import {
  countWords,
  countWordsIn,
  findPlaceholders,
  hasUnbalancedBraces,
  hasValidBold,
  parseBold,
} from './textRules.ts';

describe('parseBold', () => {
  it('separa el texto en segmentos normales y en negrita', () => {
    expect(parseBold('Hola **mundo** feliz')).toEqual([
      { text: 'Hola ', bold: false },
      { text: 'mundo', bold: true },
      { text: ' feliz', bold: false },
    ]);
  });

  it('acepta un párrafo entero en negrita (rótulos de la sección 4)', () => {
    expect(parseBold('**La IA te puede ayudar a:**')).toEqual([{ text: 'La IA te puede ayudar a:', bold: true }]);
  });

  it('devuelve un solo segmento si no hay negrita', () => {
    expect(parseBold('Sin marcas')).toEqual([{ text: 'Sin marcas', bold: false }]);
  });

  it.each(['**sin cerrar', 'un * suelto', '***triple***', 'vacía ****', 'dos **a** y **b'])(
    'rechaza negrita mal escrita: %s',
    (text) => {
      expect(parseBold(text)).toBeNull();
      expect(hasValidBold(text)).toBe(false);
    },
  );
});

describe('variables entre llaves', () => {
  it('encuentra las variables en orden', () => {
    expect(findPlaceholders('Sección {actual} de {total}')).toEqual(['actual', 'total']);
  });

  it('detecta llaves sin cerrar', () => {
    expect(hasUnbalancedBraces('Sección {actual de {total}')).toBe(true);
    expect(hasUnbalancedBraces('Sección {actual} de {total}')).toBe(false);
  });
});

describe('countWords', () => {
  it('cuenta palabras sin contar las marcas de negrita ni signos sueltos', () => {
    expect(countWords('**Hola**, ¿cómo estás? — bien')).toBe(4);
  });

  it('cuenta números como palabras', () => {
    expect(countWords('acertar 7 de cada 10')).toBe(5);
  });

  it('suma varios textos', () => {
    expect(countWordsIn(['uno dos', 'tres'])).toBe(3);
  });
});
