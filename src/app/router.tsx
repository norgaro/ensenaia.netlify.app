// Rutas de la app (docs/arquitectura.md §3). Enrutador "de datos" de React Router.
import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { CatalogSkeleton } from '@/features/catalog/CatalogSkeleton.tsx';
import { IntroSectionPage } from '@/features/intro/IntroSectionPage.tsx';
import { NotFoundPage } from '@/features/not-found/NotFoundPage.tsx';
import { WelcomePage } from '@/features/welcome/WelcomePage.tsx';
import { AppLayout } from './AppLayout.tsx';
import { RouteErrorScreen } from './RouteErrorScreen.tsx';

// Laboratorios, laboratorio, examen y planes se cargan en diferido: la primera pantalla queda más liviana.
// Mientras cargan: 3 tarjetas esqueleto (catálogo, HU-04-CA5) o «Cargando…» (marco común).
const CatalogPage = lazy(() => import('@/features/catalog/CatalogPage.tsx').then((m) => ({ default: m.CatalogPage })));
const LabPage = lazy(() => import('@/features/lab/LabPage.tsx').then((m) => ({ default: m.LabPage })));
const PlansPage = lazy(() => import('@/features/plans/PlansPage.tsx').then((m) => ({ default: m.PlansPage })));
const ExamComingSoonPage = lazy(() =>
  import('@/features/lab/ExamComingSoonPage.tsx').then((m) => ({ default: m.ExamComingSoonPage })),
);

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    // Si falla el propio marco, P9 se muestra sola.
    errorElement: <RouteErrorScreen standalone />,
    children: [
      {
        // Si falla una pantalla, P9 se muestra dentro del marco (con navegación y pie).
        errorElement: <RouteErrorScreen />,
        children: [
          { index: true, element: <WelcomePage /> },
          // /introduccion reemplaza el historial: no deja una entrada extra (HU-03-CA2).
          { path: 'introduccion', element: <Navigate to="/introduccion/1" replace /> },
          { path: 'introduccion/:seccion', element: <IntroSectionPage /> },
          {
            path: 'laboratorios',
            element: (
              <Suspense fallback={<CatalogSkeleton />}>
                <CatalogPage />
              </Suspense>
            ),
          },
          { path: 'laboratorios/:labId', element: <LabPage /> },
          { path: 'laboratorios/:labId/examen', element: <ExamComingSoonPage /> },
          { path: 'planes', element: <PlansPage /> },
          { path: '*', element: <NotFoundPage variant="general" /> },
        ],
      },
    ],
  },
];

export function createAppRouter() {
  return createBrowserRouter(routes);
}
