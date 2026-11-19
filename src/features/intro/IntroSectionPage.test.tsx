// P2 — Introducción a la IA (HU-02) y navegación entre secciones (HU-03-CA2).
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import interfaz from '@content/interfaz.json';
import introduccion from '@content/introduccion.json';
import { formatTemplate } from '@/content/format.ts';
import { renderApp } from '@/test/renderApp.tsx';

const total = introduccion.secciones.length;
const sections = introduccion.secciones;

function counterText(actual: number): string {
  return formatTemplate(introduccion.contador, { actual, total });
}

function sectionTitle(number: number): string {
  const section = sections[number - 1];
  if (section === undefined) throw new Error(`no existe la sección ${number}`);
  return section.titulo;
}

describe('P2 Introducción', () => {
  it('HU-03-CA2: /introduccion redirige a la sección 1 sin dejar una entrada extra en el historial', async () => {
    const { router } = renderApp(['/', '/introduccion']);
    await waitFor(() => expect(router.state.location.pathname).toBe('/introduccion/1'));
    expect(router.state.historyAction).toBe('REPLACE');
    await act(() => router.navigate(-1));
    expect(router.state.location.pathname).toBe('/');
  });

  it('HU-02-CA1/CA2: la sección 1 muestra contador, barra, título y no tiene «Anterior»', () => {
    renderApp('/introduccion/1');
    expect(within(screen.getByRole('main')).getByText(introduccion.rotulo)).toBeInTheDocument();
    expect(screen.getByText(counterText(1))).toBeInTheDocument();
    const bar = screen.getByRole('progressbar', { name: counterText(1) });
    expect(bar).toHaveAttribute('aria-valuenow', '1');
    expect(bar).toHaveAttribute('aria-valuemax', String(total));
    expect(screen.getByRole('heading', { level: 1, name: sectionTitle(1) })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: introduccion.botonAnterior })).toBeNull();
    expect(screen.getByRole('link', { name: introduccion.botonSiguiente })).toHaveAttribute('href', '/introduccion/2');
  });

  it('muestra el recuadro «Para recordar» de la sección', () => {
    renderApp('/introduccion/2');
    const box = screen.getByRole('region', { name: introduccion.paraRecordar });
    expect(box).toHaveTextContent(sections[1]?.paraRecordar.replaceAll('**', '') ?? '');
  });

  it('HU-02-CA2/CA6: «Siguiente» y «Anterior» cambian de sección, mueven el foco al título y lo anuncian', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/introduccion/1');

    await user.click(screen.getByRole('link', { name: introduccion.botonSiguiente }));
    expect(router.state.location.pathname).toBe('/introduccion/2');
    const title2 = screen.getByRole('heading', { level: 1, name: sectionTitle(2) });
    await waitFor(() => expect(title2).toHaveFocus());
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.getByText(counterText(2))).toBeInTheDocument();
    expect(
      screen.getByText(formatTemplate(introduccion.anuncioCambio, { actual: 2, total, tituloSeccion: sectionTitle(2) })),
    ).toHaveAttribute('aria-live', 'polite');
    await waitFor(() =>
      expect(document.title).toBe(formatTemplate(interfaz.comun.tituloPagina.introduccion, { tituloSeccion: sectionTitle(2) })),
    );

    await user.click(screen.getByRole('link', { name: introduccion.botonAnterior }));
    expect(router.state.location.pathname).toBe('/introduccion/1');
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: sectionTitle(1) })).toHaveFocus());
  });

  it('HU-03-CA2: «atrás» del navegador retrocede de sección', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/introduccion/1');
    await user.click(screen.getByRole('link', { name: introduccion.botonSiguiente }));
    await user.click(screen.getByRole('link', { name: introduccion.botonSiguiente }));
    expect(router.state.location.pathname).toBe('/introduccion/3');
    await act(() => router.navigate(-1));
    expect(router.state.location.pathname).toBe('/introduccion/2');
    expect(screen.getByRole('heading', { level: 1, name: sectionTitle(2) })).toBeInTheDocument();
  });

  it('HU-02-CA3: la última sección ofrece «Ir a los laboratorios» y «Anterior», sin «Siguiente»', async () => {
    const user = userEvent.setup();
    const { router } = renderApp(`/introduccion/${total}`);
    expect(screen.getByText(counterText(total))).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: introduccion.botonSiguiente })).toBeNull();
    expect(screen.getByRole('link', { name: introduccion.botonAnterior })).toHaveAttribute(
      'href',
      `/introduccion/${total - 1}`,
    );
    expect(screen.getByText(introduccion.terminaste)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: introduccion.botonIrALaboratorios }));
    expect(router.state.location.pathname).toBe('/laboratorios');
  });

  it('HU-02-CA2: el índice lateral marca la sección actual y las leídas', () => {
    renderApp('/introduccion/3');
    const index = screen.getByRole('navigation', { name: introduccion.indice.etiqueta });
    const links = within(index).getAllByRole('link');
    expect(links).toHaveLength(total);
    expect(links[2]).toHaveAttribute('aria-current', 'step');
    expect(links[0]).toHaveTextContent(introduccion.indice.leida);
    expect(links[1]).toHaveTextContent(introduccion.indice.leida);
    expect(links[3]).not.toHaveTextContent(introduccion.indice.leida);
    expect(links[4]).toHaveAttribute('href', `/introduccion/${total}`);
  });

  it.each(['/introduccion/9', '/introduccion/abc', '/introduccion/0'])(
    'HU-02-CA7: %s muestra la página no encontrada (variante sección)',
    (path) => {
      renderApp(path);
      expect(screen.getByRole('heading', { level: 1, name: interfaz.noEncontrada.seccion.titulo })).toBeInTheDocument();
      expect(screen.getByText(formatTemplate(interfaz.noEncontrada.seccion.texto, { total }))).toBeInTheDocument();
      expect(screen.getByRole('link', { name: interfaz.noEncontrada.seccion.botonPrincipal })).toHaveAttribute(
        'href',
        '/introduccion/1',
      );
      expect(screen.getByRole('link', { name: interfaz.noEncontrada.seccion.botonSecundario })).toHaveAttribute(
        'href',
        '/',
      );
    },
  );

  it('HU-02-CA8: si el contenido falla, avisa con «Probar de nuevo» e «Ir al inicio»', () => {
    renderApp('/introduccion/1', { content: { introduccion: null } });
    expect(screen.getByRole('heading', { level: 1, name: interfaz.estado.errorContenido.titulo })).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(interfaz.estado.errorContenido.texto);
    expect(screen.getByRole('button', { name: interfaz.estado.errorContenido.botonReintentar })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: interfaz.estado.errorContenido.botonInicio })).toHaveAttribute('href', '/');
  });

  it('si hubiera una sola sección, no muestra contador ni barra', () => {
    const single = { ...introduccion, secciones: introduccion.secciones.slice(0, 1) };
    renderApp('/introduccion/1', { content: { introduccion: single as never } });
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByRole('link', { name: introduccion.botonIrALaboratorios })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: introduccion.botonAnterior })).toBeNull();
  });

  it('«Volver al inicio» lleva a la bienvenida', () => {
    renderApp('/introduccion/2');
    expect(screen.getByRole('link', { name: interfaz.comun.volverAlInicio })).toHaveAttribute('href', '/');
  });
});
