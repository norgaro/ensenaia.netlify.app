// Tarjeta de estado del video (docs/ux.md §6.2): pendiente, recién terminado o ya visto.
// Es una región viva: el aviso de éxito se anuncia solo, sin mover el foco (HU-05-CA4).
import { Alert } from '@/components/Alert.tsx';
import { Icon } from '@/components/Icon.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import styles from './LabPage.module.css';

interface VideoStatusMessageProps {
  watched: boolean;
  /** El video terminó en esta visita (primera vez). */
  finishedNow: boolean;
  /** Mejor nota si el laboratorio está aprobado (HU-08-CA10); null si no. */
  approvedScore?: number | null;
}

export function VideoStatusMessage({ watched, finishedNow, approvedScore = null }: VideoStatusMessageProps) {
  const { estadoVideo, aprobado } = useInterface().laboratorio;
  const watchedText = finishedNow ? estadoVideo.terminado : estadoVideo.yaVisto;

  return (
    <div role="status" className={styles.statusMessage}>
      {watched ? (
        <Alert variant="success">
          <p>{approvedScore === null ? watchedText : formatTemplate(aprobado.texto, { nota: approvedScore })}</p>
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
