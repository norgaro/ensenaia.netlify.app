// Armado del certificado (función pura, arquitectura §7.1 y ADR-09; diseño en ux.md §9.1.1).
// Devuelve QUÉ va en la hoja y DÓNDE (mm y pt). La usan la vista previa (HTML) y el PDF (jsPDF),
// así los dos muestran exactamente lo mismo.
import { formatTemplate } from '@/content/format.ts';
import type { Certificate } from '@/content/schemas.ts';
import { textWidthMm, wrapText, type FontWeight } from './textMeasure.ts';

/** Hoja A4 apaisada, en mm. */
export const PAGE = { width: 297, height: 210 } as const;

/** Colores del sistema de diseño (ux.md §3.1): solo texto oscuro y azul decorativo sobre blanco. */
export const COLORS = {
  texto: '#1F2937',
  textoSuave: '#4B5563',
  primario: '#1D4ED8',
  blanco: '#FFFFFF',
} as const;

export type LayoutColor = keyof typeof COLORS;

/** Qué es cada texto (orden de lectura de la vista previa, ux.md §9.1.3). */
export type TextRole =
  | 'brand'
  | 'title'
  | 'grantedTo'
  | 'name'
  | 'reason'
  | 'labsTitle'
  | 'lab'
  | 'date'
  | 'code'
  | 'footer';

export interface LayoutText {
  kind: 'text';
  role: TextRole;
  text: string;
  /** x de referencia según `align` (izquierda, centro o derecha), en mm. */
  x: number;
  /** Línea de base, en mm desde arriba. */
  y: number;
  sizePt: number;
  weight: FontWeight;
  align: 'left' | 'center' | 'right';
  color: LayoutColor;
  /** Solo en `lab`: a qué laboratorio pertenece el renglón (un título largo ocupa 2). */
  item?: number;
  /** Texto de ejemplo mientras no hay nombre (solo vista previa). */
  placeholder?: boolean;
}

export type LayoutShape =
  | { kind: 'rect'; x: number; y: number; width: number; height: number; lineWidth: number; color: LayoutColor }
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number; lineWidth: number; color: LayoutColor; dashed: boolean }
  /** Logo ✦ de la app (D-17): cuadrado azul redondeado con la estrella blanca, como public/favicon.svg. */
  | { kind: 'logo'; x: number; y: number; size: number };

export interface CertificateLayout {
  width: number;
  height: number;
  shapes: LayoutShape[];
  /** En orden de lectura. */
  texts: LayoutText[];
}

export interface CertificateData {
  /** Nombre de la app (comun.nombreApp), junto al logo. */
  brandName: string;
  /** Nombre y apellido ya limpios (normalizeName). Vacíos solo en la vista previa. */
  firstName: string;
  lastName: string;
  level: number;
  /** Títulos de los laboratorios del nivel, en el orden del catálogo. */
  labTitles: readonly string[];
  /** Fecha de emisión ya escrita en palabras. */
  issuedOn: string;
  /** Código del certificado; null = todavía no existe (vista previa antes de la primera descarga). */
  code: string | null;
  /** Texto de ejemplo si no hay nombre (vista previa). */
  namePlaceholder?: string;
  /** Texto en lugar del código mientras no existe (vista previa, «Se asigna al descargar»). */
  codePlaceholder?: string;
}

// Medidas de ux.md §9.1.1.
const CENTER = PAGE.width / 2;
const NAME_MAX_WIDTH = 240;
const TEXT_MAX_WIDTH = 220;
const FOOTER_MAX_WIDTH = 240;
/** Desde acá hacia abajo, solo fecha, código y pie (nunca se cortan). */
const RESERVED_TOP = 160;
const LAB_BOTTOM = RESERVED_TOP - 2;

/** Tamaño más grande (de `from` a `min`, de a `step`) con el que todos los renglones entran. */
function fitSize(lines: readonly string[], weight: FontWeight, maxWidth: number, from: number, min: number, step = 2): number {
  let size = from;
  while (size > min && lines.some((line) => textWidthMm(line, size, weight) > maxWidth)) size -= step;
  return size;
}

function text(
  role: TextRole,
  value: string,
  y: number,
  sizePt: number,
  weight: FontWeight,
  color: LayoutColor,
  extra: Partial<LayoutText> = {},
): LayoutText {
  return { kind: 'text', role, text: value, x: CENTER, y, sizePt, weight, align: 'center', color, ...extra };
}

/** Renglones del nombre: uno solo (40 → 28 pt) o nombre / apellido en dos (32 pt o menos). */
function nameLines(data: CertificateData): { lines: string[]; size: number; placeholder: boolean } {
  const full = [data.firstName, data.lastName].filter((part) => part.length > 0).join(' ');
  if (full.length === 0) return { lines: [data.namePlaceholder ?? ''], size: 40, placeholder: true };
  const single = fitSize([full], 'bold', NAME_MAX_WIDTH, 40, 28);
  if (textWidthMm(full, single, 'bold') <= NAME_MAX_WIDTH || data.firstName.length === 0 || data.lastName.length === 0) {
    return { lines: [full], size: single, placeholder: false };
  }
  const lines = [data.firstName, data.lastName];
  return { lines, size: fitSize(lines, 'bold', NAME_MAX_WIDTH, 32, 16), placeholder: false };
}

interface LabsPlan {
  sizePt: number;
  step: number;
  columns: 1 | 2;
}

