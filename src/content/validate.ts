// Validación del contenido, común a la app (loadContent) y al validador por consola.
// No depende de Vite ni del navegador: recibe los datos ya leídos.
import type { z } from 'zod';
import { Interface, Intro, Welcome } from './schemas.ts';

/** Archivos de content/ que carga la app en este sprint. */
export const CONTENT_FILES = {
  interfaz: 'interfaz.json',
  bienvenida: 'bienvenida.json',
  introduccion: 'introduccion.json',
} as const;

export type ContentKey = keyof typeof CONTENT_FILES;

/** Tipo de dato validado de cada archivo. */
export interface ContentTypes {
  interfaz: Interface;
  bienvenida: Welcome;
  introduccion: Intro;
}

const SCHEMAS: { [K in ContentKey]: z.ZodType<ContentTypes[K]> } = {
  interfaz: Interface,
  bienvenida: Welcome,
  introduccion: Intro,
};

export type RawContent = Record<ContentKey, unknown>;

export interface ContentIssue {
  /** Archivo dentro de content/, p. ej. "introduccion.json". */
  file: string;
  /** Ubicación dentro del archivo, p. ej. "secciones[2].titulo" (vacío = el archivo entero). */
  path: string;
  /** Qué corregir, en español. */
  message: string;
}

export interface ValidatedContent {
  interfaz: Interface | null;
  bienvenida: Welcome | null;
  introduccion: Intro | null;
  issues: ContentIssue[];
}

/** Convierte la ruta de Zod en texto legible: ["secciones", 2, "titulo"] → "secciones[2].titulo". */
export function formatPath(path: readonly PropertyKey[]): string {
  return path.reduce<string>((text, key) => {
    if (typeof key === 'number') return `${text}[${key}]`;
    const name = String(key);
    return text.length === 0 ? name : `${text}.${name}`;
  }, '');
}

/** Línea de error lista para mostrar: "archivo › ubicación: mensaje". */
export function formatIssue(issue: ContentIssue): string {
  const where = issue.path.length > 0 ? `${issue.file} › ${issue.path}` : issue.file;
  return `${where}: ${issue.message}`;
}

function toIssues(file: string, error: z.ZodError): ContentIssue[] {
  return error.issues.map((issue) => ({
    file,
    path: formatPath(issue.path),
    message: issue.message,
  }));
}

export interface FileResult<K extends ContentKey> {
  data: ContentTypes[K] | null;
  issues: ContentIssue[];
}

/** Valida un archivo de contenido con su esquema. */
export function validateFile<K extends ContentKey>(key: K, raw: unknown): FileResult<K> {
  const file = CONTENT_FILES[key];
  const result = SCHEMAS[key].safeParse(raw);
  if (result.success) return { data: result.data, issues: [] };
  return { data: null, issues: toIssues(file, result.error) };
}

/** Valida todo el contenido. Un archivo inválido queda en null, sin afectar a los demás. */
export function validateContent(raw: RawContent): ValidatedContent {
  const interfaz = validateFile('interfaz', raw.interfaz);
  const bienvenida = validateFile('bienvenida', raw.bienvenida);
  const introduccion = validateFile('introduccion', raw.introduccion);
  return {
    interfaz: interfaz.data,
    bienvenida: bienvenida.data,
    introduccion: introduccion.data,
    issues: [...interfaz.issues, ...bienvenida.issues, ...introduccion.issues],
  };
}
