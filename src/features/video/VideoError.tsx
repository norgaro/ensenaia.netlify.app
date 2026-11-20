// Estado de error del video, dentro del marco del reproductor (HU-05-CA5, D-10):
// «Probar de nuevo», «Verlo en YouTube» (pestaña nueva, avisado) y «Ya lo vi».
import { useId } from 'react';
import { Button } from '@/components/Button.tsx';
import { Icon } from '@/components/Icon.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import buttonStyles from '@/components/Button.module.css';
import { buildWatchUrl } from './youTubeAdapter.ts';
import styles from './VideoPlayer.module.css';

interface VideoErrorProps {
  youtubeId: string;
  onRetry(): void;
  /** Si está, se muestra «Ya lo vi» (solo cuando el video no cargó). */
  onManualWatched?: () => void;
}

export function VideoError({ youtubeId, onRetry, onManualWatched }: VideoErrorProps) {
  const { error } = useInterface().video;
  const helpId = useId();

  return (
    <div className={styles.error}>
      <div role="alert" className={styles.errorMessage}>
        <Icon name="error" size={40} className={styles.errorIcon} />
        <p className={styles.errorTitle}>{error.titulo}</p>
        <p>{error.texto}</p>
      </div>
      <div className={styles.errorActions}>
        <Button onClick={onRetry}>{error.botonReintentar}</Button>
        <a
          href={buildWatchUrl(youtubeId)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${buttonStyles.button} ${buttonStyles.secondary} ${styles.externalLink}`}
        >
          <span>{error.botonYouTube}</span> <span className={styles.newTab}>{error.avisoPestanaNueva}</span>
        </a>
        {onManualWatched !== undefined && (
          <>
            <Button variant="secondary" onClick={onManualWatched} aria-describedby={helpId}>
              {error.botonYaLoVi}
            </Button>
            <p id={helpId} className={styles.help}>
              {error.ayudaYaLoVi}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
