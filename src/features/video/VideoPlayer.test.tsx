// Reproductor con el doble FakeVideoAdapter: carga, listo, error, tiempo máximo, reintento,
// conexión y límite de errores (HU-05-CA1, CA2, CA5, CA6, CA8).
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import interfaz from '@content/interfaz.json';
import { ContentProvider } from '@/content/ContentProvider.tsx';
import { FakeVideoAdapter } from '@/test/fakeVideoAdapter.ts';
import { realContent } from '@/test/renderApp.tsx';
import { VIDEO_LOAD_TIMEOUT_MS } from './videoAdapter.ts';
import { VideoAdapterProvider } from './VideoAdapterContext.tsx';
import { VideoPlayer } from './VideoPlayer.tsx';
import { VideoError } from './VideoError.tsx';
import { VideoErrorBoundary } from './VideoErrorBoundary.tsx';

const { video } = interfaz;
const TITLE = 'Editar una foto con IA';

afterEach(() => {
  vi.useRealTimers();
});

function setup() {
  const adapter = new FakeVideoAdapter();
  const onEnded = vi.fn();
  const onManualWatched = vi.fn();
  render(
    <ContentProvider content={realContent()}>
      <VideoAdapterProvider value={adapter}>
        <VideoPlayer youtubeId="HrKwGN-9W20" labTitle={TITLE} onEnded={onEnded} onManualWatched={onManualWatched} />
      </VideoAdapterProvider>
    </ContentProvider>,
  );
  return { adapter, onEnded, onManualWatched };
}

function setOnline(online: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  });
}

describe('VideoPlayer', () => {
  it('HU-05-CA1/CA2: iframe nocookie con título accesible, pantalla completa y sin autoplay', () => {
    setup();
    const iframe = screen.getByTitle(`Video del laboratorio: ${TITLE}`);
    expect(iframe.getAttribute('src')).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/HrKwGN-9W20\?/);
    expect(iframe.getAttribute('src')).not.toMatch(/autoplay|controls=0|loop/);
    expect(iframe).toHaveAttribute('allowfullscreen');
    expect(screen.getByText(video.cargando)).toBeInTheDocument();
  });

  it('HU-05-CA6: al cargar bien se quita «Cargando» y «Ya lo vi» no existe', () => {
    const { adapter } = setup();
    act(() => adapter.ready());
    expect(screen.queryByText(video.cargando)).toBeNull();
    expect(screen.queryByRole('button', { name: video.error.botonYaLoVi })).toBeNull();
  });

  it('avisa cuando el video termina', () => {
    const { adapter, onEnded } = setup();
    act(() => {
      adapter.ready();
      adapter.end();
    });
    expect(onEnded).toHaveBeenCalledTimes(1);
  });

  it('HU-05-CA5: error del reproductor → mensaje y tres botones; «Ya lo vi» avisa', async () => {
    const user = userEvent.setup();
    const { adapter, onManualWatched } = setup();
    act(() => adapter.fail(150));
    expect(screen.getByRole('alert')).toHaveTextContent(video.error.titulo);
    expect(screen.getByRole('button', { name: video.error.botonReintentar })).toBeInTheDocument();
    const external = screen.getByRole('link', { name: new RegExp(video.error.botonYouTube) });
    expect(external).toHaveAttribute('href', 'https://www.youtube.com/shorts/HrKwGN-9W20');
    expect(external).toHaveAttribute('target', '_blank');
    expect(external).toHaveTextContent(video.error.avisoPestanaNueva);
    const manual = screen.getByRole('button', { name: video.error.botonYaLoVi });
    expect(manual).toHaveAccessibleDescription(video.error.ayudaYaLoVi);
    expect(screen.queryByTitle(`Video del laboratorio: ${TITLE}`)).toBeNull();
    await user.click(manual);
    expect(onManualWatched).toHaveBeenCalledTimes(1);
  });

  it('HU-05-CA6: si «Probar de nuevo» logra cargar, «Ya lo vi» desaparece', async () => {
    const user = userEvent.setup();
    const { adapter } = setup();
    act(() => adapter.fail());
    await user.click(screen.getByRole('button', { name: video.error.botonReintentar }));
    expect(screen.getByText(video.cargando)).toBeInTheDocument();
    expect(adapter.attachments).toHaveLength(2);
    act(() => adapter.ready());
    expect(screen.queryByRole('button', { name: video.error.botonYaLoVi })).toBeNull();
    expect(screen.getByTitle(`Video del laboratorio: ${TITLE}`)).toBeInTheDocument();
  });

  it('HU-05-CA5: si no está listo en 10 s pasa a error', () => {
    vi.useFakeTimers();
    setup();
    act(() => {
      vi.advanceTimersByTime(VIDEO_LOAD_TIMEOUT_MS - 1);
    });
    expect(screen.queryByRole('alert')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('button', { name: video.error.botonYaLoVi })).toBeInTheDocument();
  });

  it('si ya estaba listo, el tiempo máximo no lo pasa a error', () => {
    vi.useFakeTimers();
    const { adapter } = setup();
    act(() => adapter.ready());
    act(() => {
      vi.advanceTimersByTime(VIDEO_LOAD_TIMEOUT_MS * 2);
    });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('HU-05-CA8: sin conexión muestra el error con «Ya lo vi» y al volver reintenta solo', () => {
    const { adapter } = setup();
    setOnline(false);
    expect(screen.getByRole('button', { name: video.error.botonYaLoVi })).toBeInTheDocument();
    expect(adapter.attachments.every((item) => item.detached)).toBe(true);
    setOnline(true);
    expect(screen.getByText(video.cargando)).toBeInTheDocument();
    expect(adapter.attachments).toHaveLength(2);
    act(() => adapter.ready());
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('si se corta la conexión con el video ya cargado, el reproductor sigue', () => {
    const { adapter } = setup();
    act(() => adapter.ready());
    setOnline(false);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('VideoErrorBoundary', () => {
  function Broken(): never {
    throw new Error('falla de prueba');
  }

  it('si el reproductor se rompe muestra el estado de error y «Probar de nuevo» reintenta', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const user = userEvent.setup();
    let shouldFail = true;
    function MaybeBroken() {
      return shouldFail ? <Broken /> : <p>reproductor</p>;
    }
    render(
      <ContentProvider content={realContent()}>
        <VideoErrorBoundary fallback={(reset) => <VideoError youtubeId="HrKwGN-9W20" onRetry={reset} />}>
          <MaybeBroken />
        </VideoErrorBoundary>
      </ContentProvider>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(video.error.titulo);
    shouldFail = false;
    await user.click(screen.getByRole('button', { name: video.error.botonReintentar }));
    expect(screen.getByText('reproductor')).toBeInTheDocument();
  });
});
