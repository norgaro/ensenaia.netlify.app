// El PDF se crea con jsPDF y la fuente Noto Sans incrustada (arquitectura §7.3).
import { describe, expect, it, vi } from 'vitest';
import { jsPDF } from 'jspdf';
import certificado from '@content/certificado.json';
import { testFonts } from '@/test/certificateFonts.ts';
import { buildCertificateLayout } from './buildCertificateLayout.ts';
import { downloadCertificate } from './downloadCertificate.ts';
import {
  drawCertificate,
  FONT_FAMILY,
  registerFonts,
  renderCertificatePdf,
  type PdfDocument,
} from './renderCertificatePdf.ts';
import { textWidthMm } from './textMeasure.ts';

const layout = buildCertificateLayout(
  {
    brandName: 'EnseñaIA',
    firstName: 'Ñandú',
    lastName: 'Peña Güemes',
    level: 1,
    labTitles: ['Editar una foto con IA', 'Animar una imagen con IA', 'Escribir un buen prompt'],
    issuedOn: '20 de noviembre de 2026',
    code: 'EIA-N1-7K3M-Q9XD',
  },
  certificado.pdf,
);

/** Doble de jsPDF que anota los textos dibujados. */
function recordingDoc() {
  const texts: string[] = [];
  const doc: PdfDocument = new Proxy({} as PdfDocument, {
    get: (_target, key) =>
      key === 'text'
        ? (value: string) => {
            texts.push(value);
            return doc;
          }
        : () => doc,
  });
  return { doc, texts };
}

describe('renderCertificatePdf', () => {
  it('produce un PDF A4 apaisado, no vacío, con Noto Sans regular y negrita registradas', () => {
    const doc = renderCertificatePdf(jsPDF, layout, testFonts, 'Certificado');
    expect(doc.getFontList()[FONT_FAMILY]).toEqual(expect.arrayContaining(['normal', 'bold']));
    expect(doc.internal.pageSize.getWidth()).toBeCloseTo(297, 0);
    expect(doc.internal.pageSize.getHeight()).toBeCloseTo(210, 0);
    const output = doc.output();
    expect(output.startsWith('%PDF-')).toBe(true);
    expect(output.length).toBeGreaterThan(10_000);
    // Fuente incrustada con tabla de caracteres: el texto con tildes se puede copiar y buscar.
    expect(output).toContain('/FontFile2');
    expect(output).toContain('/ToUnicode');
    expect(output).toContain('NotoSans');
  });

  it('dibuja exactamente los textos del armado (los mismos que la vista previa)', () => {
    const { doc, texts } = recordingDoc();
    drawCertificate(doc, layout);
    expect(texts).toEqual(layout.texts.map((item) => item.text));
  });

  it('las métricas propias coinciden con las de jsPDF (la vista previa parte los renglones igual que el PDF)', () => {
    const doc = new jsPDF({ unit: 'mm' });
    registerFonts(doc, testFonts);
    for (const weight of ['normal', 'bold'] as const) {
      doc.setFont(FONT_FAMILY, weight);
      doc.setFontSize(20);
      for (const sample of ['Ñandú Peña Güemes', "O'Connor Pérez-Gómez", 'Łukasz Żółć', 'EIA-N1-7K3M-Q9XD']) {
        expect(textWidthMm(sample, 20, weight)).toBeCloseTo(doc.getTextWidth(sample), 2);
      }
    }
  });

  it('downloadCertificate guarda un PDF con el nombre de archivo pedido', async () => {
    const save = vi.fn<(blob: Blob, fileName: string) => void>();
    await downloadCertificate(layout, 'Certificado-EnsenaIA-Nivel1-Nandu-Pena-Guemes.pdf', 'Certificado', {
      loadTools: () => Promise.resolve({ JsPdf: jsPDF, fonts: testFonts }),
      save,
    });
    expect(save).toHaveBeenCalledOnce();
    const [blob, fileName] = save.mock.calls[0] ?? [];
    expect(fileName).toBe('Certificado-EnsenaIA-Nivel1-Nandu-Pena-Guemes.pdf');
    expect(blob?.size).toBeGreaterThan(10_000);
    expect(blob?.type).toBe('application/pdf');
  });
});
