// P1 — Bienvenida (HU-01).
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import bienvenida from '@content/bienvenida.json';
import interfaz from '@content/interfaz.json';
import { renderApp } from '@/test/renderApp.tsx';

describe('P1 Bienvenida', () => {
  it('HU-01-CA1: muestra el saludo, la presentación breve y la descripción desde el contenido', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { level: 1, name: bienvenida.titulo })).toBeInTheDocument();
    expect(screen.getByText(bienvenida.introCorta)).toBeInTheDocument();
    for (const part of bienvenida.descripcion) {
      expect(screen.getByRole('heading', { level: 2, name: part.subtitulo })).toBeInTheDocument();
    }
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('HU-01-CA3: las dos opciones aparecen antes de la descripción larga', () => {
    renderApp('/');
    const main = within(screen.getByRole('main'));
    const intro = main.getByRole('link', { name: new RegExp(bienvenida.opciones.introduccion.titulo) });
    const labs = main.getByRole('link', { name: new RegExp(bienvenida.opciones.laboratorios.titulo) });
    const firstSubtitle = screen.getByRole('heading', { level: 2, name: bienvenida.descripcion[0]?.subtitulo });
    // DOCUMENT_POSITION_FOLLOWING = 4: el subtítulo va después de las tarjetas.
    expect(intro.compareDocumentPosition(firstSubtitle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(labs.compareDocumentPosition(firstSubtitle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // El nombre accesible incluye la línea de apoyo.
    expect(intro).toHaveAccessibleName(
      `${bienvenida.opciones.introduccion.titulo} ${bienvenida.opciones.introduccion.apoyo}`,
    );
  });

  it('HU-01-CA4: «Introducción a la IA» lleva a /introduccion/1', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/');
    await user.click(screen.getByRole('link', { name: new RegExp(bienvenida.opciones.introduccion.apoyo) }));
    expect(router.state.location.pathname).toBe('/introduccion/1');
  });

  it('HU-01-CA4: «Laboratorios de capacitación» lleva a /laboratorios', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/');
    await user.click(screen.getByRole('link', { name: new RegExp(bienvenida.opciones.laboratorios.apoyo) }));
    expect(router.state.location.pathname).toBe('/laboratorios');
  });

  it('dibuja las listas de la descripción (viñetas y pasos) con negrita', () => {
    const { container } = renderApp('/');
    const main = within(screen.getByRole('main'));
    expect(main.getAllByRole('list').length).toBeGreaterThanOrEqual(2);
    expect(container.querySelector('main ol')).not.toBeNull();
    expect(container.querySelector('main strong')).not.toBeNull();
  });

  it('cambia el título de la pestaña', async () => {
    renderApp('/');
    await waitFor(() => expect(document.title).toBe(interfaz.comun.tituloPagina.bienvenida));
  });

  it('HU-01-CA7: si el contenido falla, avisa con «Probar de nuevo» y las dos opciones siguen disponibles', () => {
    renderApp('/', { content: { bienvenida: null } });
    expect(screen.getByRole('alert')).toHaveTextContent(interfaz.estado.errorContenido.texto);
    expect(screen.getByRole('button', { name: interfaz.estado.errorContenido.botonReintentar })).toBeInTheDocument();
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('link', { name: interfaz.comun.nav.introduccion })).toHaveAttribute('href', '/introduccion/1');
    expect(main.getByRole('link', { name: interfaz.comun.nav.laboratorios })).toHaveAttribute('href', '/laboratorios');
  });

  it('HU-01-CA8: muestra el pie de página D-11', () => {
    renderApp('/');
    expect(screen.getByRole('contentinfo')).toHaveTextContent(interfaz.comun.pie);
  });
});
