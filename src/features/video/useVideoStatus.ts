// Estado del video (cargando / listo / error), reintentos y conexión (docs/arquitectura.md §5.4).
import { useEffect, useRef, useState, type RefObject } from 'react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus.ts';
import { useVideoAdapter } from './VideoAdapterContext.tsx';
import { VIDEO_LOAD_TIMEOUT_MS, type VideoStatus } from './videoAdapter.ts';

interface UseVideoStatusResult {
  status: VideoStatus;
  /** Cambia en cada intento: sirve de `key` para que el <iframe> se cree de nuevo. */
  attempt: number;
  /** «Probar de nuevo». */
  retry(): void;
  iframeRef: RefObject<HTMLIFrameElement>;
}

export function useVideoStatus(onEnded: () => void): UseVideoStatusResult {
  const adapter = useVideoAdapter();
  const online = useOnlineStatus();
  const [status, setStatus] = useState<VideoStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [wasOnline, setWasOnline] = useState(online);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onEndedRef = useRef(onEnded);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  // Al volver la conexión, si el video no estaba listo, se reintenta solo (HU-05-CA8).
  if (online !== wasOnline) {
    setWasOnline(online);
    if (online && status !== 'ready') {
      setStatus('loading');
      setAttempt((value) => value + 1);
    }
  }

  // Sin conexión, un video que todavía no cargó se muestra como error (con «Ya lo vi», D-10).
  const effectiveStatus: VideoStatus = !online && status !== 'ready' ? 'error' : status;
  const showFrame = effectiveStatus !== 'error';

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!showFrame || iframe === null) return undefined;
    const handle = adapter.attach(iframe, {
      onReady: () => setStatus('ready'),
      onEnded: () => onEndedRef.current(),
      onError: (code) => {
        if (import.meta.env.DEV) console.warn(`El reproductor de video informó un error (código ${String(code)}).`);
        setStatus('error');
      },
    });
    const timer = window.setTimeout(() => {
      setStatus((current) => (current === 'loading' ? 'error' : current));
    }, VIDEO_LOAD_TIMEOUT_MS);
    return () => {
      window.clearTimeout(timer);
      handle.detach();
    };
  }, [adapter, attempt, showFrame]);

  const retry = () => {
    setStatus('loading');
    setAttempt((value) => value + 1);
  };

  return { status: effectiveStatus, attempt, retry, iframeRef };
}
