// Niveles y laboratorios: contenido real, esquemas y reglas entre archivos (arquitectura §4.2–§4.3).
import { describe, expect, it } from 'vitest';
import nivelesJson from '@content/niveles.json';
import lab01Json from '@content/laboratorios/lab-01-editar-foto-con-ia.json';
import { bundledContent, loadContent } from './loadContent.ts';
import { Lab } from './schemas.ts';
import { formatIssue, validateContent, validateFile, validateLabs } from './validate.ts';

const LAB_IDS = ['lab-01-editar-foto-con-ia', 'lab-02-animar-imagen-con-ia', 'lab-03-escribir-un-buen-prompt'];

function copy<T>(value: T): T {
  return structuredClone(value);
}

/** Laboratorio de prueba válido, a partir del real. */
function testLab(id: string, overrides: Partial<Lab> = {}): Lab {
  return { ...(copy(lab01Json) as Lab), id, ...overrides };
}

function labMessages(raw: Record<string, unknown>) {
  const levels = validateFile('niveles', nivelesJson).data;
  return validateLabs(raw, levels).issues.map(formatIssue);
}

describe('contenido real de niveles y laboratorios', () => {
  const content = loadContent();

  it('pasa los esquemas y las reglas entre archivos, sin avisos', () => {
    expect(content.issues.map(formatIssue)).toEqual([]);
    expect(content.warnings).toEqual([]);
  });

  it('HU-04-CA1: el Nivel 1 tiene los 3 laboratorios fijados, en su orden', () => {
    expect(content.laboratorios?.map((lab) => lab.id)).toEqual(LAB_IDS);
    expect(content.laboratorios?.map((lab) => [lab.nivel, lab.orden])).toEqual([
      [1, 1],
      [1, 2],
      [1, 3],
    ]);
    expect(content.laboratorios?.map((lab) => lab.video.youtubeId)).toEqual([
      'HrKwGN-9W20',
      'lg-rAtJiFx0',
      'eZm8qXS1XZc',
    ]);
  });

  it('hay 2 niveles: el 1 y el 2', () => {
    expect(content.niveles?.niveles.map((level) => level.numero)).toEqual([1, 2]);
  });

  it('cada laboratorio declara su resumen de origen (D-04)', () => {
    for (const lab of content.laboratorios ?? []) {
      expect(lab.fuente).toBe(`content/transcripciones/${lab.id}.md`);
    }
  });
});

describe('niveles.json inválido', () => {
  it('rechaza números salteados o repetidos', () => {
    const raw = copy(nivelesJson);
    raw.niveles[1]!.numero = 3;
    expect(validateFile('niveles', raw).issues.map(formatIssue)).toEqual([
      'niveles.json › niveles[1].numero: se esperaba el nivel 2: los niveles van en orden, desde 1, sin repetir ni saltear números',
    ]);
  });

  it('exige el texto de cómo desbloquear el nivel (HU-04-CA3)', () => {
    const raw = copy(nivelesJson) as { niveles: Record<string, unknown>[] };
    delete raw.niveles[1]!.textoBloqueado;
    expect(validateFile('niveles', raw).issues.map(formatIssue)).toContain(
      'niveles.json › niveles[1].textoBloqueado: falta este texto',
    );
  });
});

