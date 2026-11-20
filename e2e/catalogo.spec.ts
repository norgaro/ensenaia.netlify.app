// HU-04 Catálogo de laboratorios (P3) y HU-06 (avance, avisos y reinicio). Textos desde content/.
import { test, expect, interfaz, niveles, labs, lab1, cardName, fmt, h1, mainNav, seedProgress, storedProgress } from './helpers';
import type { Page } from '@playwright/test';

const L = interfaz.laboratorios;
const level1 = (page: Page) => page.getByRole('region', { name: niveles.niveles[0].titulo });
const level2 = (page: Page) => page.getByRole('region', { name: niveles.niveles[1].titulo });
const minutes = (s: number) => Math.max(1, Math.round(s / 60));

test.describe('HU-04 Catálogo (P3)', () => {
  test('HU-04-CA1 Nivel 1 con 3 laboratorios habilitados, por orden, cada tarjeta enlaza a su laboratorio', async ({ page }) => {
    await page.goto('/laboratorios');
    await expect(h1(page)).toHaveText(L.titulo);
    const cards = level1(page).getByRole('listitem');
    await expect(cards).toHaveCount(3);
    for (const [i, lab] of labs.entries()) {
      const link = cards.nth(i).getByRole('link');
      await expect(link).toHaveAttribute('href', `/laboratorios/${lab.id}`);
      await expect(cards.nth(i).getByRole('heading', { level: 3 })).toHaveText(lab.titulo);
    }
    await cards.nth(1).getByRole('link').click();
    await expect(page).toHaveURL(new RegExp(`/laboratorios/${labs[1].id}$`));
    await expect(h1(page)).toHaveText(labs[1].titulo);
  });

  test('HU-04-CA2 cada tarjeta: título, descripción, duración y estado «No iniciado»', async ({ page }) => {
    await page.goto('/laboratorios');
    for (const lab of labs) {
      const card = page.getByRole('link', { name: cardName(lab, L.estados.noIniciado) });
      await expect(card).toBeVisible();
      await expect(card).toContainText(lab.titulo);
      await expect(card).toContainText(lab.descripcion);
      await expect(card).toContainText(fmt(interfaz.video.duracion, { minutos: minutes(lab.video.duracionSegundos) }));
      await expect(card).toContainText(L.estados.noIniciado);
      await expect(card).toContainText(L.botonTarjeta.noIniciado);
    }
  });

  test('HU-04-CA2 / HU-06-CA1 estados «Video visto» y «Aprobado» según el progreso guardado', async ({ page }) => {
    await seedProgress(page, [{ id: labs[0].id, aprobado: true, nota: 90 }, { id: labs[1].id }]);
    await page.goto('/laboratorios');
    const approved = page.getByRole('link', { name: cardName(labs[0], L.estados.aprobado) });
    await expect(approved).toContainText(L.botonTarjeta.aprobado);
    const seen = page.getByRole('link', { name: cardName(labs[1], L.estados.videoVisto) });
    await expect(seen).toContainText(L.botonTarjeta.videoVisto);
    await expect(page.getByRole('link', { name: cardName(labs[2], L.estados.noIniciado) })).toBeVisible();
    // Avance «1 de 3 aprobados».
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 1, total: 3 }));
  });

  test('HU-04-CA3 Nivel 2 bloqueado: texto de cómo desbloquearlo y no es enlace', async ({ page }) => {
    await page.goto('/laboratorios');
    const locked = level2(page);
    await expect(locked.getByRole('heading', { level: 2 })).toHaveText(niveles.niveles[1].titulo);
    await expect(locked).toContainText(L.nivelBloqueado);
    await expect(locked).toContainText(niveles.niveles[1].textoBloqueado);
    await expect(locked.getByRole('link')).toHaveCount(0);
    await expect(locked.getByRole('button')).toHaveCount(0);
  });

  test('HU-04-CA3 el Nivel 2 sigue bloqueado aunque haya 2 laboratorios aprobados', async ({ page }) => {
    await seedProgress(page, [{ id: labs[0].id, aprobado: true }, { id: labs[1].id, aprobado: true }]);
    await page.goto('/laboratorios');
    await expect(level2(page)).toContainText(L.nivelBloqueado);
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 2, total: 3 }));
  });

  test('HU-04-CA5 mientras carga el catálogo se ven 3 tarjetas esqueleto con «Cargando…»', async ({ page }) => {
    // Se demora la descarga del trozo de código del catálogo para ver el estado de carga.
    await page.route(/\/assets\/CatalogPage-.*\.js$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.goto('/laboratorios', { waitUntil: 'commit' });
    await expect(page.getByTestId('tarjeta-esqueleto')).toHaveCount(3);
    await expect(page.getByText(interfaz.estado.cargando, { exact: true })).toBeVisible();
    await expect(h1(page)).toHaveText(L.titulo);
    await expect(page.getByTestId('tarjeta-esqueleto')).toHaveCount(0);
  });

  test('HU-04-CA6 laboratorio inexistente → P8 variante «laboratorio»', async ({ page }) => {
    await page.goto('/laboratorios/lab-que-no-existe');
    await expect(h1(page)).toHaveText(interfaz.noEncontrada.laboratorio.titulo);
    await expect(page.getByRole('main')).toContainText(interfaz.noEncontrada.laboratorio.texto);
    await expect(page).toHaveTitle(interfaz.comun.tituloPagina.noEncontrada);
    await page.getByRole('link', { name: interfaz.noEncontrada.laboratorio.botonSecundario }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto('/laboratorios/lab-que-no-existe');
    await page.getByRole('link', { name: interfaz.noEncontrada.laboratorio.botonPrincipal }).click();
    await expect(page).toHaveURL(/\/laboratorios$/);
    await expect(h1(page)).toHaveText(L.titulo);
  });

  test('HU-04-CA6 el examen de un laboratorio inexistente también muestra P8 «laboratorio»', async ({ page }) => {
    await page.goto('/laboratorios/lab-que-no-existe/examen');
    await expect(h1(page)).toHaveText(interfaz.noEncontrada.laboratorio.titulo);
  });

  for (const width of [320, 375, 768, 1280]) {
    test(`HU-04-CA7 a ${width} px: sin scroll horizontal y columnas según el ancho`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/laboratorios');
      await expect(h1(page)).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const boxes = await level1(page).getByRole('listitem').evaluateAll((els) =>
        els.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x), y: Math.round(r.y) };
        }),
      );
      expect(boxes).toHaveLength(3);
      if (width >= 1024) {
        // 3 columnas: misma altura, tres posiciones horizontales distintas.
        expect(new Set(boxes.map((b) => b.y)).size).toBe(1);
        expect(new Set(boxes.map((b) => b.x)).size).toBe(3);
      } else {
        // 1 columna: misma posición horizontal, cada una debajo de la anterior.
        expect(new Set(boxes.map((b) => b.x)).size).toBe(1);
        expect(boxes[1]!.y).toBeGreaterThan(boxes[0]!.y);
        expect(boxes[2]!.y).toBeGreaterThan(boxes[1]!.y);
      }
    });
  }

  test('HU-04-CA8 pestaña «Laboratorios» con aria-current, foco en h1 y título de pestaña', async ({ page }) => {
    await page.goto('/');
    await mainNav(page).getByRole('link', { name: interfaz.comun.nav.laboratorios }).click();
    await expect(page).toHaveURL(/\/laboratorios$/);
    await expect(h1(page)).toBeFocused();
    await expect(page).toHaveTitle(interfaz.comun.tituloPagina.laboratorios);
    await expect(mainNav(page).locator('[aria-current="page"]')).toContainText(interfaz.comun.nav.laboratorios);
  });

  test('HU-04-CA1 las tarjetas se pueden recorrer y abrir con el teclado', async ({ page }) => {
    await page.goto('/laboratorios');
    const first = page.getByRole('link', { name: cardName(labs[0], L.estados.noIniciado) });
    await first.focus();
    await expect(first).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/laboratorios/${lab1.id}$`));
  });
});

test.describe('HU-06 Avance, avisos y reinicio (catálogo)', () => {
  test('HU-06-CA2 sin progreso: «0 de 3 aprobados», barra en 0 y cualquier laboratorio se puede abrir', async ({ page }) => {
    await page.goto('/laboratorios');
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 0, total: 3 }));
    const bar = level1(page).getByRole('progressbar');
    await expect(bar).toHaveAttribute('aria-valuenow', '0');
    await expect(bar).toHaveAttribute('aria-valuemax', '3');
    await expect(level1(page)).toContainText(L.recomendacionOrden);
    // El orden es recomendado, no obligatorio: se abre el 3 sin haber hecho el 1.
    await page.getByRole('link', { name: cardName(labs[2], L.estados.noIniciado) }).click();
    await expect(h1(page)).toHaveText(labs[2].titulo);
  });

  test('HU-06-CA2 avance «N de 3 aprobados» con N = 1, 2 y 3', async ({ page }) => {
    for (const n of [1, 2, 3]) {
      await seedProgress(
        page,
        labs.slice(0, n).map((l) => ({ id: l.id, aprobado: true })),
      );
      await page.goto('/laboratorios');
      await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: n, total: 3 }));
      await expect(level1(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(n));
    }
  });

  test('HU-06-CA4 aviso en lenguaje simple: el avance se guarda solo en este navegador', async ({ page }) => {
    await page.goto('/laboratorios');
    await expect(page.getByRole('main')).toContainText(L.avisoGuardado);
  });

  test('HU-06-CA3 «Reiniciar mi progreso»: diálogo con aviso del certificado y «No, volver» con el foco', async ({ page }) => {
    await seedProgress(page, [{ id: labs[0].id }]);
    await page.goto('/laboratorios');
    const open = page.getByRole('button', { name: L.reiniciar.boton });
    await open.click();
    const dialog = page.getByRole('dialog', { name: L.reiniciar.dialogo.titulo });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(L.reiniciar.dialogo.texto);
    await expect(dialog).toContainText('certificado');
    await expect(dialog.getByRole('button', { name: L.reiniciar.dialogo.botonCancelar })).toBeFocused();
    // El foco queda atrapado dentro del diálogo.
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: L.reiniciar.dialogo.botonConfirmar })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: L.reiniciar.dialogo.botonCancelar })).toBeFocused();
  });

  test('HU-06-CA3 cancelar no borra y devuelve el foco al botón', async ({ page }) => {
    await seedProgress(page, [{ id: labs[0].id }]);
    await page.goto('/laboratorios');
    const before = await storedProgress(page);
    const open = page.getByRole('button', { name: L.reiniciar.boton });
    await open.click();
    await page.getByRole('button', { name: L.reiniciar.dialogo.botonCancelar }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(open).toBeFocused();
    expect(await storedProgress(page)).toBe(before);
    await expect(page.getByRole('link', { name: cardName(labs[0], L.estados.videoVisto) })).toBeVisible();
  });

  test('HU-06-CA3 Esc cierra el diálogo, no borra y devuelve el foco', async ({ page }) => {
    await seedProgress(page, [{ id: labs[0].id }]);
    await page.goto('/laboratorios');
    const before = await storedProgress(page);
    const open = page.getByRole('button', { name: L.reiniciar.boton });
    await open.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(open).toBeFocused();
    expect(await storedProgress(page)).toBe(before);
  });

  test('HU-06-CA3 confirmar borra `ensenaia.progreso` y todo vuelve a «No iniciado»', async ({ page }) => {
    await seedProgress(page, [{ id: labs[0].id, aprobado: true }, { id: labs[1].id }]);
    await page.goto('/laboratorios');
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 1, total: 3 }));
    await page.getByRole('button', { name: L.reiniciar.boton }).click();
    await page.getByRole('button', { name: L.reiniciar.dialogo.botonConfirmar }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByText(L.reiniciar.hecho)).toBeVisible();
    for (const lab of labs) {
      await expect(page.getByRole('link', { name: cardName(lab, L.estados.noIniciado) })).toBeVisible();
    }
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 0, total: 3 }));
    // En el almacenamiento no queda avance (o queda uno vacío), y tras recargar sigue en cero.
    const raw = await storedProgress(page);
    if (raw !== null) expect(Object.keys(JSON.parse(raw).laboratorios)).toHaveLength(0);
    await page.reload();
    await expect(page.getByRole('link', { name: cardName(labs[0], L.estados.noIniciado) })).toBeVisible();
  });

  test('HU-06-CA7 laboratorios guardados que ya no existen se conservan pero se ignoran', async ({ page }) => {
    await seedProgress(page, [{ id: 'lab-99-ya-no-existe', aprobado: true }, { id: labs[0].id }]);
    await page.goto('/laboratorios');
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 0, total: 3 }));
    await expect(level1(page).getByRole('listitem')).toHaveCount(3);
    await expect(page.getByRole('link', { name: cardName(labs[0], L.estados.videoVisto) })).toBeVisible();
    // Marcar otro video no pierde el laboratorio desconocido.
    const raw = JSON.parse((await storedProgress(page))!);
    expect(raw.laboratorios['lab-99-ya-no-existe']).toBeTruthy();
  });

  test('HU-06-CA5 navegador sin guardado: la app sigue y muestra el aviso', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('lleno', 'QuotaExceededError');
      };
    });
    await page.goto('/laboratorios');
    await expect(h1(page)).toHaveText(L.titulo);
    await expect(page.getByText(L.avisos.sinGuardado)).toBeVisible();
    await expect(level1(page).getByRole('listitem')).toHaveCount(3);
  });

  test('HU-06-CA6 datos dañados: respaldo en `ensenaia.progreso.respaldo`, empezar de cero y aviso suave', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('ensenaia.progreso', '{esto no es json'));
    await page.goto('/laboratorios');
    await expect(page.getByText(L.avisos.datosDanados)).toBeVisible();
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 0, total: 3 }));
    const backup = await page.evaluate(() => localStorage.getItem('ensenaia.progreso.respaldo'));
    expect(backup).toBe('{esto no es json');
    // La app sigue funcionando: se puede abrir un laboratorio.
    await page.getByRole('link', { name: cardName(labs[0], L.estados.noIniciado) }).click();
    await expect(h1(page)).toHaveText(labs[0].titulo);
  });

  test('HU-06-CA6 datos con forma incorrecta (JSON válido pero no del modelo) también se respaldan', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('ensenaia.progreso', JSON.stringify({ version: 1, laboratorios: 5 })));
    await page.goto('/laboratorios');
    await expect(page.getByText(L.avisos.datosDanados)).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('ensenaia.progreso.respaldo'))).toContain('"laboratorios":5');
  });
});
