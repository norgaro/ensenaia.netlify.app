// Validación del contenido, común a la app (loadContent) y al validador por consola.
// No depende de Vite ni del navegador: recibe los datos ya leídos.
import type { z } from 'zod';
import { Certificate, Interface, Intro, Lab, Levels, Welcome } from './schemas.ts';

/** Archivos fijos de content/ que carga la app. */
export const CONTENT_FILES = {
  interfaz: 'interfaz.json',
  bienvenida: 'bienvenida.json',
  introduccion: 'introduccion.json',
  niveles: 'niveles.json',
  certificado: 'certificado.json',
} as const;

/** Carpeta de content/ con un archivo por laboratorio (HU-04-CA4). */
export const LABS_FOLDER = 'laboratorios';

/** Cantidad de laboratorios prevista por nivel (D-02). Otra cantidad da un aviso, no un error. */
export const EXPECTED_LABS_PER_LEVEL = 3;

export type ContentKey = keyof typeof CONTENT_FILES;

/** Tipo de dato validado de cada archivo fijo. */
export interface ContentTypes {
  interfaz: Interface;
  bienvenida: Welcome;
  introduccion: Intro;
  niveles: Levels;
  certificado: Certificate;
}

const SCHEMAS: { [K in ContentKey]: z.ZodType<ContentTypes[K]> } = {
  interfaz: Interface,
  bienvenida: Welcome,
  introduccion: Intro,
  niveles: Levels,
  certificado: Certificate,
};

/** Contenido tal como viene en los archivos, todavía sin validar. */
export type RawContent = Record<ContentKey, unknown> & {
  /** Archivos de content/laboratorios/: nombre del archivo (p. ej. "lab-01-x.json") → contenido. */
  laboratorios: Readonly<Record<string, unknown>>;
};

export interface ContentIssue {
  /** Archivo dentro de content/, p. ej. "introduccion.json" o "laboratorios/lab-01-x.json". */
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
  niveles: Levels | null;
  certificado: Certificate | null;
  /** Laboratorios ordenados por nivel y orden; null si alguno tiene errores. */
  laboratorios: Lab[] | null;
  issues: ContentIssue[];
  /** Avisos que no impiden usar la app (p. ej. un nivel con otra cantidad de laboratorios que 3). */
  warnings: ContentIssue[];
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

/** Valida un archivo fijo de contenido con su esquema. */
export function validateFile<K extends ContentKey>(key: K, raw: unknown): FileResult<K> {
  const file = CONTENT_FILES[key];
  const result = SCHEMAS[key].safeParse(raw);
  if (result.success) return { data: result.data, issues: [] };
  return { data: null, issues: toIssues(file, result.error) };
}

/** Ruta del archivo de un laboratorio dentro de content/. */
export function labFilePath(fileName: string): string {
  return `${LABS_FOLDER}/${fileName}`;
}

export interface LabsResult {
  data: Lab[] | null;
  issues: ContentIssue[];
  warnings: ContentIssue[];
}

/** Ordena por nivel y, dentro del nivel, por `orden`. */
export function sortLabs(labs: readonly Lab[]): Lab[] {
  return [...labs].sort((a, b) => a.nivel - b.nivel || a.orden - b.orden);
}

/**
 * Valida los laboratorios y las reglas entre archivos (docs/arquitectura.md §4.2):
 * id = nombre del archivo, ids únicos, el nivel existe en niveles.json y `orden` único dentro del nivel.
 * `levels` en null = niveles.json inválido: se omite el control de niveles (ya hay error allí).
 */
export function validateLabs(rawLabs: Readonly<Record<string, unknown>>, levels: Levels | null): LabsResult {
  const issues: ContentIssue[] = [];
  const labs: Lab[] = [];
  const fileOf = new Map<Lab, string>();

  for (const fileName of Object.keys(rawLabs).sort()) {
    const file = labFilePath(fileName);
    const result = Lab.safeParse(rawLabs[fileName]);
    if (!result.success) {
      issues.push(...toIssues(file, result.error));
      continue;
    }
    const lab = result.data;
    const expectedName = `${lab.id}.json`;
    if (fileName !== expectedName) {
      issues.push({
        file,
        path: 'id',
        message: `el identificador "${lab.id}" no coincide con el nombre del archivo: el archivo debe llamarse "${expectedName}"`,
      });
    }
    labs.push(lab);
    fileOf.set(lab, file);
  }

  const seenIds = new Set<string>();
  const seenOrder = new Map<string, string>();
  const levelNumbers = new Set(levels?.niveles.map((level) => level.numero) ?? []);
  for (const lab of labs) {
    const file = fileOf.get(lab) ?? labFilePath(`${lab.id}.json`);
    if (seenIds.has(lab.id)) {
      issues.push({ file, path: 'id', message: `el identificador "${lab.id}" ya lo usa otro laboratorio` });
    }
    seenIds.add(lab.id);
    if (levels !== null && !levelNumbers.has(lab.nivel)) {
      issues.push({
        file,
        path: 'nivel',
        message: `el nivel ${lab.nivel} no existe en niveles.json (niveles disponibles: ${[...levelNumbers].join(', ')})`,
      });
    }
    const orderKey = `${lab.nivel}:${lab.orden}`;
    const other = seenOrder.get(orderKey);
    if (other !== undefined) {
      issues.push({
        file,
        path: 'orden',
        message: `el orden ${lab.orden} del nivel ${lab.nivel} ya lo usa ${other}: cada laboratorio del nivel necesita un orden distinto`,
      });
    } else {
      seenOrder.set(orderKey, file);
    }
  }

  const warnings: ContentIssue[] = [];
  const countByLevel = new Map<number, number>();
  for (const lab of labs) countByLevel.set(lab.nivel, (countByLevel.get(lab.nivel) ?? 0) + 1);
  for (const [level, count] of [...countByLevel].sort((a, b) => a[0] - b[0])) {
    if (count !== EXPECTED_LABS_PER_LEVEL) {
      warnings.push({
        file: LABS_FOLDER,
        path: '',
        message: `el Nivel ${level} tiene ${count} laboratorio(s); lo previsto son ${EXPECTED_LABS_PER_LEVEL} (D-02). Revisalo con el equipo.`,
      });
    }
  }

  return { data: issues.length === 0 ? sortLabs(labs) : null, issues, warnings };
}

/** Valida todo el contenido. Un archivo inválido queda en null, sin afectar a los demás. */
export function validateContent(raw: RawContent): ValidatedContent {
  const interfaz = validateFile('interfaz', raw.interfaz);
  const bienvenida = validateFile('bienvenida', raw.bienvenida);
  const introduccion = validateFile('introduccion', raw.introduccion);
  const niveles = validateFile('niveles', raw.niveles);
  const certificado = validateFile('certificado', raw.certificado);
  const laboratorios = validateLabs(raw.laboratorios, niveles.data);
  return {
    interfaz: interfaz.data,
    bienvenida: bienvenida.data,
    introduccion: introduccion.data,
    niveles: niveles.data,
    certificado: certificado.data,
    laboratorios: laboratorios.data,
    issues: [
      ...interfaz.issues,
      ...bienvenida.issues,
      ...introduccion.issues,
      ...niveles.issues,
      ...certificado.issues,
      ...laboratorios.issues,
    ],
    warnings: laboratorios.warnings,
  };
}
