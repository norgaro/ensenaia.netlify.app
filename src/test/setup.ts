// Preparación de Vitest + React Testing Library.
import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom no implementa scrollTo: se reemplaza por un doble (los tests en entorno node no tienen window).
if (typeof window !== 'undefined') {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
}

// Las pantallas de laboratorios se cargan en diferido: la primera importación puede tardar.
configure({ asyncUtilTimeout: 5000 });

afterEach(() => {
  cleanup();
});
