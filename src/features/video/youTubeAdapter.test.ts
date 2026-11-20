// Adaptador real de YouTube con una API IFrame falsa (window.YT) y la carga del script (§5, ADR-08).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadYouTubeApi, resetYouTubeApiForTests, YOUTUBE_API_URL } from './loadYouTubeApi.ts';
import { canShowManualWatched } from './videoAdapter.ts';
import { buildEmbedUrl, buildWatchUrl, isNearEnd, youTubeAdapter } from './youTubeAdapter.ts';
import type { YTNamespace, YTPlayerOptions } from './youTubeTypes.ts';

const STATE = { ENDED: 0, PLAYING: 1, PAUSED: 2 };

/** API falsa: guarda las opciones del último reproductor creado. */
function installFakeYT() {
  const player = { time: 0, duration: 60, getCurrentTime: () => player.time, getDuration: () => player.duration };
  const created: YTPlayerOptions[] = [];
  const api: YTNamespace = {
    Player: class {
      constructor(_iframe: HTMLIFrameElement, options: YTPlayerOptions) {
        created.push(options);
        return player as never;
      }
    } as unknown as YTNamespace['Player'],
    PlayerState: { ENDED: STATE.ENDED, PLAYING: STATE.PLAYING },
  };
  window.YT = api;
  return { player, created, emit: () => created[created.length - 1]!.events };
}

beforeEach(() => {
  resetYouTubeApiForTests();
  delete window.YT;
  delete window.onYouTubeIframeAPIReady;
  document.head.querySelectorAll('script').forEach((script) => script.remove());
});

afterEach(() => {
  vi.useRealTimers();
});

describe('direcciones y reglas puras', () => {
  it('HU-05-CA1/CA2: youtube-nocookie con API, sin autoplay, loop ni controles ocultos', () => {
    const url = new URL(buildEmbedUrl('HrKwGN-9W20', 'http://localhost:4173'));
    expect(url.origin).toBe('https://www.youtube-nocookie.com');
    expect(url.pathname).toBe('/embed/HrKwGN-9W20');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      enablejsapi: '1',
      playsinline: '1',
      rel: '0',
      hl: 'es',
      origin: 'http://localhost:4173',
    });
  });

  it('«Verlo en YouTube» apunta al Short', () => {
    expect(buildWatchUrl('lg-rAtJiFx0')).toBe('https://www.youtube.com/shorts/lg-rAtJiFx0');
  });

  it('red de seguridad: terminado si queda 1 s o menos', () => {
    expect(isNearEnd(58.9, 60)).toBe(false);
    expect(isNearEnd(59, 60)).toBe(true);
    expect(isNearEnd(60, 60)).toBe(true);
    expect(isNearEnd(0, 0)).toBe(false);
  });

  it('D-10: «Ya lo vi» solo en el estado de error', () => {
    expect(canShowManualWatched('error')).toBe(true);
    expect(canShowManualWatched('loading')).toBe(false);
    expect(canShowManualWatched('ready')).toBe(false);
  });
});

