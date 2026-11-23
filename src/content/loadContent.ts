// Junta los JSON de content/ (empaquetados por Vite) y los valida (docs/arquitectura.md §4.3).
import interfaz from '@content/interfaz.json';
import bienvenida from '@content/bienvenida.json';
import introduccion from '@content/introduccion.json';
import niveles from '@content/niveles.json';
import certificado from '@content/certificado.json';
import { validateContent, type RawContent, type ValidatedContent } from './validate.ts';

// Un archivo por laboratorio: agregar un laboratorio = agregar un archivo (HU-04-CA4).
const labModules = import.meta.glob<unknown>('/content/laboratorios/*.json', { eager: true, import: 'default' });

/** "/content/laboratorios/lab-01-x.json" → "lab-01-x.json". */
function fileNameOf(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

const laboratorios: Record<string, unknown> = Object.fromEntries(
  Object.entries(labModules).map(([path, data]) => [fileNameOf(path), data]),
);

/** Contenido tal como viene en los archivos, todavía sin validar. */
export const bundledContent: RawContent = { interfaz, bienvenida, introduccion, niveles, certificado, laboratorios };

/** Valida el contenido empaquetado (o el que se pase, en tests). */
export function loadContent(raw: RawContent = bundledContent): ValidatedContent {
  return validateContent(raw);
}
