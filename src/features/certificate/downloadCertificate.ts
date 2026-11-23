// Arma el PDF con las herramientas cargadas en diferido y lo descarga (HU-10-CA3).
import type { CertificateLayout } from './buildCertificateLayout.ts';
import { loadPdfTools, type PdfTools } from './pdfTools.ts';
import { renderCertificatePdf } from './renderCertificatePdf.ts';
import { saveBlob } from './saveFile.ts';

export interface DownloadDeps {
  loadTools: () => Promise<PdfTools>;
  save: (blob: Blob, fileName: string) => void;
}

const defaultDeps: DownloadDeps = { loadTools: loadPdfTools, save: saveBlob };

/** Crea el PDF y dispara la descarga. Rechaza si algo falla (la pantalla muestra el error). */
export async function downloadCertificate(
  layout: CertificateLayout,
  fileName: string,
  title: string,
  deps: DownloadDeps = defaultDeps,
): Promise<void> {
  const { JsPdf, fonts } = await deps.loadTools();
  const doc = renderCertificatePdf(JsPdf, layout, fonts, title);
  deps.save(doc.output('blob'), fileName);
}
