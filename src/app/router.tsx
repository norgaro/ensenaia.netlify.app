// Rutas de la app (docs/arquitectura.md §3). Enrutador "de datos" de React Router.
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { ComingSoonPage } from '@/features/catalog/ComingSoonPage.tsx';
import { IntroSectionPage } from '@/features/intro/IntroSectionPage.tsx';
import { NotFoundPage } from '@/features/not-found/NotFoundPage.tsx';
import { WelcomePage } from '@/features/welcome/WelcomePage.tsx';
import { AppLayout } from './AppLayout.tsx';
import { RouteErrorScreen } from './RouteErrorScreen.tsx';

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
          { path: 'laboratorios', element: <ComingSoonPage /> },
          { path: '*', element: <NotFoundPage variant="general" /> },
        ],
      },
    ],
  },
];

export function createAppRouter() {
  return createBrowserRouter(routes);
}