describe('youTubeAdapter', () => {
  const iframe = () => document.createElement('iframe');

  it('avisa listo y terminado (ENDED)', async () => {
    const yt = installFakeYT();
    const events = { onReady: vi.fn(), onEnded: vi.fn(), onError: vi.fn() };
    youTubeAdapter.attach(iframe(), events);
    await vi.waitFor(() => expect(yt.created).toHaveLength(1));
    yt.emit().onReady?.({ target: yt.player });
    expect(events.onReady).toHaveBeenCalledTimes(1);
    yt.emit().onStateChange?.({ data: STATE.ENDED, target: yt.player });
    expect(events.onEnded).toHaveBeenCalledTimes(1);
  });

  it('red de seguridad: mientras reproduce, termina si quedan ≤ 1 s aunque no llegue ENDED', async () => {
    const yt = installFakeYT();
    const events = { onReady: vi.fn(), onEnded: vi.fn(), onError: vi.fn() };
    youTubeAdapter.attach(iframe(), events);
    await vi.waitFor(() => expect(yt.created).toHaveLength(1));
    vi.useFakeTimers();
    yt.emit().onStateChange?.({ data: STATE.PLAYING, target: yt.player });
    yt.player.time = 30;
    vi.advanceTimersByTime(1000);
    expect(events.onEnded).not.toHaveBeenCalled();
    yt.player.time = 59.5;
    vi.advanceTimersByTime(1000);
    expect(events.onEnded).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(3000);
    expect(events.onEnded).toHaveBeenCalledTimes(1);
  });

  it('en pausa no consulta el tiempo', async () => {
    const yt = installFakeYT();
    const events = { onReady: vi.fn(), onEnded: vi.fn(), onError: vi.fn() };
    youTubeAdapter.attach(iframe(), events);
    await vi.waitFor(() => expect(yt.created).toHaveLength(1));
    vi.useFakeTimers();
    yt.emit().onStateChange?.({ data: STATE.PLAYING, target: yt.player });
    yt.emit().onStateChange?.({ data: STATE.PAUSED, target: yt.player });
    yt.player.time = 60;
    vi.advanceTimersByTime(2000);
    expect(events.onEnded).not.toHaveBeenCalled();
  });

  it('transmite los errores del reproductor (p. ej. 150: no se permite incrustar)', async () => {
    const yt = installFakeYT();
    const events = { onReady: vi.fn(), onEnded: vi.fn(), onError: vi.fn() };
    youTubeAdapter.attach(iframe(), events);
    await vi.waitFor(() => expect(yt.created).toHaveLength(1));
    yt.emit().onError?.({ data: 150, target: yt.player });
    expect(events.onError).toHaveBeenCalledWith(150);
  });

  it('después de soltarlo no avisa nada', async () => {
    const yt = installFakeYT();
    const events = { onReady: vi.fn(), onEnded: vi.fn(), onError: vi.fn() };
    const handle = youTubeAdapter.attach(iframe(), events);
    await vi.waitFor(() => expect(yt.created).toHaveLength(1));
    handle.detach();
    yt.emit().onReady?.({ target: yt.player });
    yt.emit().onStateChange?.({ data: STATE.ENDED, target: yt.player });
    expect(events.onReady).not.toHaveBeenCalled();
    expect(events.onEnded).not.toHaveBeenCalled();
  });

  it('si la API no carga, avisa error sin código', async () => {
    const events = { onReady: vi.fn(), onEnded: vi.fn(), onError: vi.fn() };
    youTubeAdapter.attach(iframe(), events);
    const script = document.head.querySelector<HTMLScriptElement>(`script[src="${YOUTUBE_API_URL}"]`);
    script?.dispatchEvent(new Event('error'));
    await vi.waitFor(() => expect(events.onError).toHaveBeenCalledWith(null));
  });
});

describe('loadYouTubeApi', () => {
  it('inserta el script una sola vez y resuelve al estar lista la API', async () => {
    const first = loadYouTubeApi();
    const second = loadYouTubeApi();
    expect(second).toBe(first);
    expect(document.head.querySelectorAll(`script[src="${YOUTUBE_API_URL}"]`)).toHaveLength(1);
    installFakeYT();
    window.onYouTubeIframeAPIReady?.();
    await expect(first).resolves.toBe(window.YT);
  });

  it('si ya está cargada, no inserta nada', async () => {
    installFakeYT();
    await expect(loadYouTubeApi()).resolves.toBe(window.YT);
    expect(document.head.querySelectorAll('script')).toHaveLength(0);
  });

  it('si tarda más del tiempo máximo, falla y un nuevo intento vuelve a insertar el script', async () => {
    vi.useFakeTimers();
    const attempt = loadYouTubeApi(10_000);
    vi.advanceTimersByTime(10_000);
    await expect(attempt).rejects.toThrow();
    expect(document.head.querySelectorAll('script')).toHaveLength(0);
    void loadYouTubeApi(10_000).catch(() => undefined);
    expect(document.head.querySelectorAll(`script[src="${YOUTUBE_API_URL}"]`)).toHaveLength(1);
  });

  it('si el script falla, la promesa se rechaza', async () => {
    const attempt = loadYouTubeApi();
    document.head.querySelector('script')?.dispatchEvent(new Event('error'));
    await expect(attempt).rejects.toThrow();
  });
});
