// HU-05 Ver el video del laboratorio (P4) y HU-06 (progreso del video). YouTube simulado (e2e/youtube.ts).
import { test, expect, interfaz, labs, lab1, cardName, fmt, h1, mainNav, seedProgress, storedProgress } from './helpers';
import type { Page } from '@playwright/test';

const LB = interfaz.laboratorio;
const V = interfaz.video;
const LAB_PATH = `/laboratorios/${lab1.id}`;

const examButton = (page: Page) => page.getByRole('main').getByRole('button', { name: LB.botonExamen });
const examLink = (page: Page) => page.getByRole('main').getByRole('link', { name: LB.botonExamen });
const yaLoVi = (page: Page) => page.getByRole('button', { name: V.error.botonYaLoVi });
const retry = (page: Page) => page.getByRole('button', { name: V.error.botonReintentar });
const loading = (page: Page) => page.getByText(V.cargando);

/** Abre el laboratorio 1 y espera a que el reproductor simulado quede listo. */
async function openReady(page: Page, path = LAB_PATH) {
  await page.goto(path);
  await expect(h1(page)).toHaveText(lab1.titulo);
  await expect(loading(page)).toHaveCount(0);
}

test.describe('HU-05 Video del laboratorio (P4)', () => {
  test('HU-05-CA1 número, título, objetivo, video incrustado sin autoplay y enlace para volver', async ({ page, yt }) => {
    await openReady(page);
    await expect(page.getByText(fmt(LB.rotulo, { numero: lab1.orden }))).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: LB.objetivoTitulo })).toBeVisible();
    await expect(page.getByText(lab1.objetivo)).toBeVisible();
    const iframe = page.locator('iframe');
    await expect(iframe).toHaveCount(1);
    const src = (await iframe.getAttribute('src'))!;
    expect(src.startsWith(`https://www.youtube-nocookie.com/embed/${lab1.video.youtubeId}?`)).toBe(true);
    expect(src).not.toMatch(/autoplay=1/);
    expect(src).not.toMatch(/loop=1/);
    await expect(iframe).toHaveAttribute('title', fmt(V.tituloReproductor, { titulo: lab1.titulo }));
    expect(yt.embedUrls.length).toBeGreaterThan(0);
    const back = page.getByRole('link', { name: LB.volver });
    await expect(back).toHaveAttribute('href', '/laboratorios');
    await back.click();
    await expect(page).toHaveURL(/\/laboratorios$/);
  });

  test('HU-05-CA1 cada uno de los 3 laboratorios abre con su propio video', async ({ page }) => {
    for (const lab of labs) {
      await page.goto(`/laboratorios/${lab.id}`);
      await expect(h1(page)).toHaveText(lab.titulo);
      await expect(page.locator('iframe')).toHaveAttribute('src', new RegExp(`/embed/${lab.video.youtubeId}\\?`));
    }
  });

  test('HU-05-CA2 controles del reproductor visibles y pantalla completa permitida', async ({ page }) => {
    await openReady(page);
    const iframe = page.locator('iframe');
    await expect(iframe).toHaveAttribute('allowfullscreen', '');
    await expect(iframe).toHaveAttribute('allow', /fullscreen/);
    expect(await iframe.getAttribute('src')).not.toMatch(/controls=0/);
    await expect(iframe).toBeVisible();
  });

  test('HU-05-CA3 / D-14 la ayuda del botón CC se ve (los 3 videos tienen subtítulos)', async ({ page }) => {
    for (const lab of labs) {
      expect(lab.video.tieneSubtitulos).toBe(true);
      await page.goto(`/laboratorios/${lab.id}`);
      await expect(page.getByText(V.ayudaSubtitulos)).toBeVisible();
    }
  });

  test('HU-05-CA4 antes del final el examen no está disponible: aria-disabled, enfocable, con ayuda, sin efecto', async ({ page }) => {
    await openReady(page);
    const button = examButton(page);
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(button).toHaveAccessibleDescription(LB.ayudaExamen);
    await expect(page.getByText(LB.ayudaExamen)).toBeVisible();
    await expect(page.getByText(LB.estadoVideo.pendiente)).toBeVisible();
    await button.focus();
    await expect(button).toBeFocused();
    // aria-disabled no bloquea el clic (el botón sigue enfocable): se fuerza y no debe pasar nada.
    await button.click({ force: true });
    await expect(page).toHaveURL(new RegExp(`${LAB_PATH}$`));
    await expect(examLink(page)).toHaveCount(0);
  });

  test('HU-05-CA4 al terminar el video: aviso de éxito, sin robar el foco, y «Hacer el examen» abre el examen (P5)', async ({ page, yt }) => {
    await openReady(page);
    const back = page.getByRole('link', { name: LB.volver });
    await back.focus();
    await yt.end();
    const msg = page.getByRole('status').filter({ hasText: LB.estadoVideo.terminado });
    await expect(msg).toBeVisible();
    await expect(page.getByText(LB.estadoVideo.pendiente)).toHaveCount(0);
    await expect(back).toBeFocused(); // el foco no se movió
    const exam = examLink(page);
    await expect(exam).toBeVisible();
    await expect(exam).toHaveAttribute('href', `${LAB_PATH}/examen`);
    await exam.click();
    await expect(page).toHaveURL(new RegExp(`${LAB_PATH}/examen$`));
    // P5: modo concentración, con el encabezado del examen y la primera pregunta.
    await expect(page.getByText(fmt(interfaz.examen.encabezado, { tituloLaboratorio: lab1.titulo }))).toBeVisible();
    await expect(page.getByText(fmt(interfaz.examen.contador, { actual: 1, total: lab1.examen.preguntas.length }), { exact: true }).first()).toBeVisible();
    await expect(page).toHaveTitle(fmt(interfaz.comun.tituloPagina.examen, { tituloLaboratorio: lab1.titulo }));
    // Salir del examen vuelve al laboratorio.
    await page.getByRole('button', { name: interfaz.examen.botonSalir }).click();
    await page.getByRole('button', { name: interfaz.examen.dialogoSalir.botonSalir }).click();
    await expect(page).toHaveURL(new RegExp(`${LAB_PATH}$`));
  });

  test('HU-05-CA4 red de seguridad: con ≤ 1 s de video por delante se marca como visto (adelantar cuenta)', async ({ page, yt }) => {
    await openReady(page);
    await yt.playNearEnd(0.5);
    await expect(page.getByText(LB.estadoVideo.terminado)).toBeVisible({ timeout: 5000 });
    await expect(examLink(page)).toBeVisible();
  });

  test('HU-05-CA4 con mucho video por delante (> 1 s) no se marca como visto', async ({ page, yt }) => {
    await openReady(page);
    await yt.playNearEnd(30);
    await page.waitForTimeout(2200);
    await expect(page.getByText(LB.estadoVideo.pendiente)).toBeVisible();
    await expect(examLink(page)).toHaveCount(0);
  });

  test('HU-05-CA4 /examen sin haber visto el video vuelve al laboratorio con «Primero mirá el video»', async ({ page }) => {
    await page.goto(`${LAB_PATH}/examen`);
    await expect(page).toHaveURL(new RegExp(`${LAB_PATH}$`));
    await expect(page.getByText(LB.avisoPrimeroVideo)).toBeVisible();
    await expect(h1(page)).toHaveText(lab1.titulo);
  });

  test('HU-05-CA5 la API de YouTube no descarga: mensaje claro con «Probar de nuevo», «Verlo en YouTube» y «Ya lo vi»', async ({ page, yt }) => {
    yt.scriptMode = 'fail';
    await page.goto(LAB_PATH);
    const alert = page.getByRole('alert').filter({ hasText: V.error.titulo });
    await expect(alert).toBeVisible();
    await expect(alert).toContainText(V.error.texto);
    await expect(retry(page)).toBeVisible();
    const external = page.getByRole('link', { name: new RegExp(V.error.botonYouTube) });
    await expect(external).toHaveAttribute('href', `https://www.youtube.com/shorts/${lab1.video.youtubeId}`);
    await expect(external).toHaveAttribute('target', '_blank');
    await expect(external).toHaveAttribute('rel', /noopener/);
    await expect(external).toContainText(V.error.avisoPestanaNueva);
    await expect(yaLoVi(page)).toBeVisible();
    await expect(yaLoVi(page)).toHaveAccessibleDescription(V.error.ayudaYaLoVi);
    // El resto de la pantalla sigue en pie y el examen no está disponible.
    await expect(h1(page)).toHaveText(lab1.titulo);
    await expect(examButton(page)).toHaveAttribute('aria-disabled', 'true');
  });

  test('HU-05-CA5 el reproductor informa error 150 (no permite incrustar): mismas opciones', async ({ page, yt }) => {
    await yt.setPlayerMode('error');
    await page.goto(LAB_PATH);
    await expect(page.getByRole('alert').filter({ hasText: V.error.titulo })).toBeVisible();
    await expect(retry(page)).toBeVisible();
    await expect(page.getByRole('link', { name: new RegExp(V.error.botonYouTube) })).toBeVisible();
    await expect(yaLoVi(page)).toBeVisible();
  });

  test('HU-05-CA5 el reproductor tarda más de 10 s: pasa a estado de error', async ({ page, yt }) => {
    await yt.setPlayerMode('silent');
    await page.clock.install();
    await page.goto(LAB_PATH);
    await expect(loading(page)).toBeVisible();
    await page.clock.fastForward(9_000);
    await expect(loading(page)).toBeVisible();
    await page.clock.fastForward(2_000);
    await expect(page.getByRole('alert').filter({ hasText: V.error.titulo })).toBeVisible();
    await expect(yaLoVi(page)).toBeVisible();
  });

  test('HU-05-CA5 «Ya lo vi» habilita el examen y guarda el origen manual', async ({ page, yt }) => {
    yt.scriptMode = 'fail';
    await page.goto(LAB_PATH);
    await yaLoVi(page).click();
    await expect(examLink(page)).toBeVisible();
    await expect(page.getByText(LB.estadoVideo.terminado)).toBeVisible();
    const saved = JSON.parse((await storedProgress(page))!);
    expect(saved.laboratorios[lab1.id].videoVisto).toBe(true);
    expect(saved.laboratorios[lab1.id].videoVistoOrigen).toBe('manual');
    await examLink(page).click();
    await expect(page).toHaveURL(new RegExp(`${LAB_PATH}/examen$`));
    await expect(page.getByText(fmt(interfaz.examen.contador, { actual: 1, total: lab1.examen.preguntas.length }), { exact: true }).first()).toBeVisible();
  });

  test('HU-05-CA5/CA6 «Probar de nuevo»: si ahora carga, el error y «Ya lo vi» desaparecen; si vuelve a fallar, siguen', async ({ page, yt }) => {
    yt.scriptMode = 'fail';
    await page.goto(LAB_PATH);
    await expect(yaLoVi(page)).toBeVisible();
    await retry(page).click();
    // Sigue fallando: vuelve el error.
    await expect(page.getByRole('alert').filter({ hasText: V.error.titulo })).toBeVisible();
    await expect(yaLoVi(page)).toBeVisible();
    yt.scriptMode = 'ok';
    await retry(page).click();
    await expect(page.locator('iframe')).toBeVisible();
    await expect(page.getByRole('alert').filter({ hasText: V.error.titulo })).toHaveCount(0);
    await expect(loading(page)).toHaveCount(0);
    await expect(yaLoVi(page)).toHaveCount(0);
    await expect(retry(page)).toHaveCount(0);
    expect(yt.scriptRequests).toBeGreaterThanOrEqual(3);
  });

  test('HU-05-CA6 si el video carga bien «Ya lo vi» no existe (ni cargando ni listo)', async ({ page, yt }) => {
    await yt.setPlayerMode('silent');
    await page.goto(LAB_PATH);
    await expect(loading(page)).toBeVisible();
    await expect(yaLoVi(page)).toHaveCount(0);
    await yt.setPlayerMode('ready');
    await page.reload();
    await expect(loading(page)).toHaveCount(0);
    await expect(yaLoVi(page)).toHaveCount(0);
    await expect(page.getByText(V.error.botonYaLoVi, { exact: true })).toHaveCount(0);
  });

  test('HU-05-CA7 laboratorio ya visto: examen disponible desde el inicio y mensaje «Video visto…»', async ({ page, yt }) => {
    yt.scriptMode = 'fail'; // no se depende de YouTube para habilitarlo
    await seedProgress(page, [{ id: lab1.id }]);
    await page.goto(LAB_PATH);
    await expect(examLink(page)).toBeVisible();
    await expect(page.getByText(LB.estadoVideo.yaVisto)).toBeVisible();
    await expect(page.getByText(LB.estadoVideo.terminado)).toHaveCount(0);
  });

  // La parte «aprobado» de HU-05-CA7 pasó a HU-08-CA10 (Sprint 3), verificada en e2e/examen.spec.ts y acá.
  test('HU-08-CA10 (antes HU-05-CA7, parte aprobado) se ve la mejor nota y «Hacer el examen de nuevo»', async ({ page }) => {
    await seedProgress(page, [{ id: lab1.id, aprobado: true, nota: 83 }]);
    await page.goto(LAB_PATH);
    await expect(page.getByText(fmt(LB.aprobado.texto, { nota: 83 }))).toBeVisible();
    const again = page.getByRole('main').getByRole('link', { name: LB.aprobado.botonRepetir });
    await expect(again).toHaveAttribute('href', `${LAB_PATH}/examen`);
    await expect(page.getByRole('main').getByRole('link', { name: LB.botonExamen, exact: true })).toHaveCount(0);
  });

  test('HU-05-CA8 sin conexión: estado de error + franja global; al volver la conexión reintenta solo', async ({ page, context, yt }) => {
    await yt.setPlayerMode('silent');
    await page.goto(LAB_PATH);
    await expect(loading(page)).toBeVisible();
    await context.setOffline(true);
    await expect(page.getByText(interfaz.estado.sinConexion)).toBeVisible();
    await expect(page.getByRole('alert').filter({ hasText: V.error.titulo })).toBeVisible();
    await expect(retry(page)).toBeVisible();
    await expect(yaLoVi(page)).toBeVisible();
    await expect(page.getByRole('link', { name: new RegExp(V.error.botonYouTube) })).toBeVisible();
    await yt.setPlayerMode('ready');
    await context.setOffline(false);
    await expect(page.getByText(interfaz.estado.sinConexion)).toHaveCount(0);
    await expect(page.getByRole('alert').filter({ hasText: V.error.titulo })).toHaveCount(0);
    await expect(page.locator('iframe')).toBeVisible();
    await expect(yaLoVi(page)).toHaveCount(0);
  });

  test('HU-05-CA8 sin conexión con el video ya visto: el examen sigue disponible', async ({ page, context, yt }) => {
    await seedProgress(page, [{ id: lab1.id }]);
    await yt.setPlayerMode('silent');
    await page.goto(LAB_PATH);
    await expect(examLink(page)).toBeVisible(); // pantalla ya cargada antes de cortar la conexión
    await context.setOffline(true);
    await expect(page.getByText(interfaz.estado.sinConexion)).toBeVisible();
    await expect(examLink(page)).toBeVisible();
    await context.setOffline(false);
  });

  for (const [width, height] of [
    [375, 667],
    [768, 900],
    [1280, 800],
  ] as const) {
    test(`HU-05-CA9 a ${width} px: 9:16, alto ≤ 75 %, columnas según el ancho, sin scroll horizontal`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await openReady(page);
      const box = (await page.locator('iframe').boundingBox())!;
      expect(box.width / box.height).toBeGreaterThan(0.54);
      expect(box.width / box.height).toBeLessThan(0.58);
      // Celular: alto ≤ 75 % de la pantalla (CA9). Desde 768 px rige ux.md §6.2: alto máx. = 100svh - 180 px.
      expect(box.height).toBeLessThanOrEqual(width < 768 ? height * 0.75 + 1 : height - 180 + 1);
      const title = (await h1(page).boundingBox())!;
      if (width >= 768) {
        // Dos columnas: video a la izquierda, texto a la derecha.
        expect(box.x + box.width).toBeLessThanOrEqual(title.x + 1);
      } else {
        // Apilado: el video queda debajo del título y centrado.
        expect(box.y).toBeGreaterThan(title.y + title.height - 1);
        const center = box.x + box.width / 2;
        expect(Math.abs(center - width / 2)).toBeLessThan(width * 0.1);
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  for (const width of [320, 375]) {
    test(`HU-05-CA9 a ${width} px el estado de error del video no genera scroll horizontal`, async ({ page, yt }) => {
      yt.scriptMode = 'fail';
      await page.setViewportSize({ width, height: 700 });
      await page.goto(LAB_PATH);
      await expect(yaLoVi(page)).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('HU-05-CA10 pestaña «Laboratorios» marcada, foco en h1 y título de pestaña', async ({ page }) => {
    await page.goto('/laboratorios');
    await page.getByRole('link', { name: cardName(lab1, interfaz.laboratorios.estados.noIniciado) }).click();
    await expect(h1(page)).toHaveText(lab1.titulo);
    await expect(h1(page)).toBeFocused();
    await expect(page).toHaveTitle(fmt(interfaz.comun.tituloPagina.laboratorio, { tituloLaboratorio: lab1.titulo }));
    await expect(mainNav(page).locator('[aria-current="page"]')).toContainText(interfaz.comun.nav.laboratorios);
  });
});

test.describe('HU-06 Progreso del video', () => {
  test('HU-06-CA1 ver el video → «Video visto» en el catálogo, también tras recargar y reabrir', async ({ page, yt, context }) => {
    await openReady(page);
    await yt.end();
    await expect(examLink(page)).toBeVisible();
    await page.getByRole('link', { name: LB.volver }).click();
    const seen = page.getByRole('link', { name: cardName(lab1, interfaz.laboratorios.estados.videoVisto) });
    await expect(seen).toBeVisible();
    await expect(seen).toContainText(interfaz.laboratorios.botonTarjeta.videoVisto);
    await page.reload();
    await expect(page.getByRole('link', { name: cardName(lab1, interfaz.laboratorios.estados.videoVisto) })).toBeVisible();
    // «Reabrir la app»: página nueva en el mismo navegador (mismo localStorage).
    const reopened = await context.newPage();
    await reopened.goto('/laboratorios');
    await expect(reopened.getByRole('link', { name: cardName(lab1, interfaz.laboratorios.estados.videoVisto) })).toBeVisible();
    // Los otros dos siguen «No iniciado».
    for (const lab of labs.slice(1)) {
      await expect(reopened.getByRole('link', { name: cardName(lab, interfaz.laboratorios.estados.noIniciado) })).toBeVisible();
    }
    await reopened.close();
  });

  test('HU-06-CA1 recargar el laboratorio visto: «Video visto…» y examen disponible', async ({ page, yt }) => {
    await openReady(page);
    await yt.end();
    await expect(examLink(page)).toBeVisible();
    await page.reload();
    await expect(page.getByText(LB.estadoVideo.yaVisto)).toBeVisible();
    await expect(examLink(page)).toBeVisible();
  });

  test('HU-06-CA8 marcar visto es idempotente: repetir no cambia la fecha y no pisa «Aprobado»', async ({ page, yt }) => {
    await openReady(page);
    await yt.end();
    await expect(examLink(page)).toBeVisible();
    const first = JSON.parse((await storedProgress(page))!).laboratorios[lab1.id];
    await page.waitForTimeout(1100);
    await yt.end();
    await yt.end();
    const second = JSON.parse((await storedProgress(page))!).laboratorios[lab1.id];
    expect(second.videoVisto).toBe(true);
    expect(second.videoVistoEn).toBe(first.videoVistoEn);
  });

  test('HU-06-CA8 terminar de nuevo un video de un laboratorio aprobado no borra la nota ni el aprobado', async ({ page, yt }) => {
    await seedProgress(page, [{ id: lab1.id, aprobado: true, nota: 83 }]);
    await openReady(page);
    await yt.end();
    const saved = JSON.parse((await storedProgress(page))!).laboratorios[lab1.id];
    expect(saved.aprobado).toBe(true);
    expect(saved.mejorNota).toBe(83);
    await page.goto('/laboratorios');
    await expect(page.getByRole('link', { name: cardName(lab1, interfaz.laboratorios.estados.aprobado) })).toBeVisible();
  });

  test('HU-06-CA5 sin guardado: el video queda visto en memoria mientras no se recarga', async ({ page, yt }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('lleno', 'QuotaExceededError');
      };
    });
    await openReady(page);
    await yt.end();
    await expect(examLink(page)).toBeVisible();
    await page.getByRole('link', { name: LB.volver }).click();
    await expect(page.getByText(interfaz.laboratorios.avisos.sinGuardado)).toBeVisible();
    await expect(page.getByRole('link', { name: cardName(lab1, interfaz.laboratorios.estados.videoVisto) })).toBeVisible();
  });
});
