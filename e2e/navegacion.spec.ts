import { test, expect, interfaz, introduccion, bienvenida, mainNav, h1, isMobile, SCREENS } from './helpers';

test.describe('HU-03 Navegación y estados', () => {
  for (const s of SCREENS) {
    test(`HU-03-CA1/CA8 ${s.name}: nombre de la app, Inicio, pie y posición del menú`, async ({ page }) => {
      await page.goto(s.path);
      await expect(page.locator('header').getByRole('link', { name: interfaz.comun.nombreApp })).toHaveAttribute('href', '/');
      await expect(mainNav(page).getByRole('link', { name: interfaz.comun.nav.inicio })).toBeVisible();
      await expect(page.getByRole('contentinfo')).toHaveText(interfaz.comun.pie);
      // Barra inferior en celular (< 768 px), superior en escritorio.
      const box = await mainNav(page).boundingBox();
      const vh = page.viewportSize()!.height;
      if (isMobile(page)) expect(box!.y + box!.height).toBeGreaterThan(vh - 5);
      else expect(box!.y).toBeLessThan(120);
    });

    test(`HU-03-CA1 ${s.name}: volver al inicio con el menú`, async ({ page }) => {
      await page.goto(s.path);
      await mainNav(page).getByRole('link', { name: interfaz.comun.nav.inicio }).click();
      await expect(page).toHaveURL(/\/$/);
      await expect(h1(page)).toHaveText(bienvenida.titulo);
    });

    test(`HU-03-CA1 ${s.name}: el nombre de la app lleva al inicio`, async ({ page }) => {
      await page.goto(s.path);
      await page.locator('header').getByRole('link', { name: interfaz.comun.nombreApp }).click();
      await expect(page).toHaveURL(/\/$/);
    });
  }

  test('HU-03-CA8 aria-current="page" en la pestaña de la pantalla actual', async ({ page }) => {
    const cases: [string, RegExp][] = [
      ['/', new RegExp(interfaz.comun.nav.inicio)],
      ['/introduccion/3', new RegExp(interfaz.comun.nav.introduccionCorto)],
      ['/laboratorios', new RegExp(interfaz.comun.nav.laboratorios)],
    ];
    for (const [path, label] of cases) {
      await page.goto(path);
      const current = mainNav(page).locator('[aria-current="page"]');
      await expect(current).toHaveCount(1);
      await expect(current).toContainText(label);
    }
  });

  test('HU-03-CA2 «atrás» del navegador retrocede sección por sección hasta la bienvenida', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: new RegExp(bienvenida.opciones.introduccion.titulo) }).click();
    await page.getByRole('link', { name: introduccion.botonSiguiente }).click();
    await page.getByRole('link', { name: introduccion.botonSiguiente }).click();
    await expect(page).toHaveURL(/\/introduccion\/3$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/introduccion\/2$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/introduccion\/1$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/introduccion\/1$/);
  });

  test('HU-03-CA2 /introduccion redirige a /1 sin dejar entrada extra', async ({ page }) => {
    await page.goto('/');
    await page.goto('/introduccion');
    await expect(page).toHaveURL(/\/introduccion\/1$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test('HU-03-CA2 la pestaña «Introducción» del menú no deja entrada extra', async ({ page }) => {
    await page.goto('/');
    await mainNav(page).getByRole('link', { name: new RegExp(interfaz.comun.nav.introduccionCorto) }).click();
    await expect(page).toHaveURL(/\/introduccion\/1$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test('HU-03-CA3 dirección inexistente: 404 amable con dos botones', async ({ page }) => {
    await page.goto('/hola');
    await expect(h1(page)).toHaveText(interfaz.noEncontrada.general.titulo);
    await expect(page).toHaveTitle(interfaz.comun.tituloPagina.noEncontrada);
    await page.getByRole('link', { name: interfaz.noEncontrada.general.botonSecundario }).click();
    await expect(page).toHaveURL(/\/laboratorios$/);
    await page.goBack();
    await page.getByRole('link', { name: interfaz.noEncontrada.general.botonPrincipal }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('HU-03-CA3 rutas anidadas desconocidas (/a/b/c) también muestran la 404', async ({ page }) => {
    await page.goto('/a/b/c');
    await expect(h1(page)).toHaveText(interfaz.noEncontrada.general.titulo);
  });

  test('HU-03-CA5 /laboratorios muestra «Próximamente» con dos botones que funcionan', async ({ page }) => {
    await page.goto('/laboratorios');
    await expect(h1(page)).toHaveText(interfaz.laboratorios.titulo);
    await expect(page.getByText(interfaz.laboratorios.proximamente.titulo).first()).toBeVisible();
    await page.getByRole('link', { name: interfaz.laboratorios.proximamente.botonIntroduccion }).click();
    await expect(page).toHaveURL(/\/introduccion\/1$/);
    await page.goto('/laboratorios');
    // «Volver al inicio» aparece dos veces (enlace superior y botón): ambos llevan al inicio.
    const homeLinks = page.getByRole('main').getByRole('link', { name: interfaz.laboratorios.proximamente.botonInicio });
    await expect(homeLinks).toHaveCount(2);
    for (const i of [0, 1]) {
      await page.goto('/laboratorios');
      await homeLinks.nth(i).click();
      await expect(page).toHaveURL(/\/$/);
    }
  });

  test('HU-03-CA9 al cambiar de pantalla el h1 recibe el foco y cambia el título', async ({ page }) => {
    await page.goto('/');
    await mainNav(page).getByRole('link', { name: interfaz.comun.nav.laboratorios }).click();
    await expect(h1(page)).toBeFocused();
    await expect(page).toHaveTitle(interfaz.comun.tituloPagina.laboratorios);
  });

  test('HU-03-CA4 teclado: «Saltar al contenido» primero, luego menú, contenido y foco visible', async ({ page }) => {
    await page.goto('/introduccion/2');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: interfaz.comun.saltarAlContenido });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();

    const order: string[] = [];
    for (let i = 0; i < 25; i++) {
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const visible = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
        return {
          zone: el.closest('header') ? 'header' : el.closest('main') ? 'main' : 'other',
          visible,
          text: (el.textContent ?? '').trim(),
        };
      });
      if (info === null) break;
      expect(info.visible, `foco visible en «${info.text}»`).toBe(true);
      order.push(info.zone);
      await page.keyboard.press('Tab');
    }
    expect(order[0]).toBe('other'); // el enlace de salto está antes de la cabecera
    expect(order.indexOf('header')).toBeGreaterThan(0);
    expect(order.indexOf('main')).toBeGreaterThan(order.lastIndexOf('header'));
  });

  test('HU-03-CA4 «Saltar al contenido» mueve el foco al contenido', async ({ page }) => {
    await page.goto('/introduccion/2');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('#contenido')).toBeFocused();
  });

  test('HU-03-CA4 se puede avanzar de sección solo con teclado (Enter)', async ({ page }) => {
    await page.goto('/introduccion/1');
    await page.getByRole('link', { name: introduccion.botonSiguiente }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/introduccion\/2$/);
  });

  test('HU-03-CA7 sin conexión aparece la franja y se quita sola al volver', async ({ page, context }) => {
    await page.goto('/introduccion/1');
    await context.setOffline(true);
    await expect(page.getByText(interfaz.estado.sinConexion)).toBeVisible();
    // La app sigue usable sin conexión (navegación interna).
    await page.getByRole('link', { name: introduccion.botonSiguiente }).click();
    await expect(page).toHaveURL(/\/introduccion\/2$/);
    await expect(page.getByText(interfaz.estado.sinConexion)).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByText(interfaz.estado.sinConexion)).toHaveCount(0);
  });

  for (const width of [320, 375]) {
    test(`HU-03 sin scroll horizontal a ${width} px en laboratorios y 404`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const p of ['/laboratorios', '/hola', '/introduccion/9']) {
        await page.goto(p);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, p).toBeLessThanOrEqual(0);
      }
    });
  }
});
