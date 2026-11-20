// Marco común (HU-03): navegación, pie, teclado y foco al cambiar de pantalla.
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import interfaz from '@content/interfaz.json';
import { renderApp } from '@/test/renderApp.tsx';

const { comun } = interfaz;

function mainNav() {
  return screen.getByRole('navigation', { name: comun.nav.etiqueta });
}

describe('Marco de página', () => {
  it.each(['/', '/introduccion/2', '/laboratorios', '/no-existe'])(
    'HU-03-CA1/CA8: en %s hay nombre de la app, navegación con «Inicio» y pie de página',
    (path) => {
      renderApp(path);
      expect(screen.getByRole('banner')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: comun.nombreApp })).toHaveAttribute('href', '/');
      expect(within(mainNav()).getByRole('link', { name: comun.nav.inicio })).toHaveAttribute('href', '/');
      expect(screen.getByRole('main')).toHaveAttribute('id', 'contenido');
      expect(screen.getByRole('contentinfo')).toHaveTextContent(comun.pie);
    },
  );

  it.each([
    ['/', comun.nav.inicio],
    ['/introduccion/3', comun.nav.introduccion],
    ['/laboratorios', comun.nav.laboratorios],
  ])('HU-03-CA8: en %s la pestaña «%s» está marcada como actual', (path, label) => {
    renderApp(path);
    const links = within(mainNav()).getAllByRole('link');
    const current = links.filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent(label);
  });

  it('la pestaña de la introducción tiene texto corto (celular) y largo (escritorio)', () => {
    renderApp('/');
    const link = within(mainNav()).getByRole('link', { name: new RegExp(comun.nav.introduccion) });
    expect(link).toHaveTextContent(comun.nav.introduccionCorto);
    expect(link).toHaveAttribute('href', '/introduccion');
  });

  it('HU-03-CA4: el orden con Tab es saltar → navegación → contenido → pie', async () => {
    const user = userEvent.setup();
    renderApp('/laboratorios');
    await screen.findByRole('heading', { level: 1, name: interfaz.laboratorios.titulo });
    await user.tab();
    expect(screen.getByRole('link', { name: comun.saltarAlContenido })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('link', { name: comun.nombreApp })).toHaveFocus();
    await user.tab();
    expect(within(mainNav()).getByRole('link', { name: comun.nav.inicio })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(within(mainNav()).getByRole('link', { name: comun.nav.laboratorios })).toHaveFocus();
    await user.tab();
    // Primer elemento del contenido: el enlace «← Volver al inicio».
    expect(within(screen.getByRole('main')).getAllByRole('link', { name: comun.volverAlInicio })[0]).toHaveFocus();
  });

  it('«Saltar al contenido» lleva el foco a <main>', async () => {
    const user = userEvent.setup();
    renderApp('/');
    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('HU-03-CA9: al cambiar de pantalla la vista sube, el h1 recibe el foco y cambia el título', async () => {
    const user = userEvent.setup();
    const scrollTo = vi.mocked(window.scrollTo);
    scrollTo.mockClear();
    renderApp('/');
    // En la primera carga no se mueve el foco.
    expect(scrollTo).not.toHaveBeenCalled();
    await user.click(within(mainNav()).getByRole('link', { name: comun.nav.laboratorios }));
    // El catálogo se carga en diferido: el foco llega al h1 cuando aparece.
    const heading = await screen.findByRole('heading', { level: 1, name: interfaz.laboratorios.titulo });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    await waitFor(() => expect(document.title).toBe(comun.tituloPagina.laboratorios));
  });

  it('HU-03-CA1: el nombre de la app vuelve al inicio desde cualquier pantalla', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/introduccion/4');
    await user.click(screen.getByRole('link', { name: comun.nombreApp }));
    expect(router.state.location.pathname).toBe('/');
  });
});
