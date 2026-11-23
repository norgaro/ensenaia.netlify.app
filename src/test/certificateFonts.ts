// Fuente real del certificado para tests (la app la carga con fetch; acá viene incrustada por Vite).
import regularDataUrl from '@/features/certificate/fonts/NotoSans-Regular.ttf?inline';
import boldDataUrl from '@/features/certificate/fonts/NotoSans-Bold.ttf?inline';
import type { CertificateFonts } from '@/features/certificate/renderCertificatePdf.ts';

const base64Of = (dataUrl: string): string => dataUrl.slice(dataUrl.indexOf(',') + 1);

export const testFonts: CertificateFonts = { regular: base64Of(regularDataUrl), bold: base64Of(boldDataUrl) };
