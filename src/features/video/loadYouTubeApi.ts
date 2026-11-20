// Carga UNA sola vez el script de la API IFrame de YouTube (docs/arquitectura.md §5.1).
// Si falla o tarda más del tiempo máximo, la promesa se rechaza y un nuevo intento vuelve a empezar.
import { VIDEO_LOAD_TIMEOUT_MS } from './videoAdapter.ts';
import type { YTNamespace } from './youTubeTypes.ts';

export const YOUTUBE_API_URL = 'https://www.youtube.com/iframe_api';

let pending: Promise<YTNamespace> | null = null;

export function loadYouTubeApi(timeoutMs: number = VIDEO_LOAD_TIMEOUT_MS): Promise<YTNamespace> {
  const loaded = window.YT;
  if (loaded?.Player !== undefined) return Promise.resolve(loaded);
  if (pending !== null) return pending;

  const attempt = new Promise<YTNamespace>((resolve, reject) => {
    const script = document.createElement('script');

    const fail = (reason: string) => {
      window.clearTimeout(timer);
      script.remove();
      pending = null;
      reject(new Error(reason));
    };

    const timer = window.setTimeout(() => fail('La API de YouTube tardó demasiado en cargar.'), timeoutMs);

    // Cada intento reemplaza al anterior: un intento vencido no debe tocar al nuevo.
    window.onYouTubeIframeAPIReady = () => {
      const api = window.YT;
      if (api?.Player === undefined) {
        fail('La API de YouTube cargó sin el reproductor.');
        return;
      }
      window.clearTimeout(timer);
      resolve(api);
    };

    script.src = YOUTUBE_API_URL;
    script.async = true;
    script.onerror = () => fail('No se pudo descargar la API de YouTube.');
    document.head.append(script);
  });

  pending = attempt;
  return attempt;
}

/** Solo para tests: olvida la carga en curso. */
export function resetYouTubeApiForTests(): void {
  pending = null;
}
