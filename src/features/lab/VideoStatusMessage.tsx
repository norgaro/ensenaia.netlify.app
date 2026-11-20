// Tarjeta de estado del video (docs/ux.md §6.2): pendiente, recién terminado o ya visto.
// Es una región viva: el aviso de éxito se anuncia solo, sin mover el foco (HU-05-CA4).
import { Alert } from '@/components/Alert.tsx';
import { Icon } from '@/components/Icon.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import styles from './LabPage.module.css';

interface VideoStatusMessageProps {
  watched: boolean;
  /** El video terminó en esta visita (primera vez). */
  finishedNow: boolean;
}

export function VideoStatusMessage({ watched, finishedNow }: VideoStatusMessageProps) {
  const { estadoVideo } = useInterface().laboratorio;

  return (
    <div role="status" className={styles.statusMessage}>
      {watched ? (
        <Alert variant="success">
          <p>{finishedNow ? estadoVideo.terminado : estadoVideo.yaVisto}</p>
        </Alert>
      ) : (
        <div className={styles.pending}>
          <Icon name="circle" className={styles.pendingIcon} />
          <p>{estadoVideo.pendiente}</p>
        </div>
      )}
    </div>
  );
}