/** Renglones de la lista de laboratorios con un plan dado (una o dos columnas). */
function placeLabs(titles: readonly string[], top: number, plan: LabsPlan): LayoutText[] {
  const result: LayoutText[] = [];
  const perColumn = plan.columns === 1 ? titles.length : Math.ceil(titles.length / 2);
  const columnWidth = plan.columns === 1 ? TEXT_MAX_WIDTH : TEXT_MAX_WIDTH / 2 + 5;
  const columnX = plan.columns === 1 ? [CENTER] : [CENTER - 62, CENTER + 62];
  let y = top;
  titles.forEach((title, index) => {
    const column = Math.floor(index / perColumn);
    if (index % perColumn === 0) y = top;
    const lines = wrapText(`${index + 1}. ${title}`, plan.sizePt, 'normal', columnWidth);
    for (const line of lines) {
      result.push(text('lab', line, y, plan.sizePt, 'normal', 'texto', { x: columnX[column] ?? CENTER, item: index }));
      y += plan.step;
    }
  });
  return result;
}

const lastY = (texts: readonly LayoutText[], fallback: number): number =>
  texts.reduce((max, item) => Math.max(max, item.y), fallback);

/** Arma la hoja completa. Mismo resultado para los mismos datos (sin azar ni fecha actual). */
export function buildCertificateLayout(data: CertificateData, pdf: Certificate['pdf']): CertificateLayout {
  const texts: LayoutText[] = [];
  const shapes: LayoutShape[] = [
    { kind: 'rect', x: 10, y: 10, width: 277, height: 190, lineWidth: 1.2, color: 'primario' },
    { kind: 'rect', x: 14, y: 14, width: 269, height: 182, lineWidth: 0.3, color: 'primario' },
  ];

  // Logo + nombre de la app, centrados como grupo (base en y = 32).
  const logoSize = 10;
  const brandSize = 22;
  const brandWidth = textWidthMm(data.brandName, brandSize, 'bold');
  const groupLeft = CENTER - (logoSize + 3 + brandWidth) / 2;
  shapes.push({ kind: 'logo', x: groupLeft, y: 32 - 2.8 - logoSize / 2, size: logoSize });
  texts.push(text('brand', data.brandName, 32, brandSize, 'bold', 'primario', { x: groupLeft + logoSize + 3, align: 'left' }));

  texts.push(text('title', pdf.titulo, 56, fitSize([pdf.titulo], 'bold', NAME_MAX_WIDTH, 34, 24), 'bold', 'texto'));
  texts.push(text('grantedTo', pdf.otorgadoA, 72, 14, 'normal', 'textoSuave'));

  // Nombre y línea debajo; si ocupa dos renglones, todo lo que sigue baja 12 mm.
  const name = nameLines(data);
  name.lines.forEach((line, index) => {
    texts.push(
      text('name', line, 92 + index * 12, name.size, 'bold', name.placeholder ? 'textoSuave' : 'texto', {
        ...(name.placeholder ? { placeholder: true } : {}),
      }),
    );
  });
  const shift = (name.lines.length - 1) * 12;
  shapes.push({
    kind: 'line',
    x1: CENTER - 80,
    y1: 97 + shift,
    x2: CENTER + 80,
    y2: 97 + shift,
    lineWidth: 0.5,
    color: 'primario',
    dashed: name.placeholder,
  });

  // Motivo con el nivel (puede ocupar 2 renglones, interlineado 7 mm).
  const reason = formatTemplate(pdf.motivo, { nivel: data.level });
  const reasonLines = wrapText(reason, 16, 'normal', TEXT_MAX_WIDTH).map((line, index) =>
    text('reason', line, 108 + shift + index * 7, 16, 'normal', 'texto'),
  );
  texts.push(...reasonLines);

  // Lista de laboratorios: 14 pt; si no entra arriba de la zona reservada, 12 pt; después, 2 columnas.
  const labsTitleY = lastY(reasonLines, 108 + shift) + 9;
  texts.push(text('labsTitle', pdf.laboratoriosTitulo, labsTitleY, 12, 'bold', 'textoSuave'));
  const labsTop = labsTitleY + 8;
  const plans: LabsPlan[] = [
    { sizePt: 14, step: 7, columns: 1 },
    { sizePt: 12, step: 6, columns: 1 },
    { sizePt: 12, step: 6, columns: 2 },
    { sizePt: 10, step: 5, columns: 2 },
  ];
  const usable = data.labTitles.length > 5 ? plans.slice(2) : plans;
  let labs: LayoutText[] = [];
  for (const plan of usable) {
    labs = placeLabs(data.labTitles, labsTop, plan);
    if (lastY(labs, labsTop) <= LAB_BOTTOM) break;
  }
  texts.push(...labs);

  // Fecha (izquierda) y código (derecha), base en y = 172.
  texts.push(
    text('date', formatTemplate(pdf.fecha, { fecha: data.issuedOn }), 172, 12, 'normal', 'texto', { x: 30, align: 'left' }),
  );
  if (data.code !== null) {
    texts.push(
      text('code', formatTemplate(pdf.codigo, { codigo: data.code }), 172, 12, 'bold', 'texto', {
        x: PAGE.width - 30,
        align: 'right',
      }),
    );
  } else if (data.codePlaceholder !== undefined) {
    // Antes de la primera descarga el código no existe: se avisa en gris que se asigna al descargar.
    texts.push(
      text('code', formatTemplate(pdf.codigo, { codigo: data.codePlaceholder }), 172, 12, 'normal', 'textoSuave', {
        x: PAGE.width - 30,
        align: 'right',
        placeholder: true,
      }),
    );
  }

  // Pie: el último renglón queda en y = 190; si hace falta, sube de a 5 mm.
  const footerLines = wrapText(pdf.pie, 11, 'normal', FOOTER_MAX_WIDTH);
  footerLines.forEach((line, index) => {
    texts.push(text('footer', line, 190 - (footerLines.length - 1 - index) * 5, 11, 'normal', 'textoSuave'));
  });

  return { width: PAGE.width, height: PAGE.height, shapes, texts };
}