describe('laboratorios inválidos', () => {
  const file = 'laboratorios/lab-09-prueba.json';

  it('la respuesta correcta debe ser una de las opciones', () => {
    const lab = testLab('lab-09-prueba');
    lab.examen.preguntas[2]!.correcta = 'z';
    expect(labMessages({ 'lab-09-prueba.json': lab })).toEqual([
      `${file} › examen.preguntas[2].correcta: "z" no es ninguna de las opciones (se puede usar: "a", "b", "c", "d")`,
    ]);
  });

  it('el examen tiene entre 5 y 8 preguntas, y cada pregunta 3 o 4 opciones (D-05)', () => {
    const lab = testLab('lab-09-prueba');
    lab.examen.preguntas = lab.examen.preguntas.slice(0, 4);
    lab.examen.preguntas[0]!.opciones = lab.examen.preguntas[0]!.opciones.slice(0, 2);
    const result = labMessages({ 'lab-09-prueba.json': lab });
    expect(result).toContain(`${file} › examen.preguntas: el examen necesita entre 5 y 8 preguntas`);
    expect(result).toContain(`${file} › examen.preguntas[0].opciones: cada pregunta necesita entre 3 y 4 opciones`);
  });

  it('rechaza ids de pregunta y de opción repetidos', () => {
    const lab = testLab('lab-09-prueba');
    lab.examen.preguntas[1]!.id = lab.examen.preguntas[0]!.id;
    lab.examen.preguntas[0]!.opciones[1]!.id = 'a';
    const result = labMessages({ 'lab-09-prueba.json': lab });
    expect(result.some((m) => m.startsWith(`${file} › examen.preguntas[1].id: el identificador`))).toBe(true);
    expect(result.some((m) => m.startsWith(`${file} › examen.preguntas[0].opciones[1].id`))).toBe(true);
  });

  it('el id debe coincidir con el nombre del archivo', () => {
    expect(labMessages({ 'lab-09-otro-nombre.json': testLab('lab-09-prueba', { orden: 9 }) })).toEqual([
      'laboratorios/lab-09-otro-nombre.json › id: el identificador "lab-09-prueba" no coincide con el nombre del archivo: el archivo debe llamarse "lab-09-prueba.json"',
    ]);
  });

  it('el nivel debe existir en niveles.json', () => {
    expect(labMessages({ 'lab-09-prueba.json': testLab('lab-09-prueba', { nivel: 7 }) })).toEqual([
      `${file} › nivel: el nivel 7 no existe en niveles.json (niveles disponibles: 1, 2)`,
    ]);
  });

  it('el orden no se repite dentro del nivel', () => {
    const result = labMessages({
      'lab-08-prueba.json': testLab('lab-08-prueba', { orden: 1 }),
      'lab-09-prueba.json': testLab('lab-09-prueba', { orden: 1 }),
    });
    expect(result).toEqual([
      `${file} › orden: el orden 1 del nivel 1 ya lo usa laboratorios/lab-08-prueba.json: cada laboratorio del nivel necesita un orden distinto`,
    ]);
  });

  it('el código de YouTube y la duración tienen formato válido', () => {
    const lab = testLab('lab-09-prueba');
    lab.video.youtubeId = 'corto';
    lab.video.duracionSegundos = 0;
    const result = labMessages({ 'lab-09-prueba.json': lab });
    expect(result.some((m) => m.startsWith(`${file} › video.youtubeId: el código de YouTube tiene 11 caracteres`))).toBe(
      true,
    );
    expect(result.some((m) => m.startsWith(`${file} › video.duracionSegundos`))).toBe(true);
  });

  it('un laboratorio inválido deja la lista en null sin afectar al resto del contenido', () => {
    const content = validateContent({
      ...bundledContent,
      laboratorios: { ...bundledContent.laboratorios, 'lab-09-prueba.json': { id: 'lab-09-prueba' } },
    });
    expect(content.laboratorios).toBeNull();
    expect(content.interfaz).not.toBeNull();
    expect(content.niveles).not.toBeNull();
  });
});

describe('agregar un laboratorio = agregar un archivo (HU-04-CA4)', () => {
  it('se suma a su nivel en la posición de su orden y avisa que el nivel ya no tiene 3 (D-02)', () => {
    const extra = testLab('lab-04-prueba', { orden: 4, titulo: 'Laboratorio de prueba' });
    // Se agrega primero para comprobar que el orden sale del campo `orden`, no del archivo.
    const content = validateContent({
      ...bundledContent,
      laboratorios: { 'lab-04-prueba.json': extra, ...bundledContent.laboratorios },
    });
    expect(content.issues).toEqual([]);
    expect(content.laboratorios?.map((lab) => lab.id)).toEqual([...LAB_IDS, 'lab-04-prueba']);
    expect(content.warnings.map(formatIssue)).toEqual([
      'laboratorios: el Nivel 1 tiene 4 laboratorio(s); lo previsto son 3 (D-02). Revisalo con el equipo.',
    ]);
  });

  it('sin archivos de laboratorio la lista queda vacía (no es un error)', () => {
    const content = validateContent({ ...bundledContent, laboratorios: {} });
    expect(content.issues).toEqual([]);
    expect(content.laboratorios).toEqual([]);
  });
});
