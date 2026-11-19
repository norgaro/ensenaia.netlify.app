// Franja «Sin conexión» (HU-03-CA7).
import { act, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import interfaz from '@content/interfaz.json';
import { renderApp } from '@/test/renderApp.tsx';

// Estado de conexión simulado que devuelve navigator.onLine.
let online = true;

beforeEach(() => {
  online = true;
  vi.spyOn(navigator, 'onLine', 'get').mockImplementation(() => online);
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** Cambia el estado de conexión simulado y avisa con el evento correspondiente. */
function setOnline(value: boolean) {
  online = value;
  act(() => {
    window.dispatchEvent(new Event(value ? 'online' : 'offline'));
  });
}

describe('Franja sin conexión', () => {
  it('no se ve con conexión', () => {
    renderApp('/');
    expect(screen.queryByText(interfaz.estado.sinConexion)).toBeNull();
  });

  it('aparece al perder la conexión, se quita sola al volver y lo anuncia', () => {
    renderApp('/introduccion/1');
    setOnline(false);
    const banner = screen.getByText(interfaz.estado.sinConexion);
    expect(banner.closest('[role="status"]')).not.toBeNull();
    // La app sigue usable: el contenido de la sección sigue en pantalla.
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();

    setOnline(true);
    expect(screen.queryByText(interfaz.estado.sinConexion)).toBeNull();
    expect(screen.getByText(interfaz.estado.conexionRecuperada).closest('[role="status"]')).not.toBeNull();
  });

  it('se ve desde el inicio si se abre sin conexión', () => {
    online = false;
    renderApp('/');
    expect(screen.getByText(interfaz.estado.sinConexion)).toBeInTheDocument();
  });
});
