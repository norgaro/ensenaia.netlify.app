// Descarga del certificado con sus estados (HU-10-CA9): preparando, éxito o error.
// El código y la fecha se generan una sola vez (primera descarga) y se conservan después (CA4, CA10).
// Si falla el PDF no se guarda nada; si falla el guardado local, el PDF igual se descarga.
import { useCallback, useState } from 'react';
import type { Certificate } from '@/content/schemas.ts';
import type { CertificateRecord } from '@/progress/progressSchema.ts';
import { useProgressStore } from '@/progress/ProgressProvider.tsx';
import { buildCertificateLayout } from './buildCertificateLayout.ts';
import { generateCertificateCode } from './certificateCode.ts';
import { certificateFileName } from './certificateFileName.ts';
import { downloadCertificate } from './downloadCertificate.ts';
import { formatIssueDate } from './issueDate.ts';

export type DownloadStatus = 'idle' | 'preparing' | 'success' | 'error';

interface Options {
  level: number;
  brandName: string;
  labTitles: readonly string[];
  texts: Certificate;
  /** Certificado ya emitido del nivel, si lo hay. */
  issued: CertificateRecord | undefined;
  now?: () => Date;
}

const currentDate = () => new Date();

export function useCertificateDownload({ level, brandName, labTitles, texts, issued, now = currentDate }: Options) {
  const store = useProgressStore();
  const [status, setStatus] = useState<DownloadStatus>('idle');
  /** false = se descargó pero no quedó guardado en el navegador. */
  const [stored, setStored] = useState(true);

  const download = useCallback(
    async (firstName: string, lastName: string): Promise<boolean> => {
      setStatus('preparing');
      const codigo = issued?.codigo ?? generateCertificateCode(level);
      const emitidoEn = issued?.emitidoEn ?? now().toISOString();
      try {
        const layout = buildCertificateLayout(
          { brandName, firstName, lastName, level, labTitles, issuedOn: formatIssueDate(emitidoEn), code: codigo },
          texts.pdf,
        );
        await downloadCertificate(
          layout,
          certificateFileName(texts.nombreArchivo, level, firstName, lastName),
          texts.pdf.titulo,
        );
      } catch {
        setStatus('error');
        return false;
      }
      setStored(store.saveCertificate(level, { nombre: firstName, apellido: lastName, codigo, emitidoEn }));
      setStatus('success');
      return true;
    },
    [brandName, issued, labTitles, level, now, store, texts],
  );

  const resetStatus = useCallback(() => setStatus('idle'), []);

  return { status, stored, download, resetStatus };
}
