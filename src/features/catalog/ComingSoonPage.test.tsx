// P3 sin laboratorios en el contenido — «Próximamente» (HU-03-CA5, arquitectura §3).
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import interfaz from '@content/interfaz.json';
import { renderApp } from '@/test/renderApp.tsx';

const { laboratorios } = interfaz;

/** Contenido sin ningún laboratorio. */
const noLabs = { content: { laboratorios: [] } };

describe('P3 Laboratorios sin laboratorios (Próximamente)', () => {
  it('muestra el título y el aviso «Próximamente»', async () => {
    renderApp('/laboratorios', noLabs);
    expect(await screen.findByRole('heading', { level: 1, name: laboratorios.titulo })).toBeInTheDocument();
    expect(screen.getByText(laboratorios.proximamente.titulo)).toBeInTheDocument();
    expect(screen.getByText(laboratorios.proximamente.texto)).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(interfaz.comun.tituloPagina.laboratorios));
  });

  it('«Leer la introducción» lleva a la sección 1 y «Volver al inicio» a la bienvenida', async () => {
    const user = userEvent.setup();
    const { router } = renderApp('/laboratorios', noLabs);
    await screen.findByRole('heading', { level: 1 });
    const main = within(screen.getByRole('main'));
    await user.click(main.getByRole('link', { name: laboratorios.proximamente.botonIntroduccion }));
    expect(router.state.location.pathname).toBe('/introduccion/1');
  });

  it('los botones de volver llevan a «/»', async () => {
    renderApp('/laboratorios', noLabs);
    await screen.findByRole('heading', { level: 1 });
    const main = within(screen.getByRole('main'));
    for (const link of main.getAllByRole('link', { name: laboratorios.proximamente.botonInicio })) {
      expect(link).toHaveAttribute('href', '/');
    }
  });
});
