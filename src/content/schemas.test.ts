// El validador debe RECHAZAR contenido inválido e indicar qué corregir (docs/arquitectura.md §8).
import { describe, expect, it } from 'vitest';
import interfazJson from '@content/interfaz.json';
import bienvenidaJson from '@content/bienvenida.json';
import introduccionJson from '@content/introduccion.json';
import { Block, ShortText, Template } from './schemas.ts';
import { formatIssue, validateFile, type ContentKey } from './validate.ts';

/** Copia editable de un JSON real. */
function copy<T>(value: T): T {
  return structuredClone(value);
}

/** Valida y devuelve los mensajes ya formateados. */
function messages(key: ContentKey, raw: unknown): string[] {
  return validateFile(key, raw).issues.map(formatIssue);
}

describe('textos y plantillas', () => {
  it('un texto corto no puede estar vacío ni tener variables', () => {
    expect(ShortText.safeParse('   ').success).toBe(false);
    expect(ShortText.safeParse('Hola {nombre}').success).toBe(false);
    expect(ShortText.safeParse('Hola').success).toBe(true);
  });

  it('una plantilla exige exactamente sus variables', () => {
    const counter = Template(['actual', 'total']);
    expect(counter.safeParse('Sección {actual} de {total}').success).toBe(true);
    const missing = counter.safeParse('Sección {actual}');
    expect(missing.success).toBe(false);
    expect(missing.error?.issues[0]?.message).toBe('falta la variable {total}');
    const unknown = counter.safeParse('Sección {actual} de {total} {extra}');
    expect(unknown.error?.issues[0]?.message).toMatch(/la variable \{extra\} no existe/);
  });

  it('un bloque con tipo desconocido se rechaza', () => {
    expect(Block.safeParse({ tipo: 'tabla', texto: 'x' }).success).toBe(false);
    expect(Block.safeParse({ tipo: 'lista', items: [] }).success).toBe(false);
    expect(Block.safeParse({ tipo: 'pasos', items: ['uno'] }).success).toBe(true);
  });
});

describe('introduccion.json inválido', () => {
  it('indica archivo, ubicación y qué corregir', () => {
    const raw = copy(introduccionJson) as Record<string, unknown> & typeof introduccionJson;
    raw.contador = 'Sección {actual}';
    raw.secciones[1]!.titulo = '';
    raw.secciones[2]!.cuerpo[0] = { tipo: 'parrafo', texto: 'hola **mal' };
    raw.extra = 'sobra';
    const result = messages('introduccion', raw);
    expect(result).toContain('introduccion.json › contador: falta la variable {total}');
    expect(result).toContain('introduccion.json › secciones[1].titulo: no puede estar vacío');
    expect(result.some((m) => m.startsWith('introduccion.json › secciones[2].cuerpo[0].texto: la negrita'))).toBe(true);
    expect(result.some((m) => m.includes('extra'))).toBe(true);
  });

  it('rechaza identificadores de sección repetidos', () => {
    const raw = copy(introduccionJson);
    raw.secciones[1]!.id = raw.secciones[0]!.id;
    expect(messages('introduccion', raw)).toEqual([
      `introduccion.json › secciones[1].id: el identificador "${raw.secciones[0]!.id}" está repetido: cada sección necesita uno distinto`,
    ]);
  });

  it('rechaza una sección de más de 450 palabras (HU-02-CA4)', () => {
    const raw = copy(introduccionJson);
    raw.secciones[0]!.cuerpo.push({ tipo: 'parrafo', texto: Array(460).fill('palabra').join(' ') });
    const result = messages('introduccion', raw);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatch(/^introduccion\.json › secciones\[0\]: la sección tiene \d+ palabras y el máximo es 450/);
  });

  it('rechaza más de 8 secciones', () => {
    const raw = copy(introduccionJson);
    const extra = raw.secciones.map((section, index) => ({ ...section, id: `extra-${index}` }));
    raw.secciones.push(...extra);
    expect(messages('introduccion', raw).some((m) => m.includes('como máximo 8 secciones'))).toBe(true);
  });
});

describe('bienvenida.json inválido', () => {
  it('rechaza una bienvenida de más de 1000 palabras (HU-01-CA2)', () => {
    const raw = copy(bienvenidaJson);
    raw.descripcion.push({
      subtitulo: 'Larga',
      cuerpo: [{ tipo: 'parrafo', texto: Array(1001).fill('palabra').join(' ') }],
    });
    const result = messages('bienvenida', raw);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatch(/la bienvenida tiene \d+ palabras y el máximo es 1000/);
  });

  it('avisa si falta un texto obligatorio', () => {
    const raw = copy(bienvenidaJson) as Partial<typeof bienvenidaJson>;
    delete raw.titulo;
    expect(messages('bienvenida', raw)).toContain('bienvenida.json › titulo: falta este texto');
  });
});

describe('interfaz.json inválido', () => {
  it('rechaza claves de más y variables faltantes', () => {
    const raw = copy(interfazJson);
    (raw.noEncontrada.seccion as Record<string, string>).otra = 'x';
    raw.noEncontrada.seccion.texto = 'La introducción tiene secciones.';
    raw.comun.tituloPagina.introduccion = 'Introducción — EnseñaIA';
    const result = messages('interfaz', raw);
    expect(result).toContain('interfaz.json › noEncontrada.seccion.texto: falta la variable {total}');
    expect(result).toContain('interfaz.json › comun.tituloPagina.introduccion: falta la variable {tituloSeccion}');
    expect(result.some((m) => m.startsWith('interfaz.json › noEncontrada.seccion:') && m.includes('otra'))).toBe(true);
  });

  it('valida los textos nuevos del Sprint 2 (laboratorios, laboratorio y video)', () => {
    const raw = copy(interfazJson);
    raw.laboratorios.avance = '{aprobados} aprobados';
    raw.laboratorio.rotulo = 'Laboratorio';
    raw.comun.tituloPagina.laboratorio = '{titulo} — EnseñaIA';
    delete (raw.video as Partial<typeof raw.video>).cargando;
    const result = messages('interfaz', raw);
    expect(result).toContain('interfaz.json › laboratorios.avance: falta la variable {total}');
    expect(result).toContain('interfaz.json › laboratorio.rotulo: falta la variable {numero}');
    expect(result.some((m) => m.startsWith('interfaz.json › comun.tituloPagina.laboratorio: la variable {titulo}'))).toBe(
      true,
    );
    expect(result).toContain('interfaz.json › video.cargando: falta este texto');
  });

  it('un archivo que no es objeto se rechaza sin romper', () => {
    expect(validateFile('interfaz', 'texto').data).toBeNull();
    expect(validateFile('interfaz', undefined).issues.length).toBeGreaterThan(0);
  });
});
