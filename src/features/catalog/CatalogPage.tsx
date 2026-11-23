// P3 — Catálogo de laboratorios (`/laboratorios`) — HU-04, HU-06 (docs/ux.md §6.1).
import { useLocation } from 'react-router';
import { Alert } from '@/components/Alert.tsx';
import { BackLink } from '@/components/BackLink.tsx';
import { ContentErrorPage } from '@/components/ContentErrorPage.tsx';
import { PageTitle } from '@/components/PageTitle.tsx';
import { useContent, useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import type { Lab, Level } from '@/content/schemas.ts';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { useProgressState } from '@/progress/ProgressProvider.tsx';
import { levelAccess } from '@/progress/selectors.ts';
import { AvailableLevel } from './AvailableLevel.tsx';
import { levelNotCompletedFrom } from './catalogNotice.ts';
import { ComingSoonPage } from './ComingSoonPage.tsx';
import { LevelSection } from './LevelSection.tsx';
import { LockedLevel } from './LockedLevel.tsx';
import { ResetProgress } from './ResetProgress.tsx';
import { StorageNotices } from './StorageNotices.tsx';
import styles from './Catalog.module.css';

export function CatalogPage() {
  const { niveles, laboratorios } = useContent();
  // Contenido de laboratorios inválido (HU-04-CA5).
  if (niveles === null || laboratorios === null) return <ContentErrorPage />;
  // Sin laboratorios en el contenido: aviso «Próximamente» (arquitectura §3).
  if (laboratorios.length === 0) return <ComingSoonPage />;
  return <Catalog levels={niveles.niveles} labs={laboratorios} />;
}

interface CatalogProps {
  levels: readonly Level[];
  labs: readonly Lab[];
}

function Catalog({ levels, labs }: CatalogProps) {
  const { comun, laboratorios, nivel } = useInterface();
  const { progress } = useProgressState();
  // Se llegó desde el certificado de un nivel sin completar (HU-10-CA5).
  const notCompletedLevel = levelNotCompletedFrom(useLocation().state);
  useDocumentTitle(comun.tituloPagina.laboratorios);

  return (
    <div className={styles.page}>
      <BackLink to="/">{comun.volverAlInicio}</BackLink>
      <PageTitle>{laboratorios.titulo}</PageTitle>
      {notCompletedLevel !== null && (
        <Alert variant="info" role="status">
          <p>{formatTemplate(nivel.avisoNoCompletado, { nivel: notCompletedLevel })}</p>
        </Alert>
      )}
      <Alert variant="info">
        <p>{laboratorios.avisoGuardado}</p>
      </Alert>
      <StorageNotices />
      {levels.map((level) => {
        const access = levelAccess(progress, labs, level.numero);
        if (access === 'unlocked') {
          return <LevelSection key={level.numero} level={level} labs={labs} progress={progress} />;
        }
        if (access === 'available') return <AvailableLevel key={level.numero} level={level} />;
        return <LockedLevel key={level.numero} level={level} />;
      })}
      <ResetProgress />
    </div>
  );
}
