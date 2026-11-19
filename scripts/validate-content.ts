// Validador de contenido por consola (HU-12-CA3): `npm run validate:content`.
// Usa los mismos esquemas que la app y explica en español qué corregir.
// Se ejecuta con el soporte nativo de TypeScript de Node (sin compilar).
// Uso: node scripts/validate-content.ts [carpeta]  (por defecto, content/ del proyecto)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import {
  CONTENT_FILES,
  formatIssue,
  validateFile,
  type ContentIssue,
  type ContentKey,
} from '../src/content/validate.ts';

const folderArgument = process.argv[2];
const contentDir =
  folderArgument === undefined ? fileURLToPath(new URL('../content/', import.meta.url)) : resolve(folderArgument);

/** Lee y valida un archivo; devuelve los problemas encontrados. */
function checkFile(key: ContentKey): ContentIssue[] {
  const file = CONTENT_FILES[key];
  let text: string;
  try {
    text = readFileSync(join(contentDir, file), 'utf8');
  } catch {
    return [{ file, path: '', message: `no se encontró el archivo en la carpeta ${contentDir}` }];
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return [
      {
        file,
        path: '',
        message: `no es un JSON válido (revisá comas, comillas y llaves). Detalle: ${detail}`,
      },
    ];
  }
  return validateFile(key, raw).issues;
}

const keys = Object.keys(CONTENT_FILES) as ContentKey[];
const issues = keys.flatMap(checkFile);

if (issues.length === 0) {
  console.log(`Contenido válido: ${keys.length} archivos revisados.`);
} else {
  console.error(`El contenido tiene ${issues.length} problema(s) para corregir:\n`);
  for (const issue of issues) console.error(`  - ${formatIssue(issue)}`);
  console.error('\nLa app no se compila hasta que el contenido sea válido.');
  process.exitCode = 1;
}
