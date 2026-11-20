// Video del laboratorio dentro de su propio límite de errores: si el reproductor falla,
// se ve el estado de error del video y el resto de la pantalla sigue funcionando.
import type { Lab } from '@/content/schemas.ts';
import { VideoError } from '@/features/video/VideoError.tsx';
import { VideoErrorBoundary } from '@/features/video/VideoErrorBoundary.tsx';
import { VideoPlayer } from '@/features/video/VideoPlayer.tsx';

interface LabVideoProps {
  lab: Lab;
  onEnded(): void;
  onManualWatched(): void;
}

export function LabVideo({ lab, onEnded, onManualWatched }: LabVideoProps) {
  return (
    <VideoErrorBoundary
      fallback={(reset) => (
        <VideoError youtubeId={lab.video.youtubeId} onRetry={reset} onManualWatched={onManualWatched} />
      )}
    >
      <VideoPlayer
        youtubeId={lab.video.youtubeId}
        labTitle={lab.titulo}
        onEnded={onEnded}
        onManualWatched={onManualWatched}
      />
    </VideoErrorBoundary>
  );
}
