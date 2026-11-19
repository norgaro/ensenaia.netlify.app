// Bloque de error de contenido: «Probar de nuevo» recarga la página.
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import interfaz from '@content/interfaz.json';
import { reloadPage } from '@/lib/reloadPage.ts';
import { renderApp } from '@/test/renderApp.tsx';

// «Probar de nuevo» recarga la página: en tests se reemplaza por un doble.
vi.mock('@/lib/reloadPage.ts', () => ({ reloadPage: vi.fn() }));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ContentErrorState', () => {
  it('«Probar de nuevo» recarga la página', async () => {
    const user = userEvent.setup();
    const reloadSpy = vi.mocked(reloadPage);
    reloadSpy.mockClear();
    renderApp('/introduccion/1', { content: { introduccion: null } });
    await user.click(screen.getByRole('button', { name: interfaz.estado.errorContenido.botonReintentar }));
    expect(reloadSpy).toHaveBeenCalledTimes(1);
  });

  it('en la bienvenida no repite «Ir al inicio»', () => {
    renderApp('/', { content: { bienvenida: null } });
    expect(screen.queryByRole('link', { name: interfaz.estado.errorContenido.botonInicio })).toBeNull();
  });
});
