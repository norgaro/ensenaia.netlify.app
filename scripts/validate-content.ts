// Validador de contenido por consola (HU-12-CA3): `npm run validate:content`.
// Usa los mismos esquemas que la app y explica en español qué corregir.
// Se ejecuta con el soporte nativo de TypeScript de Node (sin compilar).
// Uso: node scripts/validate-content.ts [carpeta]  (por defecto, content/ del proyecto)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import {
  CONTENT_FILES,
  formatIssue,
  LABS_FOLDER,
  labFilePath,
  validateFile,
  validateLabs,
  type ContentIssue,
  type ContentKey,
} from '../src/content/validate.ts';
import type { Levels } from '../src/content/schemas.ts';

const folderArgument = process.argv[2];
const contentDir =
  folderArgument === undefined ? fileURLToPath(new URL('../content/', import.meta.url)) : resolve(folderArgument);

type ReadResult = { ok: true; raw: unknown } | { ok: false; issue: ContentIssue };

/** Lee y convierte un JSON; si falla, devuelve el problema explicado. */
function readJson(file: string): ReadResult {
  let text: string;
  try {
    text = readFileSync(join(contentDir, file), 'utf8');
  } catch {
    return { ok: false, issue: { file, path: '', message: `no se encontró el archivo en la carpeta ${contentDir}` } };
  }
  try {
    return { ok: true, raw: JSON.parse(text) };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      issue: { file, path: '', message: `no es un JSON válido (revisá comas, comillas y llaves). Detalle: ${detail}` },
    };
  }
}

const issues: ContentIssue[] = [];
const keys = Object.keys(CONTENT_FILES) as ContentKey[];
let levels: Levels | null = null;

for (const key of keys) {
  const read = readJson(CONTENT_FILES[key]);
  if (!read.ok) {
    issues.push(read.issue);
    continue;
  }
  const result = validateFile(key, read.raw);
  issues.push(...result.issues);
  if (key === 'niveles' && result.data !== null) levels = result.data as Levels;
}

// Laboratorios: todos los .json de content/laboratorios/ (la carpeta puede no existir: sin laboratorios).
const labsDir = join(contentDir, LABS_FOLDER);
const labFiles = existsSync(labsDir) ? readdirSync(labsDir).filter((name) => name.endsWith('.json')) : [];
const rawLabs: Record<string, unknown> = {};
for (const name of labFiles) {
  const read = readJson(labFilePath(name));
  if (read.ok) rawLabs[name] = read.raw;
  else issues.push(read.issue);
}
const labs = validateLabs(rawLabs, levels);
issues.push(...labs.issues);

const totalFiles = keys.length + labFiles.length;
for (const warning of labs.warnings) console.warn(`Aviso: ${formatIssue(warning)}`);

if (issues.length === 0) {
  console.log(`Contenido válido: ${totalFiles} archivos revisados (${labFiles.length} laboratorios).`);
} else {
  console.error(`El contenido tiene ${issues.length} problema(s) para corregir:\n`);
  for (const issue of issues) console.error(`  - ${formatIssue(issue)}`);
  console.error('\nLa app no se compila hasta que el contenido sea válido.');
  process.exitCode = 1;
}
