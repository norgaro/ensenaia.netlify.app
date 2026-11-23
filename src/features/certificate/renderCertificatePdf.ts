// Dibuja el armado del certificado (buildCertificateLayout) en un PDF con jsPDF (arquitectura §7, ADR-09).
// Solo tipos de jsPDF: la librería se carga en diferido (pdfTools.ts) y se recibe por parámetro.
import type { jsPDF } from 'jspdf';
import { COLORS, type CertificateLayout, type LayoutShape } from './buildCertificateLayout.ts';
import { STAR_POINTS } from './logoShape.ts';

/** Familia con la que se registra Noto Sans (OFL, fonts/OFL.txt) en el PDF. */
export const FONT_FAMILY = 'NotoSans';

/** Archivos TTF de la fuente, en base64 (como los pide addFileToVFS). */
export interface CertificateFonts {
  regular: string;
  bold: string;
}

/** Métodos de jsPDF que usa el dibujo (permite un doble que registre las llamadas en tests). */
export type PdfDocument = Pick<
  jsPDF,
  | 'setDrawColor'
  | 'setFillColor'
  | 'setTextColor'
  | 'setLineWidth'
  | 'setLineDashPattern'
  | 'rect'
  | 'roundedRect'
  | 'line'
  | 'lines'
  | 'setFont'
  | 'setFontSize'
  | 'text'
>;

function drawShape(doc: PdfDocument, shape: LayoutShape): void {
  if (shape.kind === 'rect') {
    doc.setDrawColor(COLORS[shape.color]);
    doc.setLineWidth(shape.lineWidth);
    doc.rect(shape.x, shape.y, shape.width, shape.height, 'S');
    return;
  }
  if (shape.kind === 'line') {
    doc.setDrawColor(COLORS[shape.color]);
    doc.setLineWidth(shape.lineWidth);
    doc.setLineDashPattern(shape.dashed ? [1.5, 1.5] : [], 0);
    doc.line(shape.x1, shape.y1, shape.x2, shape.y2);
    doc.setLineDashPattern([], 0);
    return;
  }
  // Logo ✦ vectorial: cuadrado azul de esquinas redondeadas y estrella blanca (D-17).
  const scale = shape.size / 32;
  doc.setFillColor(COLORS.primario);
  doc.roundedRect(shape.x, shape.y, shape.size, shape.size, 8 * scale, 8 * scale, 'F');
  const [first, ...rest] = STAR_POINTS;
  if (first === undefined) return;
  const segments: number[][] = [];
  let previous = first;
  for (const point of rest) {
    segments.push([point[0] - previous[0], point[1] - previous[1]]);
    previous = point;
  }
  doc.setFillColor(COLORS.blanco);
  doc.lines(segments, shape.x + first[0] * scale, shape.y + first[1] * scale, [scale, scale], 'F', true);
}

/** Dibuja la hoja completa en el documento (marcos, logo, línea y textos). */
export function drawCertificate(doc: PdfDocument, layout: CertificateLayout): void {
  for (const shape of layout.shapes) drawShape(doc, shape);
  for (const item of layout.texts) {
    doc.setFont(FONT_FAMILY, item.weight);
    doc.setFontSize(item.sizePt);
    doc.setTextColor(COLORS[item.color]);
    doc.text(item.text, item.x, item.y, { align: item.align, baseline: 'alphabetic' });
  }
}

/** Registra Noto Sans regular y negrita en el documento (acentos, ñ y otras letras latinas). */
export function registerFonts(doc: jsPDF, fonts: CertificateFonts): void {
  doc.addFileToVFS('NotoSans-Regular.ttf', fonts.regular);
  doc.addFont('NotoSans-Regular.ttf', FONT_FAMILY, 'normal', undefined, 'Identity-H');
  doc.addFileToVFS('NotoSans-Bold.ttf', fonts.bold);
  doc.addFont('NotoSans-Bold.ttf', FONT_FAMILY, 'bold', undefined, 'Identity-H');
}

/** Crea el PDF A4 apaisado con la fuente incrustada. */
export function renderCertificatePdf(
  JsPdf: typeof jsPDF,
  layout: CertificateLayout,
  fonts: CertificateFonts,
  title: string,
): jsPDF {
  const doc = new JsPdf({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  registerFonts(doc, fonts);
  doc.setProperties({ title, creator: layout.texts.find((item) => item.role === 'brand')?.text ?? '' });
  drawCertificate(doc, layout);
  return doc;
}
