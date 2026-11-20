import { test, expect, bienvenida, interfaz, h1 } from './helpers';

test.describe('HU-01 Bienvenida', () => {
  test('HU-01-CA1 saludo, nombre de la app y descripción al cargar /', async ({ page }) => {
    await page.goto('/');
    await expect(h1(page)).toHaveText(bienvenida.titulo);
    await expect(page.getByText(bienvenida.introCorta)).toBeVisible();
    await expect(page.locator('header').getByText(interfaz.comun.nombreApp)).toBeVisible();
    await expect(page).toHaveTitle(interfaz.comun.tituloPagina.bienvenida);
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeVisible();
  });

  test('HU-01-CA3 dos opciones visibles sin scroll en 375x667 y arriba de la descripción', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    const intro = page.getByRole('main').getByRole('link', { name: new RegExp(bienvenida.opciones.introduccion.titulo) });
    const labs = page.getByRole('main').getByRole('link', { name: new RegExp(bienvenida.opciones.laboratorios.titulo) });
    for (const card of [intro, labs]) {
      const box = await card.boundingBox();
      expect(box, 'tarjeta visible').not.toBeNull();
      // Entera dentro de la ventana de 667 px de alto (sin desplazarse).
      expect(box!.y + box!.height).toBeLessThanOrEqual(667);
    }
    const firstDescription = await page.getByRole('heading', { level: 2 }).first().boundingBox();
    const labsBox = await labs.boundingBox();
    expect(labsBox!.y).toBeLessThan(firstDescription!.y);
  });

  test('HU-01-CA4 opción «Introducción a la IA» lleva a /introduccion/1', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: new RegExp(bienvenida.opciones.introduccion.titulo) }).click();
    await expect(page).toHaveURL(/\/introduccion\/1$/);
  });

  test('HU-01-CA4 opción «Laboratorios de capacitación» lleva a /laboratorios', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: new RegExp(bienvenida.opciones.laboratorios.titulo) }).click();
    await expect(page).toHaveURL(/\/laboratorios$/);
    // Desde el Sprint 2 /laboratorios es el catálogo (HU-04), ya no «Próximamente».
    await expect(h1(page)).toHaveText(interfaz.laboratorios.titulo);
  });

  for (const width of [320, 375, 768, 1280]) {
    test(`HU-01-CA6 sin scroll horizontal a ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('HU-01-CA8 pie de página D-11', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('contentinfo')).toHaveText(interfaz.comun.pie);
  });
});
