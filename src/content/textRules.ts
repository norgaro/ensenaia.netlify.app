// Reglas puras sobre los textos del contenido (sin React ni Zod).
// Se usan desde los esquemas (validación) y desde los componentes (dibujo de negrita).
// Este archivo lo importa también scripts/validate-content.ts con Node: solo sintaxis TS "borrable".

/** Marca de negrita admitida dentro de los textos: **así**. */
const BOLD_MARK = '**';

/** Variables entre llaves, p. ej. {actual}. */
const PLACEHOLDER_PATTERN = /\{([^{}]*)\}/g;

export interface TextSegment {
  text: string;
  bold: boolean;
}

/**
 * Divide un texto con **negrita** en segmentos.
 * Devuelve null si la negrita está mal cerrada, vacía o hay asteriscos sueltos.
 */
export function parseBold(text: string): TextSegment[] | null {
  const parts = text.split(BOLD_MARK);
  // Cantidad par de marcas ⇒ cantidad impar de partes.
  if (parts.length % 2 === 0) return null;
  const segments: TextSegment[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i] ?? '';
    if (part.includes('*')) return null;
    const bold = i % 2 === 1;
    if (bold && part.trim().length === 0) return null;
    if (part.length > 0) segments.push({ text: part, bold });
  }
  return segments;
}

/** true si la negrita del texto está bien escrita. */
export function hasValidBold(text: string): boolean {
  return parseBold(text) !== null;
}

/** Nombres de las variables {…} que aparecen en el texto (en orden, con repetidos). */
export function findPlaceholders(text: string): string[] {
  return Array.from(text.matchAll(PLACEHOLDER_PATTERN), (match) => match[1] ?? '');
}

/** true si el texto tiene alguna llave suelta o variable. */
export function hasBraces(text: string): boolean {
  return text.includes('{') || text.includes('}');
}

/** Llaves que no forman una variable válida (p. ej. "{actual" sin cerrar). */
export function hasUnbalancedBraces(text: string): boolean {
  const withoutPlaceholders = text.replace(PLACEHOLDER_PATTERN, '');
  return hasBraces(withoutPlaceholders);
}

/** Cuenta palabras visibles: sin contar las marcas ** ni los signos sueltos. */
export function countWords(text: string): number {
  return text
    .split(BOLD_MARK)
    .join('')
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

/** Suma las palabras de varios textos. */
export function countWordsIn(texts: readonly string[]): number {
  return texts.reduce((total, text) => total + countWords(text), 0);
}
