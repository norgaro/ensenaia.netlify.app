// Ayudas de test: monta la app con un router en memoria, el contenido real (o modificado),
// un progreso con almacenamiento falso y un reproductor de video falso.
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router';
import { routes } from '@/app/router.tsx';
import { ExamAttemptProvider } from '@/features/exam/ExamAttemptContext.tsx';
import { ContentProvider, type AppContent } from '@/content/ContentProvider.tsx';
import { loadContent } from '@/content/loadContent.ts';
import { VideoAdapterProvider } from '@/features/video/VideoAdapterContext.tsx';
import type { VideoPlayerAdapter } from '@/features/video/videoAdapter.ts';
import type { RandomSource } from '@/lib/shuffle.ts';
import { ProgressProvider } from '@/progress/ProgressProvider.tsx';
import { createProgressStore, type ProgressStore } from '@/progress/progressStore.ts';
import { FakeStorage } from './fakeStorage.ts';
import { FakeVideoAdapter } from './fakeVideoAdapter.ts';

/** Contenido real de content/, validado. Falla si el contenido no es válido. */
export function realContent(): AppContent {
  const loaded = loadContent();
  const { interfaz, bienvenida, introduccion, niveles, certificado, laboratorios } = loaded;
  if (
    interfaz === null ||
    bienvenida === null ||
    introduccion === null ||
    niveles === null ||
    certificado === null ||
    laboratorios === null
  ) {
    throw new Error('El contenido de content/ no es válido; corré npm run validate:content.');
  }
  return { interfaz, bienvenida, introduccion, niveles, certificado, laboratorios };
}

interface RenderAppOptions {
  content?: Partial<AppContent>;
  routes?: RouteObject[];
  /** Almacén del progreso (por defecto, uno nuevo con almacenamiento falso vacío). */
  progressStore?: ProgressStore;
  /** Reproductor de video (por defecto, el doble FakeVideoAdapter). */
  videoAdapter?: VideoPlayerAdapter;
  /** Generador aleatorio de la mezcla del examen (por defecto, Math.random). */
  random?: RandomSource;
  /** Estado de navegación de la primera entrada (p. ej. avisos tras una redirección). */
  state?: unknown;
}

/** Monta la app completa en la dirección indicada. */
export function renderApp(path: string | string[], options: RenderAppOptions = {}) {
  const content = { ...realContent(), ...options.content };
  const paths = Array.isArray(path) ? path : [path];
  const initialEntries =
    options.state === undefined ? paths : paths.map((pathname) => ({ pathname, state: options.state }));
  const router = createMemoryRouter(options.routes ?? routes, { initialEntries });
  const storage = new FakeStorage();
  const progressStore = options.progressStore ?? createProgressStore({ storage });
  const videoAdapter = options.videoAdapter ?? new FakeVideoAdapter();
  const result = render(
    <ContentProvider content={content}>
      <ProgressProvider store={progressStore}>
        <VideoAdapterProvider value={videoAdapter}>
          <ExamAttemptProvider random={options.random}>
            <RouterProvider router={router} />
          </ExamAttemptProvider>
        </VideoAdapterProvider>
      </ProgressProvider>
    </ContentProvider>,
  );
  return { ...result, router, content, progressStore, videoAdapter, storage };
}
