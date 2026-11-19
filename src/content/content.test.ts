// Tests sobre el contenido real de content/ (HU-01-CA2, HU-02-CA1, CA4, CA5, CA9).
import { describe, expect, it } from 'vitest';
import { formatIssue } from './validate.ts';
import { loadContent } from './loadContent.ts';
import {
  blockTexts,
  countSectionWords,
  countWelcomeWords,
  MAX_SECTION_WORDS,
  MAX_WELCOME_WORDS,
} from './schemas.ts';

const content = loadContent();

describe('contenido real de content/', () => {
  it('pasa todos los esquemas sin errores', () => {
    expect(content.issues.map(formatIssue)).toEqual([]);
    expect(content.interfaz).not.toBeNull();
    expect(content.bienvenida).not.toBeNull();
    expect(content.introduccion).not.toBeNull();
  });

  it('HU-01-CA2: la bienvenida tiene 1000 palabras como máximo', () => {
    const welcome = content.bienvenida;
    if (welcome === null) throw new Error('bienvenida.json inválido');
    const words = countWelcomeWords(welcome);
    expect(words).toBeGreaterThan(0);
    expect(words).toBeLessThanOrEqual(MAX_WELCOME_WORDS);
    expect(MAX_WELCOME_WORDS).toBe(1000);
  });

  it('HU-02-CA1: la introducción tiene 5 secciones con identificadores distintos', () => {
    const sections = content.introduccion?.secciones ?? [];
    expect(sections).toHaveLength(5);
    expect(new Set(sections.map((section) => section.id)).size).toBe(5);
  });

  it('HU-02-CA4: cada sección tiene 450 palabras como máximo (menos de 3 minutos)', () => {
    const sections = content.introduccion?.secciones ?? [];
    for (const section of sections) {
      expect(countSectionWords(section), section.id).toBeLessThanOrEqual(MAX_SECTION_WORDS);
    }
  });

  it('HU-02-CA9 / D-12: la sección 5 aconseja pedir permiso al usar fotos de otras personas', () => {
    const last = content.introduccion?.secciones[4];
    if (last === undefined) throw new Error('falta la sección 5');
    const text = blockTexts(last.cuerpo).join(' ');
    expect(text).toMatch(/pedile permiso/i);
    expect(text).toMatch(/engañar/i);
  });
});
