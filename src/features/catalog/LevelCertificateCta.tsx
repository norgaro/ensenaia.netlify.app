// Nivel completado en el catálogo (HU-09-CA2, ux.md §9.1.4): felicitación y botón al certificado.
// Si ya se emitió, muestra el código y el botón «Ver mi certificado».
import { Alert } from '@/components/Alert.tsx';
import { ButtonLink } from '@/components/Button.tsx';
import { useContent, useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import type { CertificateRecord } from '@/progress/progressSchema.ts';
import styles from './Catalog.module.css';

interface LevelCertificateCtaProps {
  level: number;
  certificate: CertificateRecord | undefined;
}

export function LevelCertificateCta({ level, certificate }: LevelCertificateCtaProps) {
  const { laboratorios, nivel } = useInterface();
  const { certificado } = useContent();
  const issued = certificate !== undefined;
  const label = issued ? laboratorios.botonVerCertificado : laboratorios.botonCertificado;

  return (
    <Alert variant="success" className={styles.completed}>
      <p>{formatTemplate(nivel.felicitacion.titulo, { nivel: level })}</p>
      {issued && certificado !== null && (
        <p>{formatTemplate(certificado.formulario.estados.codigo, { codigo: certificate.codigo })}</p>
      )}
      <ButtonLink to={`/niveles/${level}/certificado`} className={styles.completedAction}>
        {label}
      </ButtonLink>
    </Alert>
  );
}
