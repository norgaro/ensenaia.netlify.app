// Reproductor del laboratorio: YouTube Short incrustado (youtube-nocookie.com) con estados
// de carga y de error (docs/ux.md §6.2, docs/arquitectura.md §5).
import { useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import { useVideoStatus } from './useVideoStatus.ts';
import { canShowManualWatched } from './videoAdapter.ts';
import { VideoError } from './VideoError.tsx';
import { buildEmbedUrl } from './youTubeAdapter.ts';
import styles from './VideoPlayer.module.css';

export interface VideoPlayerProps {
  youtubeId: string;
  /** Título del laboratorio (para el `title` accesible del iframe). */
  labTitle: string;
  /** El video llegó al final en el reproductor. */
  onEnded(): void;
  /** La persona tocó «Ya lo vi» (solo existe si el video no cargó). */
  onManualWatched(): void;
}

export function VideoPlayer({ youtubeId, labTitle, onEnded, onManualWatched }: VideoPlayerProps) {
  const { video } = useInterface();
  const { status, attempt, retry, iframeRef } = useVideoStatus(onEnded);

  if (status === 'error') {
    return (
      <VideoError
        youtubeId={youtubeId}
        onRetry={retry}
        onManualWatched={canShowManualWatched(status) ? onManualWatched : undefined}
      />
    );
  }

  return (
    <div className={styles.frame}>
      <iframe
        key={attempt}
        ref={iframeRef}
        className={styles.iframe}
        src={buildEmbedUrl(youtubeId, window.location.origin)}
        title={formatTemplate(video.tituloReproductor, { titulo: labTitle })}
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      {status === 'loading' && (
        <div className={styles.loading} role="status">
          <p>{video.cargando}</p>
        </div>
      )}
    </div>
  );
}
