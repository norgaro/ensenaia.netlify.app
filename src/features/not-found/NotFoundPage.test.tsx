// P8 — Página no encontrada (HU-03-CA3).
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it } from 'vitest';
import interfaz from '@content/interfaz.json';
import { ContentProvider } from '@/content/ContentProvider.tsx';
import { realContent, renderApp } from '@/test/renderApp.tsx';
import { NotFoundPage } from './NotFoundPage.tsx';

const { noEncontrada } = interfaz;

describe('P8 Página no encontrada', () => {
  it('una dirección inexistente muestra el mensaje amable con «Ir al inicio» y «Ver los laboratorios»', async () => {
    renderApp('/hola');
    expect(screen.getByRole('heading', { level: 1, name: noEncontrada.general.titulo })).toBeInTheDocument();
    expect(screen.getByText(noEncontrada.general.texto)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: noEncontrada.general.botonPrincipal })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: noEncontrada.general.botonSecundario })).toHaveAttribute(
      'href',
      '/laboratorios',
    );
    await waitFor(() => expect(document.title).toBe(interfaz.comun.tituloPagina.noEncontrada));
  });

  it('también responde a direcciones de varios niveles', () => {
    renderApp('/una/direccion/inventada');
    expect(screen.getByRole('heading', { level: 1, name: noEncontrada.general.titulo })).toBeInTheDocument();
  });

  it('«Ir al inicio» vuelve a la bienvenida', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/hola');
    await user.click(screen.getByRole('link', { name: noEncontrada.general.botonPrincipal }));
    expect(router.state.location.pathname).toBe('/');
  });

  it('la variante «laboratorio» tiene sus textos y destinos', () => {
    const router = createMemoryRouter([{ path: '*', element: <NotFoundPage variant="laboratorio" /> }]);
    render(
      <ContentProvider content={realContent()}>
        <RouterProvider router={router} />
      </ContentProvider>,
    );
    expect(screen.getByRole('heading', { level: 1, name: noEncontrada.laboratorio.titulo })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: noEncontrada.laboratorio.botonPrincipal })).toHaveAttribute(
      'href',
      '/laboratorios',
    );
    expect(screen.getByRole('link', { name: noEncontrada.laboratorio.botonSecundario })).toHaveAttribute('href', '/');
  });
});
