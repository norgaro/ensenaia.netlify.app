import { test, expect, introduccion, interfaz, TOTAL, h1 } from './helpers';

const counter = (n: number) =>
  introduccion.contador.replace('{actual}', String(n)).replace('{total}', String(TOTAL));

test.describe('HU-02 Introducción', () => {
  test('HU-02-CA1 hay 5 secciones, una por pantalla (/introduccion/1 a /5)', async ({ page }) => {
    expect(TOTAL).toBe(5);
    for (let n = 1; n <= TOTAL; n++) {
      await page.goto(`/introduccion/${n}`);
      await expect(h1(page)).toHaveText(introduccion.secciones[n - 1].titulo);
    }
  });

  test('HU-02-CA2 contador, barra, Anterior/Siguiente y sin «Anterior» en la 1', async ({ page }) => {
    await page.goto('/introduccion/1');
    await expect(page.getByText(counter(1), { exact: true })).toBeVisible();
    await expect(page.getByRole('progressbar')).toBeVisible();
    await expect(page.getByRole('link', { name: introduccion.botonAnterior })).toHaveCount(0);
    await page.getByRole('link', { name: introduccion.botonSiguiente }).click();
    await expect(page).toHaveURL(/\/introduccion\/2$/);
    await expect(page.getByText(counter(2), { exact: true })).toBeVisible();
    await page.getByRole('link', { name: introduccion.botonAnterior }).click();
    await expect(page).toHaveURL(/\/introduccion\/1$/);
  });

  test('HU-02-CA2 índice lateral solo en >= 1024 px', async ({ page }) => {
    await page.goto('/introduccion/2');
    const index = page.getByRole('navigation', { name: introduccion.indice.etiqueta });
    const wide = (page.viewportSize()?.width ?? 0) >= 1024;
    if (wide) {
      await expect(index).toBeVisible();
      await index.getByRole('link').nth(3).click();
      await expect(page).toHaveURL(/\/introduccion\/4$/);
    } else {
      await expect(index).toBeHidden();
    }
  });

  test('HU-02-CA3 sección 5: «Ir a los laboratorios» lleva a /laboratorios', async ({ page }) => {
    await page.goto('/introduccion/5');
    await expect(page.getByRole('link', { name: introduccion.botonSiguiente })).toHaveCount(0);
    await page.getByRole('link', { name: introduccion.botonIrALaboratorios }).click();
    await expect(page).toHaveURL(/\/laboratorios$/);
    // Desde el Sprint 2 /laboratorios es el catálogo (HU-04), ya no «Próximamente».
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(interfaz.laboratorios.titulo);
  });

  test('HU-02-CA9 sección 5 menciona pedir permiso al usar fotos de otras personas', async ({ page }) => {
    await page.goto('/introduccion/5');
    await expect(page.locator('main')).toContainText(/permiso/i);
    await expect(page.locator('main')).toContainText(/fotos?/i);
  });

  for (const bad of ['9', 'abc', '0']) {
    test(`HU-02-CA7 /introduccion/${bad} muestra la página no encontrada (sección)`, async ({ page }) => {
      await page.goto(`/introduccion/${bad}`);
      await expect(h1(page)).toHaveText(interfaz.noEncontrada.seccion.titulo);
      await page.getByRole('link', { name: interfaz.noEncontrada.seccion.botonPrincipal }).click();
      await expect(page).toHaveURL(/\/introduccion\/1$/);
    });
  }

  test('HU-02-CA6 / HU-03-CA9 al cambiar de sección: scroll arriba, foco en h1, título y anuncio', async ({ page }) => {
    await page.goto('/introduccion/1');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.getByRole('link', { name: introduccion.botonSiguiente }).click();
    await expect(page).toHaveURL(/\/introduccion\/2$/);
    await expect(h1(page)).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page).toHaveTitle(
      interfaz.comun.tituloPagina.introduccion.replace('{tituloSeccion}', introduccion.secciones[1].titulo),
    );
    const announcement = introduccion.anuncioCambio
      .replace('{actual}', '2')
      .replace('{total}', String(TOTAL))
      .replace('{tituloSeccion}', introduccion.secciones[1].titulo);
    await expect(page.locator('[aria-live="polite"]', { hasText: announcement })).toHaveCount(1);
  });

  test('HU-02-CA4 cada sección se lee en menos de 3 minutos (~450 palabras)', async ({ page }) => {
    for (let n = 1; n <= TOTAL; n++) {
      await page.goto(`/introduccion/${n}`);
      const words = await page.locator('article').evaluate((a) => (a as HTMLElement).innerText.split(/\s+/).filter(Boolean).length);
      // Incluye contador y botones (unas 15 palabras): margen sobre el límite de contenido.
      expect(words, `sección ${n}`).toBeLessThanOrEqual(480);
    }
  });

  for (const width of [320, 375]) {
    test(`HU-02 sin scroll horizontal a ${width} px en las 5 secciones`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (let n = 1; n <= TOTAL; n++) {
        await page.goto(`/introduccion/${n}`);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `sección ${n}`).toBeLessThanOrEqual(0);
      }
    });
  }
});
