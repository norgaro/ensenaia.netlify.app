// D-15: Nivel 2 «Bloqueado» o «disponible» (Activar → /planes) y P10 provisoria. Textos desde content/.
import { test, expect, interfaz, niveles, labs, h1, seedProgress } from './helpers';
import type { Page } from '@playwright/test';

const L = interfaz.laboratorios;
const level2 = (page: Page) => page.getByRole('region', { name: niveles.niveles[1].titulo });
const approvedAll = () => labs.map((l) => ({ id: l.id, aprobado: true }));

test.describe('D-15 Nivel 2 en el catálogo', () => {
  test('D-15-CA1 con 0 aprobados: «Bloqueado» con el texto nuevo, sin enlaces ni botones', async ({ page }) => {
    await page.goto('/laboratorios');
    const section = level2(page);
    await expect(section).toContainText(L.nivelBloqueado);
    await expect(section).toContainText(niveles.niveles[1].textoBloqueado);
    await expect(section.getByRole('link')).toHaveCount(0);
    await expect(section.getByRole('button')).toHaveCount(0);
    await expect(section).not.toContainText(L.nivelDisponible.botonActivar);
  });

  test('D-15-CA1 con 2 de 3 aprobados sigue «Bloqueado» (sin «Activar»)', async ({ page }) => {
    await seedProgress(page, labs.slice(0, 2).map((l) => ({ id: l.id, aprobado: true })));
    await page.goto('/laboratorios');
    const section = level2(page);
    await expect(section).toContainText(L.nivelBloqueado);
    await expect(section).toContainText(niveles.niveles[1].textoBloqueado);
    await expect(section.getByRole('link', { name: L.nivelDisponible.botonActivar })).toHaveCount(0);
  });

  test('D-15-CA2 con los 3 aprobados: sin «Bloqueado», con texto de nivel disponible y «Activar»', async ({ page }) => {
    await seedProgress(page, approvedAll());
    await page.goto('/laboratorios');
    const section = level2(page);
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(niveles.niveles[1].titulo);
    await expect(section).toContainText(L.nivelDisponible.texto);
    await expect(section).not.toContainText(L.nivelBloqueado);
    await expect(section).not.toContainText(niveles.niveles[1].textoBloqueado);
    await expect(page.getByText(L.nivelBloqueado, { exact: true })).toHaveCount(0);
    const activar = section.getByRole('link', { name: L.nivelDisponible.botonActivar });
    await expect(activar).toHaveAttribute('href', '/planes');
  });

  test('D-15-CA3 «Activar» lleva a /planes (P10 «Próximamente»)', async ({ page }) => {
    await seedProgress(page, approvedAll());
    await page.goto('/laboratorios');
    await level2(page).getByRole('link', { name: L.nivelDisponible.botonActivar }).click();
    await expect(page).toHaveURL(/\/planes$/);
    await expect(h1(page)).toHaveText(interfaz.planes.titulo);
    await expect(h1(page)).toBeFocused();
    await expect(page).toHaveTitle(interfaz.comun.tituloPagina.planes);
    await expect(page.getByRole('main')).toContainText(interfaz.planes.texto);
  });

  test('D-15-CA3 «Activar» se usa con el teclado', async ({ page }) => {
    await seedProgress(page, approvedAll());
    await page.goto('/laboratorios');
    const activar = level2(page).getByRole('link', { name: L.nivelDisponible.botonActivar });
    await activar.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/planes$/);
  });

  test('D-15-CA4 el Nivel 2 vuelve a «Bloqueado» tras «Reiniciar mi progreso»', async ({ page }) => {
    await seedProgress(page, approvedAll());
    await page.goto('/laboratorios');
    await expect(level2(page)).toContainText(L.nivelDisponible.texto);
    await page.getByRole('button', { name: L.reiniciar.boton }).click();
    await page.getByRole('button', { name: L.reiniciar.dialogo.botonConfirmar }).click();
    await expect(level2(page)).toContainText(L.nivelBloqueado);
  });

  test('D-15-CA5 sin scroll horizontal en el estado «disponible» (320, 375, 1280)', async ({ page }) => {
    await seedProgress(page, approvedAll());
    for (const width of [320, 375, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/laboratorios');
      await expect(level2(page).getByRole('link', { name: L.nivelDisponible.botonActivar })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('D-15 P10 /planes', () => {
  test('D-15-CA6 /planes directo: «Próximamente», botones a /laboratorios y /', async ({ page }) => {
    await page.goto('/planes');
    await expect(h1(page)).toHaveText(interfaz.planes.titulo);
    await expect(page.getByRole('link', { name: interfaz.planes.botonCatalogo })).toHaveAttribute('href', '/laboratorios');
    await expect(page.getByRole('link', { name: interfaz.planes.botonInicio })).toHaveAttribute('href', '/');
    await page.getByRole('link', { name: interfaz.planes.botonCatalogo }).click();
    await expect(page).toHaveURL(/\/laboratorios$/);
    await expect(h1(page)).toHaveText(L.titulo);
    await page.goto('/planes');
    await page.getByRole('link', { name: interfaz.planes.botonInicio }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('D-15-CA6 /planes sin scroll horizontal (320, 375, 1280)', async ({ page }) => {
    for (const width of [320, 375, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/planes');
      await expect(h1(page)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});
