// P10 provisoria — planes pagos «Próximamente» (D-15).
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import interfaz from '@content/interfaz.json';
import { renderApp } from '@/test/renderApp.tsx';

const { planes, comun } = interfaz;

describe('P10 Planes (provisoria)', () => {
  it('muestra el título, el texto y el título de pestaña', async () => {
    renderApp('/planes');
    expect(await screen.findByRole('heading', { level: 1, name: planes.titulo })).toBeInTheDocument();
    expect(screen.getByText(planes.texto)).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(comun.tituloPagina.planes));
  });

  it('se muestra dentro del marco de la app (cabecera y navegación)', async () => {
    renderApp('/planes');
    await screen.findByRole('heading', { level: 1, name: planes.titulo });
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('«Volver a los laboratorios» lleva a /laboratorios', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/planes');
    await screen.findByRole('heading', { level: 1, name: planes.titulo });
    const main = within(screen.getByRole('main'));
    await user.click(main.getByRole('link', { name: planes.botonCatalogo }));
    expect(router.state.location.pathname).toBe('/laboratorios');
  });

  it('«Volver al inicio» lleva a /', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/planes');
    await screen.findByRole('heading', { level: 1, name: planes.titulo });
    const main = within(screen.getByRole('main'));
    await user.click(main.getByRole('link', { name: planes.botonInicio }));
    expect(router.state.location.pathname).toBe('/');
  });
});
