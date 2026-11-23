// P9 — Error inesperado (HU-03-CA6).
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RouteObject } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import interfaz from '@content/interfaz.json';
import { reloadPage } from '@/lib/reloadPage.ts';
import { renderApp } from '@/test/renderApp.tsx';
import { AppLayout } from './AppLayout.tsx';
import { RouteErrorScreen } from './RouteErrorScreen.tsx';

// «Probar de nuevo» recarga la página: en tests se reemplaza por un doble.
vi.mock('@/lib/reloadPage.ts', () => ({ reloadPage: vi.fn() }));

const TECHNICAL_DETAIL = 'TypeError: detalle técnico que la persona no debe ver';

function Broken(): never {
  throw new Error(TECHNICAL_DETAIL);
}

const routesWithBrokenPage: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteErrorScreen standalone />,
    children: [{ errorElement: <RouteErrorScreen />, children: [{ path: 'roto', element: <Broken /> }] }],
  },
];

const routesWithBrokenLayout: RouteObject[] = [
  { path: '/', element: <Broken />, errorElement: <RouteErrorScreen standalone /> },
];

/** Evita que jsdom imprima el error provocado a propósito. */
function silenceUncaught(event: ErrorEvent) {
  event.preventDefault();
}

beforeEach(() => {
  // React y React Router informan el error en la consola: se silencia en estos tests.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  window.addEventListener('error', silenceUncaught);
});

afterEach(() => {
  window.removeEventListener('error', silenceUncaught);
  vi.restoreAllMocks();
});

describe('P9 Error inesperado', () => {
  it('si falla una pantalla, se ve «Algo no salió bien» dentro del marco, sin detalles técnicos', async () => {
    renderApp('/roto', { routes: routesWithBrokenPage });
    expect(screen.getByRole('heading', { level: 1, name: interfaz.errorInesperado.titulo })).toBeInTheDocument();
    expect(screen.getByText(interfaz.errorInesperado.texto)).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(TECHNICAL_DETAIL))).toBeNull();
    // La navegación y el pie siguen disponibles.
    expect(screen.getByRole('navigation', { name: interfaz.comun.nav.etiqueta })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(interfaz.comun.tituloPagina.error));
  });

  it('ofrece «Volver al inicio» y «Probar de nuevo» (recarga la página)', async () => {
    const user = userEvent.setup();
    const reloadSpy = vi.mocked(reloadPage);
    reloadSpy.mockClear();
    renderApp('/roto', { routes: routesWithBrokenPage });
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('link', { name: interfaz.errorInesperado.botonPrincipal })).toHaveAttribute('href', '/');
    await user.click(main.getByRole('button', { name: interfaz.errorInesperado.botonSecundario }));
    expect(reloadSpy).toHaveBeenCalledTimes(1);
  });

  it('si falla el propio marco, la pantalla se muestra sola con su <main>', () => {
    renderApp('/', { routes: routesWithBrokenLayout });
    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { level: 1, name: interfaz.errorInesperado.titulo })).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(TECHNICAL_DETAIL))).toBeNull();
  });

  it('HU-13-CA8: al entrar por dirección el foco va al título, dentro o fuera del marco', async () => {
    const first = renderApp('/roto', { routes: routesWithBrokenPage });
    const heading = await screen.findByRole('heading', { level: 1, name: interfaz.errorInesperado.titulo });
    await waitFor(() => expect(heading).toHaveFocus());
    first.unmount();
    renderApp('/', { routes: routesWithBrokenLayout });
    const standaloneHeading = screen.getByRole('heading', { level: 1, name: interfaz.errorInesperado.titulo });
    await waitFor(() => expect(standaloneHeading).toHaveFocus());
  });
});
