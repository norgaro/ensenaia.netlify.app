// Adaptador real: conecta el <iframe> de youtube-nocookie.com con la API IFrame de YouTube.
// Detecta el final por ENDED y, como red de seguridad, si quedan ≤ 1 s de video (§5.2, ADR-08).
import { loadYouTubeApi } from './loadYouTubeApi.ts';
import type { VideoPlayerAdapter } from './videoAdapter.ts';
import type { YTPlayer } from './youTubeTypes.ts';

/** Cada cuánto se consulta el tiempo restante mientras se reproduce. */
export const END_CHECK_INTERVAL_MS = 1000;
/** Segundos restantes a partir de los cuales el video se considera terminado. */
export const END_THRESHOLD_SECONDS = 1;

/** true si al video le queda 1 s o menos (red de seguridad). */
export function isNearEnd(currentTime: number, duration: number): boolean {
  return duration > 0 && duration - currentTime <= END_THRESHOLD_SECONDS;
}

/** Dirección del reproductor: modo de privacidad ampliada, API activada, sin autoplay ni loop. */
export function buildEmbedUrl(youtubeId: string, origin: string): string {
  const params = new URLSearchParams({ enablejsapi: '1', playsinline: '1', rel: '0', hl: 'es', origin });
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?${params.toString()}`;
}

/** Dirección para ver el Short en YouTube («Verlo en YouTube»). */
export function buildWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/shorts/${encodeURIComponent(youtubeId)}`;
}

export const youTubeAdapter: VideoPlayerAdapter = {
  attach(iframe, events) {
    let detached = false;
    let timer: number | undefined;

    const stopWatching = () => {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
    };

    const startWatching = (player: YTPlayer) => {
      stopWatching();
      timer = window.setInterval(() => {
        if (isNearEnd(player.getCurrentTime(), player.getDuration())) {
          stopWatching();
          events.onEnded();
        }
      }, END_CHECK_INTERVAL_MS);
    };

    loadYouTubeApi().then(
      (YT) => {
        if (detached) return;
        new YT.Player(iframe, {
          events: {
            onReady: () => {
              if (!detached) events.onReady();
            },
            onStateChange: (event) => {
              if (detached) return;
              if (event.data === YT.PlayerState.ENDED) {
                stopWatching();
                events.onEnded();
              } else if (event.data === YT.PlayerState.PLAYING) {
                startWatching(event.target);
              } else {
                stopWatching();
              }
            },
            onError: (event) => {
              if (detached) return;
              stopWatching();
              events.onError(event.data);
            },
          },
        });
      },
      () => {
        if (!detached) events.onError(null);
      },
    );

    return {
      detach() {
        // No se llama a player.destroy(): quitaría el <iframe> que maneja React.
        detached = true;
        stopWatching();
      },
    };
  },
};
