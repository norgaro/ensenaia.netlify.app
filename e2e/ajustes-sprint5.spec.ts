// Sprint 5 — ajustes de Dev Web: HU-13-CA8 (foco al h1 al entrar por dirección, OBS-S4-03),
// HU-13-CA10 (aviso del nivel sin completar no reaparece al recargar, OBS-S4-01) y docs/ux.md §18
// (A-2 foco no tapado por la barra inferior, A-3 ancho mínimo del video, A-5 página quieta con diálogo).
import { test, expect, interfaz, lab1, fmt, h1, isMobile, mainNav, SCREENS } from './helpers';
import type { Page } from '@playwright/test';
import { CERT_PATH, L, N, seedCompleted, zoomButton } from './certificado-helpers';

test.describe('HU-13-CA8 Foco al título al entrar por dirección (OBS-S4-03)', () => {
  for (const s of [...SCREENS, { name: 'certificado', path: CERT_PATH }, { name: 'planes', path: '/planes' }]) {
    test(`${s.name}: al cargar, el foco está en el h1 y el h1 no dibuja anillo`, async ({ page }) => {
      if (s.path === CERT_PATH) await seedCompleted(page);
      await page.goto(s.path);
      await expect(h1(page)).toBeFocused();
      await expect(h1(page)).toHaveCSS('outline-style', 'none');
      // Al recargar, igual.
      await page.reload();
      await expect(h1(page)).toBeFocused();
    });
  }

  test('desde el título, Mayús+Tab vuelve a la navegación', async ({ page }) => {
    await page.goto('/introduccion/2');
    await expect(h1(page)).toBeFocused();
    // Lo primero enfocable fuera de <main>, yendo hacia atrás, es la navegación (o la cabecera).
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Shift+Tab');
      if (await page.evaluate(() => document.activeElement?.closest('main') === null)) break;
    }
    const inNav = await page.evaluate(() => document.activeElement?.closest('nav, header') !== null);
    expect(inNav).toBe(true);
  });
});

test.describe('HU-13-CA10 Aviso del nivel sin completar (OBS-S4-01)', () => {
  const notice = (page: Page) => page.getByText(fmt(N.avisoNoCompletado, { nivel: 1 }));

  test('se ve al llegar por la redirección y no reaparece al recargar (F5)', async ({ page }) => {
    await page.goto(CERT_PATH);
    await expect(page).toHaveURL(/\/laboratorios$/);
    await expect(notice(page)).toBeVisible();
    await page.reload();
    await expect(h1(page)).toHaveText(L.titulo);
    await expect(notice(page)).toHaveCount(0);
  });

  test('no reaparece al volver al catálogo con «Atrás»', async ({ page }) => {
    await page.goto(CERT_PATH);
    await expect(notice(page)).toBeVisible();
    await mainNav(page).getByRole('link', { name: interfaz.comun.nav.inicio }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goBack();
    await expect(h1(page)).toHaveText(L.titulo);
    await expect(notice(page)).toHaveCount(0);
  });
});

test.describe('ux.md §18 — celular, video y diálogos', () => {
  test('A-2 en celular, el elemento enfocado no queda tapado por la barra inferior', async ({ page }) => {
    await page.goto('/introduccion/2');
    const padding = await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingBottom);
    if (!isMobile(page)) {
      expect(padding).toBe('auto');
      return;
    }
    // 64 px de la barra + 16 px de aire.
    expect(padding).toBe('80px');
    // Recorrido con Tab: cada elemento enfocado de <main> queda por encima de la barra.
    const navTop = (await mainNav(page).boundingBox())!.y;
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press('Tab');
      const box = await page.evaluate(() => {
        const el = document.activeElement;
        if (!(el instanceof HTMLElement) || el.closest('main') === null) return null;
        const rect = el.getBoundingClientRect();
        return { bottom: rect.bottom };
      });
      if (box !== null) expect(box.bottom).toBeLessThanOrEqual(navTop + 1);
    }
  });

  test('A-3 el video nunca mide menos de 240 px de ancho, aunque la ventana sea baja', async ({ page }) => {
    const width = isMobile(page) ? 375 : 1280;
    await page.setViewportSize({ width, height: 400 });
    await page.goto(`/laboratorios/${lab1.id}`);
    const frame = page.locator('iframe');
    await expect(frame).toHaveCount(1);
    expect(Math.round((await frame.boundingBox())!.width)).toBeGreaterThanOrEqual(240);
  });

  test('A-5 con el diálogo «Reiniciar mi progreso» abierto la página no se desplaza', async ({ page }) => {
    await page.goto('/laboratorios');
    await page.getByRole('button', { name: L.reiniciar.boton }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
  });

  test('A-5 con la vista ampliada del certificado abierta, la rueda no mueve la página', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await zoomButton(page).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.move(5, 5);
    await page.mouse.wheel(0, 600);
    // Se espera un momento a que el navegador procese la rueda.
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 1000 }).toBe(before);
  });
});
