// Avisos sobre el guardado del avance (HU-06-CA5, CA6; docs/ux.md §6.1).
import { Alert } from '@/components/Alert.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { useProgressState } from '@/progress/ProgressProvider.tsx';
import styles from './Catalog.module.css';

interface StorageNoticesProps {
  /** false = solo el aviso de que falló el último guardado (pantalla del laboratorio). */
  showAll?: boolean;
}

export function StorageNotices({ showAll = true }: StorageNoticesProps) {
  const { avisos } = useInterface().laboratorios;
  const { persistence, damaged, saveFailed } = useProgressState();
  const memoryOnly = showAll && persistence === 'memory';
  const showDamaged = showAll && damaged;

  return (
    // Región viva siempre presente: el aviso se anuncia cuando aparece.
    <div role="status" className={styles.notices}>
      {memoryOnly && (
        <Alert variant="warning">
          <p>{avisos.sinGuardado}</p>
        </Alert>
      )}
      {showDamaged && (
        <Alert variant="info">
          <p>{avisos.datosDanados}</p>
        </Alert>
      )}
      {saveFailed && !memoryOnly && (
        <Alert variant="warning">
          <p>{avisos.noSePudoGuardar}</p>
        </Alert>
      )}
    </div>
  );
}
