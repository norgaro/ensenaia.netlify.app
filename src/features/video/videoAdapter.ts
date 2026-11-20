// Interfaz entre el componente de video y el proveedor (YouTube). Permite usar un doble en tests
// y, si algún día cambia el proveedor, reemplazar solo esta pieza (docs/arquitectura.md §5.1, ADR-08).

/** Los tres eventos que la app necesita del reproductor. */
export interface VideoPlayerEvents {
  /** El reproductor está listo para usarse. */
  onReady(): void;
  /** El video llegó al final (señal principal o red de seguridad). Puede llamarse más de una vez. */
  onEnded(): void;
  /** No se pudo cargar el reproductor o el video. `code` es el código del proveedor, si lo hay. */
  onError(code: number | null): void;
}

export interface VideoPlayerHandle {
  /** Deja de escuchar al reproductor (al desmontar o al reintentar). */
  detach(): void;
}

export interface VideoPlayerAdapter {
  /** Conecta el reproductor con el <iframe> ya insertado en la página. */
  attach(iframe: HTMLIFrameElement, events: VideoPlayerEvents): VideoPlayerHandle;
}

/** Tiempo máximo para que el reproductor quede listo (docs/ux.md §6.2). */
export const VIDEO_LOAD_TIMEOUT_MS = 10_000;

/** Estado del video en pantalla. */
export type VideoStatus = 'loading' | 'ready' | 'error';

/** «Ya lo vi» se muestra solo si el video no cargó (D-10, arquitectura §5.4). */
export function canShowManualWatched(status: VideoStatus): boolean {
  return status === 'error';
}
