// Lee el texto de un PDF creado por jsPDF con fuente TrueType incrustada (Identity-H + ToUnicode).
// Sin dependencias nuevas: usa zlib de Node. Sirve solo para los certificados de EnseñaIA.
import { inflateSync } from 'node:zlib';

interface PdfStream {
  dict: string;
  data: Buffer;
}

/** Todos los streams del PDF, ya descomprimidos cuando usan FlateDecode. */
function streamsOf(pdf: Buffer): PdfStream[] {
  const text = pdf.toString('latin1');
  const result: PdfStream[] = [];
  const re = /<<((?:(?!>>\s*stream)[\s\S])*?)>>\s*stream\r?\n/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const start = match.index + match[0].length;
    const end = text.indexOf('endstream', start);
    if (end < 0) break;
    let data = pdf.subarray(start, end);
    if (/FlateDecode/.test(match[1])) {
      try {
        data = inflateSync(data);
      } catch {
        // stream dañado: se deja sin descomprimir
      }
    }
    result.push({ dict: match[1], data });
    re.lastIndex = end;
  }
  return result;
}

/** Tabla glifo → texto, de todos los ToUnicode CMap del PDF. */
function toUnicodeMap(streams: PdfStream[]): Map<number, string> {
  const map = new Map<number, string>();
  for (const { data } of streams) {
    const text = data.toString('latin1');
    if (!text.includes('beginbfchar') && !text.includes('beginbfrange')) continue;
    for (const block of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
      for (const m of block[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
        map.set(parseInt(m[1], 16), decodeUtf16Hex(m[2]));
      }
    }
    for (const block of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
      for (const m of block[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
        const from = parseInt(m[1], 16);
        const to = parseInt(m[2], 16);
        const base = parseInt(m[3], 16);
        for (let code = from; code <= to; code++) map.set(code, String.fromCodePoint(base + code - from));
      }
    }
  }
  return map;
}

function decodeUtf16Hex(hex: string): string {
  let out = '';
  for (let i = 0; i + 4 <= hex.length; i += 4) out += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16));
  return out;
}

/** Texto del PDF: un renglón por cada bloque de texto dibujado (BT … ET), en el orden del archivo. */
export function pdfTextLines(pdf: Buffer): string[] {
  const streams = streamsOf(pdf);
  const map = toUnicodeMap(streams);
  const lines: string[] = [];
  for (const { data } of streams) {
    const text = data.toString('latin1');
    if (!text.includes('BT')) continue;
    for (const block of text.matchAll(/BT([\s\S]*?)ET/g)) {
      let line = '';
      for (const m of block[1].matchAll(/<([0-9A-Fa-f]+)>\s*Tj|\(((?:\\.|[^\\)])*)\)\s*Tj/g)) {
        if (m[1] !== undefined) {
          for (let i = 0; i + 4 <= m[1].length; i += 4) {
            const code = parseInt(m[1].slice(i, i + 4), 16);
            line += map.get(code) ?? '';
          }
        } else {
          line += m[2];
        }
      }
      if (line.trim() !== '') lines.push(line);
    }
  }
  return lines;
}

/** Cantidad de páginas (objetos /Type /Page). */
export function pdfPageCount(pdf: Buffer): number {
  return (pdf.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
}

/** Tamaño de la primera página en puntos [ancho, alto] (de /MediaBox). */
export function pdfPageSize(pdf: Buffer): [number, number] | null {
  const m = /\/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/.exec(pdf.toString('latin1'));
  return m ? [Number(m[3]) - Number(m[1]), Number(m[4]) - Number(m[2])] : null;
}
