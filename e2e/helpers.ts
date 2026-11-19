// Utilidades comunes de los tests E2E. Los textos se leen de content/ (no se copian a mano).
import { readFileSync } from 'node:fs';
import { test as base, expect, type Page } from '@playwright/test';

/* eslint-disable @typescript-eslint/no-explicit-any */
const read = (name: string): any => JSON.parse(readFileSync(`content/${name}.json`, 'utf-8'));
export const interfaz = read('interfaz');
export const bienvenida = read('bienvenida');
export const introduccion = read('introduccion');
export const TOTAL: number = introduccion.secciones.length;

/** Pantallas que se auditan y se capturan. */
export const SCREENS: { name: string; path: string }[] = [
  { name: 'bienvenida', path: '/' },
  { name: 'introduccion-1', path: '/introduccion/1' },
  { name: 'introduccion-2', path: '/introduccion/2' },
  { name: 'introduccion-3', path: '/introduccion/3' },
  { name: 'introduccion-4', path: '/introduccion/4' },
  { name: 'introduccion-5', path: '/introduccion/5' },
  { name: 'laboratorios-proximamente', path: '/laboratorios' },
  { name: 'no-encontrada', path: '/hola' },
  { name: 'no-encontrada-seccion', path: '/introduccion/9' },
];

/** test con regla extra: falla si aparece un error en la consola o en la página. */
export const test = base.extend<{ consoleGuard: void }>({
  consoleGuard: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (m) => {
        // Los fallos de red provocados a propósito (modo sin conexión) no cuentan.
        if (m.type() === 'error' && !m.text().includes('ERR_INTERNET_DISCONNECTED')) errors.push(m.text());
      });
      page.on('pageerror', (e) => errors.push(String(e)));
      await use();
      expect(errors, 'errores en la consola').toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const mainNav = (page: Page) => page.getByRole('navigation', { name: interfaz.comun.nav.etiqueta });
export const h1 = (page: Page) => page.getByRole('heading', { level: 1 });
export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;
