// HU-07 Rendir el examen (P5, D2) y HU-08 Ver mi resultado (P6, P4 aprobado, P3).
// Las preguntas y respuestas correctas salen del JSON del laboratorio; no se copian textos.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { test, expect, interfaz, labs, lab1, fmt, h1, mainNav, seedProgress, storedProgress } from './helpers';
import {
  X, R, LB, CAT, questionsOf, labPath, examPath, resultPath, requiredFor, percentOf, examNext,
  examSeeResult, examPrevious, examExit, dialogStay, dialogLeave, counter, examLinkIn, savedLab,
  noHorizontalScroll, openExamFromLab, openExamDirect, currentQuestion, choose, takeExam, readOrder, leaveExam,
  level1, level2,
} from './examen-helpers';

const TOTAL = questionsOf(lab1).length;
const REQUIRED = requiredFor(TOTAL);
const labCard = (lab: any, estado: string) => new RegExp(`${lab.titulo}.*${estado}`);

test.describe('HU-07 Examen (P5)', () => {
  test('HU-07-CA2 una pregunta por pantalla, «Pregunta N de M», barra de progreso y radios agrupados', async ({ page }) => {
    await openExamFromLab(page, lab1);
    const q = await currentQuestion(page, lab1);
    await expect(counter(page, 1, TOTAL)).toBeVisible();
    const bar = page.getByRole('progressbar', { name: X.progresoEtiqueta });
    await expect(bar).toHaveAttribute('aria-valuenow', '1');
    await expect(bar).toHaveAttribute('aria-valuemax', String(TOTAL));
    const group = page.getByRole('group', { name: q.enunciado });
    await expect(group.getByRole('radio')).toHaveCount(q.opciones.length);
    for (const o of q.opciones) await expect(page.getByRole('radio', { name: o.texto, exact: true })).toBeVisible();
    // Solo una pregunta a la vez.
    await expect(h1(page)).toHaveCount(1);
    await expect(page.getByRole('radio')).toHaveCount(q.opciones.length);
    // Avanza y el avance sube.
    await choose(page, q, 'correct');
    await examNext(page).click();
    await expect(counter(page, 2, TOTAL)).toBeVisible();
    await expect(bar).toHaveAttribute('aria-valuenow', '2');
  });

  test('HU-07-CA3 sin elegir no avanza (aria-disabled + ayuda); elegir no avanza solo; última dice «Ver mi resultado»', async ({ page }) => {
    await openExamFromLab(page, lab1);
    const next = examNext(page);
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByText(X.ayudaElegir)).toBeVisible();
    await expect(next).toHaveAccessibleDescription(X.ayudaElegir);
    const first = await currentQuestion(page, lab1);
    await next.focus();
    await expect(next).toBeFocused();
    await next.click({ force: true });
    await page.keyboard.press('Enter');
    await expect(counter(page, 1, TOTAL)).toBeVisible();
    expect((await currentQuestion(page, lab1)).id).toBe(first.id);
    // Elegir habilita, pero no avanza solo.
    await choose(page, first, 'correct');
    await expect(next).not.toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByText(X.ayudaElegir)).toHaveCount(0);
    await page.waitForTimeout(500);
    await expect(counter(page, 1, TOTAL)).toBeVisible();
    // En las anteriores a la última dice «Siguiente»; en la última, «Ver mi resultado».
    for (let i = 1; i < TOTAL; i++) {
      await next.click();
      await counter(page, i + 1, TOTAL).waitFor();
      const button = i + 1 === TOTAL ? examSeeResult(page) : next;
      await expect(button).toHaveAttribute('aria-disabled', 'true'); // la pregunta nueva empieza sin respuesta
      await choose(page, await currentQuestion(page, lab1), 'correct');
    }
    await expect(examSeeResult(page)).toBeVisible();
    await expect(examNext(page)).toHaveCount(0);
  });

  test('HU-07-CA4 el orden de preguntas y opciones cambia entre intentos', async ({ page }) => {
    await openExamFromLab(page, lab1);
    const orders: string[] = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      orders.push((await readOrder(page, lab1)).join('#'));
      await leaveExam(page);
      await expect(page).toHaveURL(new RegExp(`${labPath(lab1)}$`));
      await examLinkIn(page).click();
      await counter(page, 1, TOTAL).waitFor();
    }
    expect(new Set(orders).size, 'se esperan órdenes distintos entre intentos').toBeGreaterThan(1);
  });

  test('HU-07-CA4 dentro de un intento el orden es fijo al ir y volver', async ({ page }) => {
    await openExamFromLab(page, lab1);
    const seen: string[] = [];
    const options: string[] = [];
    const steps = Math.min(3, TOTAL - 1);
    for (let i = 0; i < steps; i++) {
      const q = await currentQuestion(page, lab1);
      seen.push(q.id);
      options.push((await page.locator('main label').allInnerTexts()).join('|'));
      await choose(page, q, 'correct');
      await examNext(page).click();
      await counter(page, i + 2, TOTAL).waitFor();
    }
    for (let i = seen.length - 1; i >= 0; i--) {
      await examPrevious(page).click();
      await counter(page, i + 1, TOTAL).waitFor();
      expect((await currentQuestion(page, lab1)).id).toBe(seen[i]);
      expect((await page.locator('main label').allInnerTexts()).join('|')).toBe(options[i]);
    }
  });

  test('HU-07-CA6 «Anterior» conserva las respuestas, permite cambiarlas y no aparece en la pregunta 1', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await expect(examPrevious(page)).toHaveCount(0);
    const q1 = await currentQuestion(page, lab1);
    const a1 = await choose(page, q1, 'correct');
    await examNext(page).click();
    await counter(page, 2, TOTAL).waitFor();
    const q2 = await currentQuestion(page, lab1);
    const a2 = await choose(page, q2, 'wrong');
    await examNext(page).click();
    await counter(page, 3, TOTAL).waitFor();
    await examPrevious(page).click();
    await counter(page, 2, TOTAL).waitFor();
    await expect(page.getByRole('radio', { name: a2.texto, exact: true })).toBeChecked();
    // Cambia la respuesta de la 2 y vuelve a la 1.
    const a2b = await choose(page, q2, 'correct');
    await examPrevious(page).click();
    await counter(page, 1, TOTAL).waitFor();
    await expect(examPrevious(page)).toHaveCount(0);
    await expect(page.getByRole('radio', { name: a1.texto, exact: true })).toBeChecked();
    // Avanza de nuevo: las respuestas siguen como se dejaron.
    await examNext(page).click();
    await counter(page, 2, TOTAL).waitFor();
    await expect(page.getByRole('radio', { name: a2b.texto, exact: true })).toBeChecked();
    await expect(page.getByRole('radio', { name: a2.texto, exact: true })).not.toBeChecked();
  });

  test('HU-07-CA7 «Salir del examen»: D2 con foco en «Seguir», Esc sigue con las respuestas; «Salir y perder» vuelve a P4 sin guardar', async ({ page }) => {
    await openExamFromLab(page, lab1);
    const q1 = await currentQuestion(page, lab1);
    const a1 = await choose(page, q1, 'correct');
    await examNext(page).click();
    await counter(page, 2, TOTAL).waitFor();
    await examExit(page).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(X.dialogoSalir.titulo);
    await expect(dialog).toContainText(X.dialogoSalir.texto);
    await expect(dialogStay(page)).toBeFocused();
    // Esc = seguir con el examen; el foco vuelve al botón que abrió el diálogo.
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(examExit(page)).toBeFocused();
    await expect(counter(page, 2, TOTAL)).toBeVisible();
    // «Seguir con el examen» también cierra y conserva las respuestas.
    await examExit(page).click();
    await dialogStay(page).click();
    await expect(dialog).toHaveCount(0);
    await examPrevious(page).click();
    await expect(page.getByRole('radio', { name: a1.texto, exact: true })).toBeChecked();
    // Salir y perder: vuelve a P4 y no guarda nada.
    await examExit(page).click();
    await dialogLeave(page).click();
    await expect(page).toHaveURL(new RegExp(`${labPath(lab1)}$`));
    await expect(h1(page)).toHaveText(lab1.titulo);
    const saved = await savedLab(page, lab1);
    expect(saved.intentos).toBe(0);
    expect(saved.mejorNota).toBeUndefined();
    expect(saved.aprobado).toBe(false);
    // Un intento abandonado no deja resultado: /resultado manda a P4 con aviso.
    await page.goto(resultPath(lab1));
    await expect(page).toHaveURL(new RegExp(`${labPath(lab1)}$`));
    await expect(page.getByText(R.noDisponible)).toBeVisible();
  });

  test('HU-07-CA7 el diálogo D2 atrapa el foco con Tab', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await examExit(page).click();
    await expect(dialogStay(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialogLeave(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialogStay(page)).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialogLeave(page)).toBeFocused();
  });

  test('HU-07-CA7 «atrás» del navegador abre D2: seguir se queda, confirmar vuelve a P4 sin guardar', async ({ page }) => {
    await openExamFromLab(page, lab1);
    const q1 = await currentQuestion(page, lab1);
    const a1 = await choose(page, q1, 'correct');
    await page.goBack();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(dialogStay(page)).toBeFocused();
    await dialogStay(page).click();
    await expect(page).toHaveURL(new RegExp(`${examPath(lab1)}$`));
    await expect(page.getByRole('radio', { name: a1.texto, exact: true })).toBeChecked();
    await page.goBack();
    await expect(page.getByRole('dialog')).toBeVisible();
    await dialogLeave(page).click();
    await expect(page).toHaveURL(new RegExp(`${labPath(lab1)}$`));
    await expect(h1(page)).toHaveText(lab1.titulo);
    expect((await savedLab(page, lab1)).intentos).toBe(0);
  });

  test('HU-07-CA8 con un intento en curso se pide el aviso nativo al cerrar o recargar; sin intento no', async ({ page }) => {
    const prevented = () =>
      page.evaluate(() => {
        const event = new Event('beforeunload', { cancelable: true });
        window.dispatchEvent(event);
        return event.defaultPrevented;
      });
    await openExamFromLab(page, lab1);
    expect(await prevented()).toBe(true);
    // Recargar el examen empieza uno nuevo desde la pregunta 1 (supuesto del 02).
    page.on('dialog', (d) => void d.accept());
    await choose(page, await currentQuestion(page, lab1), 'correct');
    await examNext(page).click();
    await counter(page, 2, TOTAL).waitFor();
    await page.reload();
    await counter(page, 1, TOTAL).waitFor();
    // Después de salir del examen ya no se pide.
    await leaveExam(page);
    await expect(h1(page)).toHaveText(lab1.titulo);
    expect(await prevented()).toBe(false);
  });

  test('HU-07-CA9 modo concentración: sin navegación principal, sin corrección ni límite de tiempo', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await expect(mainNav(page)).toHaveCount(0);
    await expect(page.getByRole('contentinfo')).toHaveCount(0);
    await expect(page.getByText(fmt(X.encabezado, { tituloLaboratorio: lab1.titulo }))).toBeVisible();
    await expect(examExit(page)).toBeVisible();
    const q = await currentQuestion(page, lab1);
    await choose(page, q, 'wrong');
    // Sin corrección: no aparece la explicación ni «Respuesta correcta».
    await expect(page.getByRole('main')).not.toContainText(q.explicacion);
    await expect(page.getByRole('main')).not.toContainText(R.repaso.respuestaCorrecta);
    await expect(page.getByRole('timer')).toHaveCount(0);
    // Sin límite de tiempo: pasa un rato y el examen sigue ahí.
    await page.waitForTimeout(1500);
    await expect(counter(page, 1, TOTAL)).toBeVisible();
  });

  test('HU-07-CA10 /examen con el video no visto vuelve a P4 con el aviso y no inicia intento', async ({ page }) => {
    for (const lab of labs) {
      await page.goto(examPath(lab));
      await expect(page).toHaveURL(new RegExp(`${labPath(lab)}$`));
      await expect(page.getByText(LB.avisoPrimeroVideo)).toBeVisible();
      await expect(h1(page)).toHaveText(lab.titulo);
      expect(await storedProgress(page)).toBeNull(); // no se guardó ningún intento
    }
    // Con otro laboratorio visto, éste sigue sin dejar entrar.
    await seedProgress(page, [{ id: labs[1].id }]);
    await page.goto(examPath(lab1));
    await expect(page).toHaveURL(new RegExp(`${labPath(lab1)}$`));
    await expect(page.getByText(LB.avisoPrimeroVideo)).toBeVisible();
  });

  test('HU-07-CA11 laboratorio inexistente en /examen y /resultado → P8 variante «laboratorio»', async ({ page }) => {
    for (const path of ['/laboratorios/no-existe/examen', '/laboratorios/no-existe/resultado']) {
      await page.goto(path);
      await expect(h1(page)).toHaveText(interfaz.noEncontrada.laboratorio.titulo);
    }
  });

  test('HU-07-CA12 mientras carga el examen se ve «Cargando…» y luego la primera pregunta', async ({ page }) => {
    await seedProgress(page, [{ id: lab1.id }]);
    // Se demora la descarga del trozo de código del examen para ver el estado de carga.
    await page.route(/\/assets\/ExamPage-.*\.js$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.goto(examPath(lab1), { waitUntil: 'commit' });
    await expect(page.getByText(interfaz.estado.cargando, { exact: true })).toBeVisible();
    await counter(page, 1, TOTAL).waitFor();
    await expect(page.getByText(interfaz.estado.cargando, { exact: true })).toHaveCount(0);
  });

  test('HU-07-CA13 foco al enunciado, título de pestaña y manejo con teclado', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await expect(h1(page)).toBeFocused();
    await expect(page).toHaveTitle(fmt(interfaz.comun.tituloPagina.examen, { tituloLaboratorio: lab1.titulo }));
    // Teclado: Tab llega a una opción, Espacio la elige, Tab al botón y Enter avanza.
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      if ((await page.locator('input[type=radio]:focus').count()) > 0) break;
    }
    await expect(page.locator('input[type=radio]:focus')).toHaveCount(1);
    await page.keyboard.press('Space');
    await expect(page.locator('input[type=radio]:checked')).toHaveCount(1);
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('input[type=radio]:checked')).toHaveCount(1);
    await page.keyboard.press('Tab');
    await expect(examNext(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await counter(page, 2, TOTAL).waitFor();
    await expect(h1(page)).toBeFocused(); // el foco sigue al nuevo enunciado
  });

  test('HU-07-CA13 opciones de al menos 56 px y selección con icono (no solo color)', async ({ page }) => {
    await openExamFromLab(page, lab1);
    const labels = page.locator('main label');
    const count = await labels.count();
    expect(count).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < count; i++) {
      const box = (await labels.nth(i).boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(55.5);
    }
    await expect(page.locator('main label svg')).toHaveCount(0);
    await choose(page, await currentQuestion(page, lab1), 'correct');
    await expect(page.locator('main label svg')).toHaveCount(1);
  });

  for (const width of [320, 375, 768, 1280]) {
    test(`HU-07-CA13 a ${width} px sin scroll horizontal (pregunta, ayuda y diálogo D2)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openExamFromLab(page, lab1);
      await noHorizontalScroll(page);
      await choose(page, await currentQuestion(page, lab1), 'correct');
      await examNext(page).click();
      await counter(page, 2, TOTAL).waitFor();
      await noHorizontalScroll(page);
      await examExit(page).click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await noHorizontalScroll(page);
    });
  }

  test('HU-07 los 3 laboratorios tienen su examen con su título', async ({ page }) => {
    for (const lab of labs) {
      await openExamDirect(page, lab);
      await expect(page.getByText(fmt(X.encabezado, { tituloLaboratorio: lab.titulo }))).toBeVisible();
      await currentQuestion(page, lab);
    }
  });
});

test.describe('HU-08 Resultado (P6)', () => {
  test('HU-08-CA1/CA5 con las mínimas correctas aprueba: nota, cantidad, aviso, foco y anuncio', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await takeExam(page, lab1, REQUIRED);
    const percent = percentOf(REQUIRED, TOTAL);
    const main = page.getByRole('main');
    await expect(main).toContainText(fmt(R.nota, { nota: percent }));
    await expect(main).toContainText(fmt(R.correctas, { correctas: REQUIRED, total: TOTAL }));
    await expect(main).toContainText(R.aprobaste.titulo);
    await expect(main).not.toContainText(R.noAprobaste.titulo);
    await expect(h1(page)).toBeFocused();
    await expect(h1(page)).toHaveAccessibleDescription(fmt(R.anuncio.aprobaste, { nota: percent, correctas: REQUIRED, total: TOTAL }));
    await expect(page).toHaveTitle(fmt(interfaz.comun.tituloPagina.resultado, { tituloLaboratorio: lab1.titulo }));
    await expect(mainNav(page)).toBeVisible();
  });

  test('HU-08-CA5 con una menos que las mínimas NO aprueba (70 % con enteros)', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await takeExam(page, lab1, REQUIRED - 1);
    const percent = percentOf(REQUIRED - 1, TOTAL);
    const main = page.getByRole('main');
    await expect(main).toContainText(R.noAprobaste.titulo);
    await expect(main).not.toContainText(R.aprobaste.titulo);
    await expect(main).toContainText(fmt(R.nota, { nota: percent }));
    await expect(main).toContainText(fmt(R.noAprobaste.paraAprobar, { necesarias: REQUIRED, total: TOTAL }));
    await expect(main).toContainText(R.noAprobaste.animo);
    await expect(h1(page)).toHaveAccessibleDescription(
      fmt(R.anuncio.noAprobaste, { nota: percent, correctas: REQUIRED - 1, total: TOTAL }),
    );
    const saved = await savedLab(page, lab1);
    expect(saved.aprobado).toBe(false);
    expect(saved.intentos).toBe(1);
  });

  test('HU-08-CA5 el umbral es el correcto en los otros laboratorios (correctas × 10 ≥ total × 7)', async ({ page }) => {
    test.setTimeout(90_000); // test largo: varios exámenes seguidos
    for (const lab of labs.slice(1)) {
      const total = questionsOf(lab).length;
      const req = requiredFor(total);
      expect(req * 10).toBeGreaterThanOrEqual(total * 7);
      expect((req - 1) * 10).toBeLessThan(total * 7);
      await openExamDirect(page, lab);
      await takeExam(page, lab, req - 1);
      await expect(page.getByRole('main')).toContainText(R.noAprobaste.titulo);
      await page.goto(examPath(lab));
      await counter(page, 1, total).waitFor();
      await takeExam(page, lab, req);
      await expect(page.getByRole('main')).toContainText(R.aprobaste.titulo);
    }
  });

  test('HU-08-CA2 por cada error: enunciado, mi respuesta, la correcta y la explicación; sin «minuto del video»', async ({ page }) => {
    await openExamFromLab(page, lab1);
    const wrong = Math.min(3, TOTAL);
    const mistakes = await takeExam(page, lab1, TOTAL - wrong);
    const review = page.getByRole('region', { name: fmt(R.repaso.titulo, { cantidad: wrong }) });
    await expect(review).toBeVisible();
    await expect(review.getByRole('listitem')).toHaveCount(wrong);
    for (const { q, chosen } of mistakes) {
      const item = review.getByRole('listitem').filter({ hasText: q.explicacion });
      await expect(item).toContainText(q.enunciado);
      await expect(item).toContainText(R.repaso.tuRespuesta);
      await expect(item).toContainText(chosen.texto);
      await expect(item).toContainText(R.repaso.respuestaCorrecta);
      await expect(item).toContainText(q.opciones.find((o: any) => o.id === q.correcta).texto);
      await expect(item).toContainText(R.repaso.porQue);
    }
    await expect(page.getByRole('main')).not.toContainText(/minuto del video|ver en el minuto/i);
    expect(JSON.stringify(R)).not.toMatch(/minuto/i);
  });

  test('HU-08-CA2 con 100 % no hay lista de repaso y se felicita', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await takeExam(page, lab1, TOTAL);
    await expect(page.getByRole('main')).toContainText(fmt(R.nota, { nota: 100 }));
    await expect(page.getByRole('main')).toContainText(R.todasBien);
    await expect(page.getByRole('region', { name: /Para repasar/ })).toHaveCount(0);
    await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(0);
  });

  test('HU-08-CA3 no aprobó: «Intentar de nuevo» (sin límite, intento limpio) y «Volver a ver el video»', async ({ page }) => {
    test.setTimeout(90_000); // test largo: varios exámenes seguidos
    await openExamFromLab(page, lab1);
    await takeExam(page, lab1, 0);
    const retry = page.getByRole('link', { name: R.botonReintentar });
    await expect(retry).toHaveAttribute('href', examPath(lab1));
    await expect(page.getByRole('link', { name: R.botonVideo })).toHaveAttribute('href', labPath(lab1));
    await expect(page.getByRole('link', { name: R.botonLaboratorios })).toHaveAttribute('href', '/laboratorios');
    await expect(page.getByRole('link', { name: LB.aprobado.botonRepetir })).toHaveCount(0);
    for (let i = 0; i < 3; i++) {
      await page.getByRole('link', { name: R.botonReintentar }).click();
      await counter(page, 1, TOTAL).waitFor();
      await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
      await takeExam(page, lab1, 0);
    }
    expect((await savedLab(page, lab1)).intentos).toBe(4);
    await page.getByRole('link', { name: R.botonVideo }).click();
    await expect(page).toHaveURL(new RegExp(`${labPath(lab1)}$`));
    await expect(h1(page)).toHaveText(lab1.titulo);
  });

  test('HU-08-CA4/CA12 aprobó: se guarda mejor nota, intentos y fecha; sobrevive a recargar; botones primario y secundario', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await takeExam(page, lab1, REQUIRED);
    const primary = page.getByRole('link', { name: R.botonLaboratorios });
    const secondary = page.getByRole('link', { name: LB.aprobado.botonRepetir });
    await expect(primary).toHaveAttribute('href', '/laboratorios');
    await expect(secondary).toHaveAttribute('href', examPath(lab1));
    await expect(page.getByRole('link', { name: R.botonReintentar })).toHaveCount(0);
    const saved = await savedLab(page, lab1);
    expect(saved).toMatchObject({ aprobado: true, mejorNota: percentOf(REQUIRED, TOTAL), intentos: 1, videoVisto: true });
    expect(Date.parse(saved.aprobadoEn)).not.toBeNaN();
    await page.goto('/laboratorios');
    await expect(page.getByRole('link', { name: labCard(lab1, CAT.estados.aprobado) })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('link', { name: labCard(lab1, CAT.estados.aprobado) })).toBeVisible();
    expect((await savedLab(page, lab1)).mejorNota).toBe(percentOf(REQUIRED, TOTAL));
  });

  test('HU-08-CA6 la mejor nota solo sube; cada intento terminado suma 1 y el abandonado no suma', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await takeExam(page, lab1, REQUIRED);
    const low = percentOf(REQUIRED, TOTAL);
    expect(await savedLab(page, lab1)).toMatchObject({ mejorNota: low, intentos: 1 });
    // Intento abandonado: no suma.
    await page.getByRole('link', { name: LB.aprobado.botonRepetir }).click();
    await counter(page, 1, TOTAL).waitFor();
    await choose(page, await currentQuestion(page, lab1), 'correct');
    await leaveExam(page);
    expect(await savedLab(page, lab1)).toMatchObject({ mejorNota: low, intentos: 1 });
    // Sube: todas correctas.
    await page.getByRole('main').getByRole('link', { name: LB.aprobado.botonRepetir }).click();
    await counter(page, 1, TOTAL).waitFor();
    await takeExam(page, lab1, TOTAL);
    expect(await savedLab(page, lab1)).toMatchObject({ mejorNota: 100, intentos: 2, aprobado: true });
    // Un intento peor no la baja.
    await page.getByRole('link', { name: LB.aprobado.botonRepetir }).click();
    await counter(page, 1, TOTAL).waitFor();
    await takeExam(page, lab1, REQUIRED);
    expect(await savedLab(page, lab1)).toMatchObject({ mejorNota: 100, intentos: 3, aprobado: true });
    await expect(page.getByRole('main')).toContainText(fmt(R.mejorNotaSigue, { nota: 100 }));
  });

  test('HU-08-CA7 un intento peor no quita «Aprobado» y P6 dice que la mejor nota sigue', async ({ page }) => {
    await seedProgress(page, [{ id: lab1.id, aprobado: true, nota: 100 }]);
    await page.goto(labPath(lab1));
    await page.getByRole('link', { name: LB.aprobado.botonRepetir }).click();
    await counter(page, 1, TOTAL).waitFor();
    await takeExam(page, lab1, REQUIRED - 1); // no aprueba este intento
    await expect(page.getByRole('main')).toContainText(R.noAprobaste.tituloYaAprobado);
    await expect(page.getByRole('main')).toContainText(fmt(R.mejorNotaSigue, { nota: 100 }));
    expect(await savedLab(page, lab1)).toMatchObject({ aprobado: true, mejorNota: 100, intentos: 2 });
    await page.getByRole('link', { name: R.botonVideo }).click();
    await expect(page.getByText(fmt(LB.aprobado.texto, { nota: 100 }))).toBeVisible();
    await page.goto('/laboratorios');
    await expect(page.getByRole('link', { name: labCard(lab1, CAT.estados.aprobado) })).toBeVisible();
  });

  test('HU-08-CA8 recargar en /resultado vuelve a P4 con aviso; la nota aprobada guardada se ve en P4', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await takeExam(page, lab1, REQUIRED);
    await page.reload();
    await expect(page).toHaveURL(new RegExp(`${labPath(lab1)}$`));
    await expect(page.getByText(R.noDisponible)).toBeVisible();
    await expect(page.getByText(fmt(LB.aprobado.texto, { nota: percentOf(REQUIRED, TOTAL) }))).toBeVisible();
    await expect(h1(page)).toHaveText(lab1.titulo);
  });

  test('HU-08-CA9 «atrás» desde P6 vuelve a P4, no al examen', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await takeExam(page, lab1, REQUIRED);
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`${labPath(lab1)}$`));
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(h1(page)).toHaveText(lab1.titulo);
  });

  test('HU-08-CA10 P4 aprobado: «Aprobado. Tu mejor nota: X %» y «Hacer el examen de nuevo» (parte movida de HU-05-CA7)', async ({ page, yt }) => {
    yt.scriptMode = 'fail'; // no se depende de YouTube para repetir el examen
    await seedProgress(page, [{ id: lab1.id, aprobado: true, nota: 83 }]);
    await page.goto(labPath(lab1));
    await expect(page.getByText(fmt(LB.aprobado.texto, { nota: 83 }))).toBeVisible();
    const again = page.getByRole('main').getByRole('link', { name: LB.aprobado.botonRepetir });
    await expect(again).toBeVisible();
    await expect(again).toHaveAttribute('href', examPath(lab1));
    await expect(examLinkIn(page)).toHaveCount(0);
    await again.click();
    await counter(page, 1, TOTAL).waitFor();
  });

  test('HU-08-CA11 al aprobar 1, 2 y 3 laboratorios: «N de 3 aprobados»; el Nivel 2 pasa a «Activar» solo con los 3', async ({ page }) => {
    await seedProgress(page, labs.map((l) => ({ id: l.id })));
    for (let n = 1; n <= labs.length; n++) {
      const lab = labs[n - 1];
      await page.goto(examPath(lab));
      await counter(page, 1, questionsOf(lab).length).waitFor();
      await takeExam(page, lab, questionsOf(lab).length);
      await page.getByRole('link', { name: R.botonLaboratorios }).click();
      await expect(page).toHaveURL(/\/laboratorios$/);
      await expect(level1(page)).toContainText(fmt(CAT.avance, { aprobados: n, total: labs.length }));
      await expect(level1(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(n));
      if (n < labs.length) {
        await expect(level2(page)).toContainText(CAT.nivelBloqueado);
        await expect(level2(page).getByRole('link', { name: CAT.nivelDisponible.botonActivar })).toHaveCount(0);
      }
    }
    const activar = level2(page).getByRole('link', { name: CAT.nivelDisponible.botonActivar });
    await expect(activar).toHaveAttribute('href', '/planes');
    await expect(level2(page)).not.toContainText(CAT.nivelBloqueado);
    await activar.click();
    await expect(page).toHaveURL(/\/planes$/);
  });

  test('HU-08-CA13 sin permiso de guardado: se ve el resultado y el aviso de que no se guardó', async ({ page, yt }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('lleno', 'QuotaExceededError');
      };
    });
    await page.goto(labPath(lab1));
    await expect(page.getByText(interfaz.video.cargando)).toHaveCount(0);
    await yt.end();
    await examLinkIn(page).click();
    await counter(page, 1, TOTAL).waitFor();
    await takeExam(page, lab1, REQUIRED);
    await expect(page.getByRole('main')).toContainText(fmt(R.nota, { nota: percentOf(REQUIRED, TOTAL) }));
    await expect(page.getByRole('main')).toContainText(R.aprobaste.titulo);
    await expect(page.getByRole('alert').filter({ hasText: R.noSePudoGuardar })).toBeVisible();
  });

  test('HU-08-CA13 con el guardado normal no aparece el aviso de «no se guardó»', async ({ page }) => {
    await openExamFromLab(page, lab1);
    await takeExam(page, lab1, REQUIRED);
    await expect(page.getByText(R.noSePudoGuardar)).toHaveCount(0);
  });

  for (const width of [320, 375, 768, 1280]) {
    test(`HU-08-CA14 a ${width} px sin scroll horizontal (no aprobado con lista y aprobado)`, async ({ page }) => {
      test.setTimeout(90_000); // test largo: dos exámenes completos
      await page.setViewportSize({ width, height: 800 });
      await openExamFromLab(page, lab1);
      await takeExam(page, lab1, 0);
      await noHorizontalScroll(page);
      await page.getByRole('link', { name: R.botonReintentar }).click();
      await counter(page, 1, TOTAL).waitFor();
      await takeExam(page, lab1, TOTAL);
      await noHorizontalScroll(page);
    });
  }

  test('HU-08-CA14 el resultado de los 3 laboratorios muestra su propio título de pestaña', async ({ page }) => {
    for (const lab of labs) {
      await openExamDirect(page, lab);
      await takeExam(page, lab, questionsOf(lab).length);
      await expect(page).toHaveTitle(fmt(interfaz.comun.tituloPagina.resultado, { tituloLaboratorio: lab.titulo }));
    }
  });
});
