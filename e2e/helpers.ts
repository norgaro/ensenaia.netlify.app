// Utilidades comunes de los tests E2E. Los textos se leen de content/ (no se copian a mano).
import { readFileSync } from 'node:fs';
import { test as base, expect, type Locator, type Page } from '@playwright/test';
import { FakeYouTube } from './youtube';

/* eslint-disable @typescript-eslint/no-explicit-any */
const read = (name: string): any => JSON.parse(readFileSync(`content/${name}.json`, 'utf-8'));
export const interfaz = read('interfaz');
export const bienvenida = read('bienvenida');
export const introduccion = read('introduccion');
export const TOTAL: number = introduccion.secciones.length;
export const niveles = read('niveles');
const LAB_IDS = ['lab-01-editar-foto-con-ia', 'lab-02-animar-imagen-con-ia', 'lab-03-escribir-un-buen-prompt'];
/** Los laboratorios del contenido, ordenados por `orden`. */
export const labs: any[] = LAB_IDS.map((id) => JSON.parse(readFileSync(`content/laboratorios/${id}.json`, 'utf-8'))).sort(
  (a, b) => a.orden - b.orden,
);
export const lab1 = labs[0];

/** Reemplaza {clave} por su valor, igual que la app. */
export const fmt = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k]));

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Nombre accesible de la tarjeta de un laboratorio en el catálogo.
 * Sale del contenido visible (BUG-S2-01, WCAG 2.5.3): título … estado + texto del botón.
 */
export const cardName = (lab: any, estado: string): RegExp => {
  const L = interfaz.laboratorios;
  const status = (Object.keys(L.estados) as (keyof typeof L.estados)[]).find((key) => L.estados[key] === estado);
  const boton = status ? L.botonTarjeta[status] : '';
  return new RegExp(`^${escapeRegExp(lab.titulo)}\\s.*${escapeRegExp(estado)}\\s*${escapeRegExp(boton)}$`);
};

/** Pantallas que se auditan y se capturan. */
export const SCREENS: { name: string; path: string }[] = [
  { name: 'bienvenida', path: '/' },
  { name: 'introduccion-1', path: '/introduccion/1' },
  { name: 'introduccion-2', path: '/introduccion/2' },
  { name: 'introduccion-3', path: '/introduccion/3' },
  { name: 'introduccion-4', path: '/introduccion/4' },
  { name: 'introduccion-5', path: '/introduccion/5' },
  { name: 'laboratorios', path: '/laboratorios' },
  { name: 'laboratorio-1', path: '/laboratorios/lab-01-editar-foto-con-ia' },
  { name: 'no-encontrada', path: '/hola' },
  { name: 'no-encontrada-seccion', path: '/introduccion/9' },
];

/** test con regla extra: falla si aparece un error en la consola o en la página. */
export const test = base.extend<{ consoleGuard: void; yt: FakeYouTube }>({
  // YouTube siempre simulado (nunca se llama a YouTube real). Los tests lo reconfiguran con `yt`.
  yt: [
    async ({ page }, use) => {
      const yt = new FakeYouTube(page);
      await yt.install();
      await use(yt);
    },
    { auto: true },
  ],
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

/** Retrocede con Mayús+Tab (desde donde esté el foco) hasta llegar a `target`; falla si no llega. */
export async function reachBackwards(page: Page, target: Locator, maxSteps = 30): Promise<void> {
  for (let i = 0; i < maxSteps; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) return;
    await page.keyboard.press('Shift+Tab');
  }
  await expect(target).toBeFocused();
}

/** Un laboratorio guardado en el progreso. */
export interface SeedLab {
  id: string;
  visto?: boolean;
  origen?: 'reproductor' | 'manual';
  aprobado?: boolean;
  nota?: number;
}

/** Guarda un progreso v1 en localStorage (abre `/` antes, para tener el origen correcto). */
export async function seedProgress(page: Page, entries: SeedLab[]): Promise<void> {
  const now = '2026-11-20T12:00:00.000Z';
  const laboratorios: Record<string, unknown> = {};
  for (const e of entries) {
    laboratorios[e.id] = {
      videoVisto: e.visto ?? true,
      videoVistoOrigen: e.origen ?? 'reproductor',
      videoVistoEn: now,
      intentos: e.aprobado ? 1 : 0,
      ...(e.aprobado ? { mejorNota: e.nota ?? 100, aprobado: true, aprobadoEn: now } : { aprobado: false }),
    };
  }
  const data = { version: 1, laboratorios, certificados: {}, pedidosMasLaboratorios: {}, actualizadoEn: now };
  await page.goto('/');
  await page.evaluate((text) => localStorage.setItem('ensenaia.progreso', text), JSON.stringify(data));
}

/** Progreso guardado (texto) o null. */
export const storedProgress = (page: Page) => page.evaluate(() => localStorage.getItem('ensenaia.progreso'));
