// P3 en Sprint 1 — Laboratorios «Próximamente» (HU-03-CA5). El catálogo real llega en Sprint 2.
import { Alert } from '@/components/Alert.tsx';
import { BackLink } from '@/components/BackLink.tsx';
import { ButtonLink } from '@/components/Button.tsx';
import { Icon } from '@/components/Icon.tsx';
import { PageTitle } from '@/components/PageTitle.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import styles from './ComingSoonPage.module.css';

export function ComingSoonPage() {
  const { comun, laboratorios } = useInterface();
  useDocumentTitle(comun.tituloPagina.laboratorios);
  const { proximamente } = laboratorios;

  return (
    <div className={styles.page}>
      <BackLink to="/">{comun.volverAlInicio}</BackLink>
      <PageTitle>{laboratorios.titulo}</PageTitle>
      <Icon name="flask" size={64} className={styles.illustration} />
      <Alert variant="info" icon="hourglass" title={proximamente.titulo}>
        <p>{proximamente.texto}</p>
      </Alert>
      <div className={styles.actions}>
        <ButtonLink to="/introduccion/1">{proximamente.botonIntroduccion}</ButtonLink>
        <ButtonLink to="/" variant="secondary">
          {proximamente.botonInicio}
        </ButtonLink>
      </div>
    </div>
  );
}
