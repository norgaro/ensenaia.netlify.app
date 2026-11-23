// Carga diferida de jsPDF y de la fuente Noto Sans (arquitectura §7.1): no pesan en el resto de la app.
// Todo viene empaquetado con la app (sin CDN): funciona sin internet (HU-10-CA13).
import type { jsPDF } from 'jspdf';
import regularUrl from './fonts/NotoSans-Regular.ttf?url';
import boldUrl from './fonts/NotoSans-Bold.ttf?url';
import type { CertificateFonts } from './renderCertificatePdf.ts';

export interface PdfTools {
  JsPdf: typeof jsPDF;
  fonts: CertificateFonts;
}

/** Bytes → base64, en tramos para no superar el límite de argumentos. */
export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

async function loadFont(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`No se pudo leer la fuente (${response.status}).`);
  return bytesToBase64(new Uint8Array(await response.arrayBuffer()));
}

let pending: Promise<PdfTools> | null = null;

/**
 * jsPDF y la fuente, cargados una sola vez. P7 lo llama al abrirse (para que ya estén listos si
 * después se corta la conexión) y al tocar «Descargar». Si falla, el próximo intento vuelve a probar.
 */
export function loadPdfTools(): Promise<PdfTools> {
  pending ??= Promise.all([import('jspdf'), loadFont(regularUrl), loadFont(boldUrl)]).then(
    ([module, regular, bold]) => ({ JsPdf: module.jsPDF, fonts: { regular, bold } }),
    (error: unknown) => {
      pending = null;
      throw error;
    },
  );
  return pending;
}

/** Precarga sin bloquear (al abrir P7): si falla, se vuelve a intentar al tocar «Descargar». */
export function preloadPdfTools(): void {
  loadPdfTools().catch(() => undefined);
}
