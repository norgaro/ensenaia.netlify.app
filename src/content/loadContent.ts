// Junta los JSON de content/ (empaquetados por Vite) y los valida (docs/arquitectura.md §4.3).
import interfaz from '@content/interfaz.json';
import bienvenida from '@content/bienvenida.json';
import introduccion from '@content/introduccion.json';
import { validateContent, type RawContent, type ValidatedContent } from './validate.ts';

/** Contenido tal como viene en los archivos, todavía sin validar. */
export const bundledContent: RawContent = { interfaz, bienvenida, introduccion };

/** Valida el contenido empaquetado (o el que se pase, en tests). */
export function loadContent(raw: RawContent = bundledContent): ValidatedContent {
  return validateContent(raw);
}
