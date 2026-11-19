// Ayudas de test: monta la app con un router en memoria y el contenido real (o modificado).
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router';
import { routes } from '@/app/router.tsx';
import { ContentProvider, type AppContent } from '@/content/ContentProvider.tsx';
import { loadContent } from '@/content/loadContent.ts';

/** Contenido real de content/, validado. Falla si el contenido no es válido. */
export function realContent(): AppContent {
  const loaded = loadContent();
  if (loaded.interfaz === null || loaded.bienvenida === null || loaded.introduccion === null) {
    throw new Error('El contenido de content/ no es válido; corré npm run validate:content.');
  }
  return { interfaz: loaded.interfaz, bienvenida: loaded.bienvenida, introduccion: loaded.introduccion };
}

interface RenderAppOptions {
  content?: Partial<AppContent>;
  routes?: RouteObject[];
}

/** Monta la app completa en la dirección indicada. */
export function renderApp(path: string | string[], options: RenderAppOptions = {}) {
  const content = { ...realContent(), ...options.content };
  const router = createMemoryRouter(options.routes ?? routes, {
    initialEntries: Array.isArray(path) ? path : [path],
  });
  const result = render(
    <ContentProvider content={content}>
      <RouterProvider router={router} />
    </ContentProvider>,
  );
  return { ...result, router, content };
}
