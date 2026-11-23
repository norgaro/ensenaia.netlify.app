// Medición de textos con las métricas de Noto Sans, sin jsPDF (la usan la vista previa y el PDF).
import { MISSING_WIDTH, WIDTHS } from './fontMetrics.ts';

export type FontWeight = 'normal' | 'bold';

/** 1 punto tipográfico en milímetros. */
export const MM_PER_PT = 25.4 / 72;

function charWidth(codePoint: number, weight: FontWeight): number {
  for (const [start, widths] of WIDTHS[weight]) {
    const width = widths[codePoint - start];
    if (codePoint >= start && width !== undefined) return width;
  }
  return MISSING_WIDTH[weight];
}

/** Ancho del texto en mm con ese tamaño (pt) y peso. */
export function textWidthMm(text: string, sizePt: number, weight: FontWeight): number {
  let units = 0;
  for (const char of text) units += charWidth(char.codePointAt(0) ?? 0, weight);
  return (units / 1000) * sizePt * MM_PER_PT;
}

/**
 * Parte un texto en renglones de hasta `maxWidthMm`, por palabras.
 * Una palabra sola más larga que el ancho queda en su propio renglón (no se corta).
 */
export function wrapText(text: string, sizePt: number, weight: FontWeight, maxWidthMm: number): string[] {
  const words = text.split(/\s+/).filter((word) => word.length > 0);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current.length === 0 ? word : `${current} ${word}`;
    if (current.length > 0 && textWidthMm(candidate, sizePt, weight) > maxWidthMm) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current.length > 0) lines.push(current);
  return lines;
}
