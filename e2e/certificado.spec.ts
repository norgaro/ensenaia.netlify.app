// HU-09 (nivel completado) y HU-10 (certificado, P7). Textos desde content/. El PDF se descarga de verdad
// y se lee su texto (e2e/pdf-text.ts). Ver docs/sprints/sprint-04/03-plan-de-pruebas.md.
import { test, expect, interfaz, labs, fmt, h1, isMobile, seedProgress, storedProgress } from './helpers';
import { counter, openExamFromLab, takeExam, questionsOf, labPath, R } from './examen-helpers';
import type { Page } from '@playwright/test';
import { pdfPageCount, pdfPageSize } from './pdf-text';
import {
  CERT, F, PDF, L, N, CODE_RE, CERT_PATH, level1, nameField, lastNameField, downloadButton, downloadAgain, changeName,
  cancelChange, zoomButton, preview, getCertificateLink, viewCertificateLink, allApproved, seedCompleted, seedIssued,
  savedCertificates, downloadPdf, longDate, pdfDate, pdfCode, fillNames, noOverflow,
} from './certificado-helpers';

const ISSUED = { nombre: 'Ana', apellido: 'Pérez', codigo: 'EIA-N1-7K3M-Q9XD', emitidoEn: '2026-03-05T12:00:00.000Z' };
const text = (lines: string[]): string => lines.join(' ');

/**
 * D-22 b: la hoja ampliada se ve completa al mayor tamaño que entra (llena el ancho o el alto del área,
 * sin desplazamiento); en celular queda en 640 px con desplazamiento propio (D-21 b).
 */
async function expectZoomedSheetSize(page: Page): Promise<void> {
  const zoomed = page.getByTestId('certificate-preview-zoomed');
  const area = page.getByRole('dialog').getByRole('region', { name: F.vistaPrevia.ampliadaEtiqueta });
  const sheet = (await zoomed.boundingBox())!;
  const box = await area.evaluate((el) => ({
    width: el.clientWidth,
    height: el.clientHeight,
    scrollWidth: el.scrollWidth,
    scrollHeight: el.scrollHeight,
  }));
  if (Math.min(box.width, (box.height * 297) / 210) < 640) {
    expect(Math.round(sheet.width)).toBe(640);
    return;
  }
  expect(box.scrollWidth).toBeLessThanOrEqual(box.width + 1);
  expect(box.scrollHeight).toBeLessThanOrEqual(box.height + 1);
  const fillsWidth = Math.abs(sheet.width - box.width) <= 2;
  const fillsHeight = Math.abs(sheet.height - box.height) <= 2;
  expect(fillsWidth || fillsHeight).toBe(true);
}

test.describe('HU-09 Completar un nivel (P6 y P3)', () => {
  test('HU-09-CA1 al aprobar el último laboratorio, P6 felicita y ofrece «Obtener mi certificado» → P7', async ({ page }) => {
    const last = labs[2];
    await openExamFromLab(page, last, [
      { id: labs[0].id, aprobado: true },
      { id: labs[1].id, aprobado: true },
    ]);
    await takeExam(page, last, questionsOf(last).length);
    await expect(page.getByText(fmt(R.nivelCompleto, { nivel: 1 }))).toBeVisible();
    const cta = page.getByRole('link', { name: R.botonCertificado, exact: true });
    await expect(cta).toHaveAttribute('href', CERT_PATH);
    await cta.click();
    await expect(page).toHaveURL(new RegExp(`${CERT_PATH}$`));
    await expect(h1(page)).toHaveText(fmt(N.felicitacion.titulo, { nivel: 1 }));
    await expect(h1(page)).toBeFocused();
  });

  test('HU-09-CA1 si el nivel ya estaba completado, P6 no repite la felicitación ni el botón', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(labPath(labs[0]));
    await page.getByRole('link', { name: interfaz.laboratorio.aprobado.botonRepetir }).click();
    await counter(page, 1, questionsOf(labs[0]).length).waitFor();
    await takeExam(page, labs[0], questionsOf(labs[0]).length);
    await expect(page.getByText(fmt(R.nivelCompleto, { nivel: 1 }))).toHaveCount(0);
    await expect(page.getByRole('link', { name: R.botonCertificado })).toHaveCount(0);
  });

  test('HU-09-CA2 con 2 de 3 aprobados no hay botón de certificado ni en P6 ni en el catálogo', async ({ page }) => {
    await openExamFromLab(page, labs[1], [{ id: labs[0].id, aprobado: true }, { id: labs[2].id }]);
    await takeExam(page, labs[1], questionsOf(labs[1]).length);
    await expect(page.getByText(fmt(R.nivelCompleto, { nivel: 1 }))).toHaveCount(0);
    await expect(page.getByRole('link', { name: R.botonCertificado })).toHaveCount(0);
    await page.getByRole('link', { name: R.botonLaboratorios }).click();
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 2, total: 3 }));
    await expect(getCertificateLink(page)).toHaveCount(0);
    await expect(viewCertificateLink(page)).toHaveCount(0);
    await expect(page.getByText(L.nivelCompletado, { exact: true })).toHaveCount(0);
  });

  for (const approved of [0, 1]) {
    test(`HU-09-CA2 con ${approved} de 3 aprobados el catálogo no muestra certificado ni «Completado»`, async ({ page }) => {
      await seedProgress(page, labs.slice(0, approved).map((lab) => ({ id: lab.id, aprobado: true })));
      await page.goto('/laboratorios');
      await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: approved, total: 3 }));
      await expect(getCertificateLink(page)).toHaveCount(0);
      await expect(page.getByText(L.nivelCompletado, { exact: true })).toHaveCount(0);
    });
  }

  test('HU-09-CA2 / CA3 nivel completado: insignia «Completado» (icono + texto), «3 de 3» y «Obtener mi certificado»', async ({ page }) => {
    await seedCompleted(page);
    await page.goto('/laboratorios');
    const badge = level1(page).getByText(L.nivelCompletado, { exact: true });
    await expect(badge).toBeVisible();
    await expect(badge.locator('svg')).toHaveCount(1);
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 3, total: 3 }));
    await expect(level1(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3');
    await expect(level1(page)).toContainText(fmt(N.felicitacion.titulo, { nivel: 1 }));
    const cta = getCertificateLink(page);
    await expect(cta).toHaveAttribute('href', CERT_PATH);
    expect((await cta.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await cta.click();
    await expect(page).toHaveURL(new RegExp(`${CERT_PATH}$`));
  });

  test('HU-09-CA3 «Reiniciar mi progreso» quita la insignia y el botón (0 de 3)', async ({ page }) => {
    await seedCompleted(page);
    await page.goto('/laboratorios');
    await expect(page.getByText(L.nivelCompletado, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: L.reiniciar.boton }).click();
    await page.getByRole('button', { name: L.reiniciar.dialogo.botonConfirmar }).click();
    await expect(page.getByText(L.reiniciar.hecho)).toBeVisible();
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 0, total: 3 }));
    await expect(page.getByText(L.nivelCompletado, { exact: true })).toHaveCount(0);
    await expect(getCertificateLink(page)).toHaveCount(0);
  });

  test('HU-09-CA4 «Completado» se deriva del progreso; el certificado emitido se conserva sin el nivel completo (D-20)', async ({ page }) => {
    await seedIssued(page, ISSUED, allApproved().slice(0, 2));
    await page.goto('/laboratorios');
    await expect(level1(page)).toContainText(fmt(L.avance, { aprobados: 2, total: 3 }));
    await expect(page.getByText(L.nivelCompletado, { exact: true })).toHaveCount(0);
    await expect(getCertificateLink(page)).toHaveCount(0);
    await expect(viewCertificateLink(page)).toHaveCount(0);
    // P7 se abre igual para volver a descargar, con solo los laboratorios que siguen aprobados.
    await page.goto(CERT_PATH);
    await expect(page).toHaveURL(new RegExp(`${CERT_PATH}$`));
    const pdf = await downloadPdf(page, downloadAgain(page));
    expect(text(pdf.lines)).toContain(`1. ${labs[0].titulo}`);
    expect(text(pdf.lines)).toContain(`2. ${labs[1].titulo}`);
    expect(text(pdf.lines)).not.toContain(`3. ${labs[2].titulo}`);
    expect(pdf.lines).toContain(pdfCode(ISSUED.codigo));
    expect(Object.keys(await savedCertificates(page))).toEqual(['1']);
  });

  test('HU-09-CA5 con el nivel completado se ve «Activar» (→ /planes) y no «Quiero más laboratorios»', async ({ page }) => {
    await seedCompleted(page);
    await page.goto('/laboratorios');
    const activar = page.getByRole('link', { name: L.nivelDisponible.botonActivar });
    await expect(activar).toHaveAttribute('href', '/planes');
    await expect(page.getByText(/Quiero más laboratorios/i)).toHaveCount(0);
  });

  test('HU-09 tras la primera descarga el catálogo ofrece «Ver mi certificado» con el código (ux §9.1.4)', async ({ page }) => {
    await seedIssued(page, ISSUED);
    await page.goto('/laboratorios');
    await expect(viewCertificateLink(page)).toHaveAttribute('href', CERT_PATH);
    await expect(getCertificateLink(page)).toHaveCount(0);
    await expect(level1(page)).toContainText(fmt(F.estados.codigo, { codigo: ISSUED.codigo }));
    await viewCertificateLink(page).click();
    await expect(page).toHaveURL(new RegExp(`${CERT_PATH}$`));
  });
});

test.describe('HU-10 Formulario, validaciones y vista previa (P7)', () => {
  test('HU-10-CA1 campos obligatorios: botón aria-disabled con ayuda; al tocarlo, errores, resumen y foco al primero', async ({ page }) => {
    let downloads = 0;
    page.on('download', () => downloads++);
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await expect(nameField(page)).toBeVisible();
    await expect(lastNameField(page)).toBeVisible();
    await expect(nameField(page)).toHaveAttribute('autocomplete', 'given-name');
    await expect(lastNameField(page)).toHaveAttribute('autocomplete', 'family-name');
    await expect(downloadButton(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByText(F.ayudaDescargar)).toBeVisible();
    await expect(page.getByText(F.errores.nombreVacio)).toHaveCount(0);
    await downloadButton(page).click({ force: true });
    await expect(page.getByText(F.errores.nombreVacio)).toBeVisible();
    await expect(page.getByText(F.errores.apellidoVacio)).toBeVisible();
    await expect(page.getByRole('alert').filter({ hasText: F.errores.resumen })).toBeVisible();
    await expect(nameField(page)).toBeFocused();
    await expect(nameField(page)).toHaveAttribute('aria-invalid', 'true');
    // Solo falta el apellido: el foco va ahí.
    await nameField(page).fill('Ana');
    await downloadButton(page).click({ force: true });
    await expect(lastNameField(page)).toBeFocused();
    await expect(page.getByText(F.errores.nombreVacio)).toHaveCount(0);
    expect(downloads).toBe(0);
    expect(await savedCertificates(page)).toEqual({});
  });

  test('HU-10-CA6 un campo de solo espacios cuenta como vacío', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await fillNames(page, '     ', 'Pérez');
    await expect(downloadButton(page)).toHaveAttribute('aria-disabled', 'true');
    await downloadButton(page).click({ force: true });
    await expect(page.getByText(F.errores.nombreVacio)).toBeVisible();
    await expect(nameField(page)).toBeFocused();
  });

  for (const bad of ['Ana3', 'Ana_', 'Ana@', '1234', 'Ana.']) {
    test(`HU-10-CA6 caracteres no permitidos («${bad}») muestran el error con icono y no descargan`, async ({ page }) => {
      let downloads = 0;
      page.on('download', () => downloads++);
      await seedCompleted(page);
      await page.goto(CERT_PATH);
      await fillNames(page, bad, 'Pérez');
      const error = page.getByText(F.errores.nombreCaracteres);
      await expect(error).toBeVisible();
      await expect(error.locator('svg')).toHaveCount(1);
      await expect(nameField(page)).toHaveAttribute('aria-invalid', 'true');
      await downloadButton(page).click();
      await expect(nameField(page)).toBeFocused();
      expect(downloads).toBe(0);
      await lastNameField(page).fill(bad);
      await nameField(page).fill('Ana');
      await expect(page.getByText(F.errores.apellidoCaracteres)).toBeVisible();
    });
  }

  test('HU-10-CA6 máximo 40: con 40 anda y avisa el límite; con 41 error y no descarga', async ({ page }) => {
    let downloads = 0;
    page.on('download', () => downloads++);
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await expect(page.getByText(F.limiteAlcanzado)).toHaveCount(0);
    await fillNames(page, 'A'.repeat(40), 'Pérez');
    await expect(page.getByText(F.limiteAlcanzado)).toBeVisible();
    await expect(page.getByText(F.errores.nombreLargo)).toHaveCount(0);
    await expect(downloadButton(page)).not.toHaveAttribute('aria-disabled', 'true');
    await nameField(page).fill('A'.repeat(41));
    await expect(page.getByText(F.errores.nombreLargo)).toBeVisible();
    await downloadButton(page).click();
    await expect(nameField(page)).toBeFocused();
    await lastNameField(page).fill('Ñ'.repeat(41));
    await expect(page.getByText(F.errores.apellidoLargo)).toBeVisible();
    expect(downloads).toBe(0);
  });

  for (const valid of ['María José', 'Ñandú', "O'Connor", 'Pérez-Gómez', 'Güemes', 'Müller', 'Ángeles']) {
    test(`HU-10-CA6 acepta «${valid}»`, async ({ page }) => {
      await seedCompleted(page);
      await page.goto(CERT_PATH);
      await fillNames(page, valid, valid);
      await expect(nameField(page)).not.toHaveAttribute('aria-invalid', 'true');
      await expect(lastNameField(page)).not.toHaveAttribute('aria-invalid', 'true');
      await expect(downloadButton(page)).not.toHaveAttribute('aria-disabled', 'true');
    });
  }

  test('HU-10-CA7 la vista previa se actualiza al escribir, no muestra código y está oculta a lectores', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await expect(preview(page)).toHaveAttribute('aria-hidden', 'true');
    await expect(preview(page)).toContainText(F.vistaPrevia.nombreDeEjemplo);
    await expect(preview(page)).toContainText(F.vistaPrevia.codigoPendiente);
    await expect(preview(page)).toContainText(fmt(PDF.motivo, { nivel: 1 }).slice(0, 30));
    await expect(preview(page)).toContainText(`1. ${labs[0].titulo}`);
    await fillNames(page, 'Ñandú', 'Güemes');
    await expect(preview(page)).toContainText('Ñandú Güemes');
    await expect(preview(page)).not.toContainText(F.vistaPrevia.nombreDeEjemplo);
    // Para lectores de pantalla: la lista «Se va a incluir», visible.
    await expect(page.getByText(fmt(F.vistaPrevia.seIncluye, { total: 3 }), { exact: true })).toBeVisible();
    // La hoja no tiene encabezados ni elementos enfocables.
    expect(await preview(page).locator('h1,h2,h3,h4,h5,h6,a,button,input,[tabindex]').count()).toBe(0);
  });

  test('HU-10-CA7 la vista previa tiene el mismo texto que el PDF', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await fillNames(page, 'María José', 'Núñez Güemes');
    const pdf = await downloadPdf(page, downloadButton(page));
    const shown = (await preview(page).locator('text').allTextContents()).map((t) => t.trim()).filter(Boolean);
    expect([...shown].sort()).toEqual([...pdf.lines].sort());
  });
});

test.describe('HU-10 Descarga del PDF (P7)', () => {
  test('HU-10-CA2 / CA3 / CA8 el PDF trae nombre con acentos y ñ, Nivel 1, los 3 laboratorios, fecha y código; archivo sin tildes', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await fillNames(page, '  María   José ', 'Núñez Güemes  ');
    const pdf = await downloadPdf(page, downloadButton(page));
    expect(pdf.fileName).toBe('Certificado-EnsenaIA-Nivel1-Maria-Jose-Nunez-Guemes.pdf');
    expect(pdf.buffer.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    expect(pdfPageCount(pdf.buffer)).toBe(1);
    const [w, h] = pdfPageSize(pdf.buffer)!;
    expect(Math.round(w)).toBe(842); // A4 apaisado
    expect(Math.round(h)).toBe(595);
    expect(pdf.lines).toContain(interfaz.comun.nombreApp);
    expect(pdf.lines).toContain(PDF.titulo);
    expect(pdf.lines).toContain(PDF.otorgadoA);
    expect(pdf.lines).toContain('María José Núñez Güemes'); // espacios de los extremos y repetidos limpios
    expect(text(pdf.lines)).toContain(fmt(PDF.motivo, { nivel: 1 }).replace(/\s+/g, ' '));
    expect(text(pdf.lines)).toContain('Nivel 1');
    expect(pdf.lines).toContain(PDF.laboratoriosTitulo);
    for (const [i, lab] of labs.entries()) expect(pdf.lines).toContain(`${i + 1}. ${lab.titulo}`);
    expect(pdf.lines).toContain(pdfDate(longDate(new Date())));
    const codeLine = pdf.lines.find((line) => line.startsWith(PDF.codigo.split('{')[0]))!;
    const code = codeLine.slice(PDF.codigo.split('{')[0].length);
    expect(code).toMatch(CODE_RE);
    expect(pdf.lines).toContain(PDF.pie);
    // Sin firma ni notas (D-18, D-19).
    expect(text(pdf.lines)).not.toMatch(/firma|%/i);
    // En pantalla: aviso de éxito con el mismo código; guardado en el navegador.
    await expect(page.getByText(F.estados.exito)).toBeVisible();
    await expect(page.getByText(fmt(F.estados.codigo, { codigo: code }), { exact: true })).toBeVisible();
    const saved = (await savedCertificates(page))['1'];
    expect(saved).toMatchObject({ nombre: 'María José', apellido: 'Núñez Güemes', codigo: code });
    expect(new Date(saved.emitidoEn).getTime()).not.toBeNaN();
    // El ejemplar para el manual ya no se copia a docs/ en cada corrida (modificaba un archivo versionado):
    // se genera en e2e/capturas-sprint5.spec.ts (@captura).
  });

  test('HU-10-CA3 nombre de archivo sin tildes ni símbolos: «María Pérez», «Ñandú O\'Connor»', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await fillNames(page, 'María', 'Pérez');
    expect((await downloadPdf(page, downloadButton(page))).fileName).toBe('Certificado-EnsenaIA-Nivel1-Maria-Perez.pdf');
    await changeName(page).click();
    await fillNames(page, 'Ñandú', "O'Connor");
    expect((await downloadPdf(page, downloadButton(page))).fileName).toBe('Certificado-EnsenaIA-Nivel1-Nandu-OConnor.pdf');
    await changeName(page).click();
    await fillNames(page, 'Ana', 'Pérez-Gómez');
    expect((await downloadPdf(page, downloadButton(page))).fileName).toBe('Certificado-EnsenaIA-Nivel1-Ana-Perez-Gomez.pdf');
  });

  test('HU-10-CA2 nombre y apellido de 40 letras cada uno: entran en el PDF completos', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    const first = 'Maria-Fernanda-Josefina-Bartolome-Ramon';
    const last = 'Gonzalez-Ruiz-Diaz-de-la-Vega-y-Montes-X';
    expect(first.length).toBeLessThanOrEqual(40);
    expect(last.length).toBeLessThanOrEqual(40);
    await fillNames(page, first, last);
    const pdf = await downloadPdf(page, downloadButton(page));
    expect(text(pdf.lines)).toContain(first);
    expect(text(pdf.lines)).toContain(last);
    expect(pdfPageCount(pdf.buffer)).toBe(1);
  });

  test('HU-10-CA4 al volver (recarga): datos guardados, «Descargar de nuevo», mismo código y misma fecha', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await fillNames(page, 'Lucía', 'Ibáñez');
    const first = await downloadPdf(page, downloadButton(page));
    const saved = (await savedCertificates(page))['1'];
    await page.reload();
    await expect(nameField(page)).toHaveCount(0);
    await expect(page.getByText(fmt(F.estados.yaEmitido, { nivel: 1, fecha: longDate(saved.emitidoEn) }))).toBeVisible();
    await expect(page.getByText(fmt(F.estados.codigo, { codigo: saved.codigo }), { exact: true })).toBeVisible();
    await expect(preview(page)).toContainText('Lucía Ibáñez');
    await expect(preview(page)).toContainText(saved.codigo);
    const again = await downloadPdf(page, downloadAgain(page));
    expect(again.fileName).toBe(first.fileName);
    expect(again.lines).toEqual(first.lines);
    expect((await savedCertificates(page))['1']).toEqual(saved);
  });

  test('HU-10-CA4 la fecha es la de la primera emisión, no la de hoy', async ({ page }) => {
    await seedIssued(page, ISSUED);
    await page.goto(CERT_PATH);
    await expect(page.getByText(fmt(F.estados.yaEmitido, { nivel: 1, fecha: longDate(ISSUED.emitidoEn) }))).toBeVisible();
    const pdf = await downloadPdf(page, downloadAgain(page));
    expect(pdf.lines).toContain(pdfDate(longDate(ISSUED.emitidoEn)));
    expect(pdf.lines).toContain(pdfCode(ISSUED.codigo));
    expect(pdf.lines).toContain('Ana Pérez');
    expect(pdf.fileName).toBe('Certificado-EnsenaIA-Nivel1-Ana-Perez.pdf');
    expect((await savedCertificates(page))['1']).toEqual(ISSUED);
  });

  test('HU-10-CA10 «Cambiar mi nombre»: el nombre cambia; el código y la fecha, no; se puede cancelar', async ({ page }) => {
    await seedIssued(page, ISSUED);
    await page.goto(CERT_PATH);
    await changeName(page).click();
    await expect(nameField(page)).toHaveValue('Ana');
    await expect(lastNameField(page)).toHaveValue('Pérez');
    await expect(page.getByText(F.cambiarNombreAyuda)).toBeVisible();
    // Cancelar: todo como estaba.
    await fillNames(page, 'Otra', 'Persona');
    await cancelChange(page).click();
    await expect(nameField(page)).toHaveCount(0);
    expect((await savedCertificates(page))['1']).toEqual(ISSUED);
    // Mismas validaciones al cambiar.
    await changeName(page).click();
    await fillNames(page, 'Ana', '');
    await downloadButton(page).click({ force: true });
    await expect(page.getByText(F.errores.apellidoVacio)).toBeVisible();
    await expect(lastNameField(page)).toBeFocused();
    // Cambio válido.
    await fillNames(page, 'Ñusta', 'Quispe');
    const pdf = await downloadPdf(page, downloadButton(page));
    expect(pdf.lines).toContain('Ñusta Quispe');
    expect(pdf.lines).toContain(pdfCode(ISSUED.codigo));
    expect(pdf.lines).toContain(pdfDate(longDate(ISSUED.emitidoEn)));
    expect(pdf.fileName).toBe('Certificado-EnsenaIA-Nivel1-Nusta-Quispe.pdf');
    expect((await savedCertificates(page))['1']).toEqual({ ...ISSUED, nombre: 'Ñusta', apellido: 'Quispe' });
    await page.reload();
    await expect(preview(page)).toContainText('Ñusta Quispe');
  });

  test('HU-10-CA12 «Reiniciar mi progreso» borra el certificado; al completar de nuevo, formulario vacío y código nuevo (D-13)', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await fillNames(page, 'Ana', 'Pérez');
    const first = await downloadPdf(page, downloadButton(page));
    const oldCode = (await savedCertificates(page))['1'].codigo;
    await page.goto('/laboratorios');
    await expect(viewCertificateLink(page)).toBeVisible();
    await page.getByRole('button', { name: L.reiniciar.boton }).click();
    await page.getByRole('button', { name: L.reiniciar.dialogo.botonConfirmar }).click();
    await expect(page.getByText(L.reiniciar.hecho)).toBeVisible();
    expect(await savedCertificates(page)).toEqual({});
    expect((await storedProgress(page)) ?? '').not.toContain(oldCode);
    // Con el nivel sin completar, P7 vuelve al catálogo.
    await page.goto(CERT_PATH);
    await expect(page).toHaveURL(/\/laboratorios$/);
    // Se vuelve a completar: formulario vacío y código distinto.
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await expect(nameField(page)).toHaveValue('');
    await expect(lastNameField(page)).toHaveValue('');
    await fillNames(page, 'Ana', 'Pérez');
    const second = await downloadPdf(page, downloadButton(page));
    const newCode = (await savedCertificates(page))['1'].codigo;
    expect(newCode).toMatch(CODE_RE);
    expect(newCode).not.toBe(oldCode);
    expect(first.lines).toContain(pdfCode(oldCode));
    expect(second.lines).toContain(pdfCode(newCode));
  });
});

test.describe('HU-10 Estados, errores y sin conexión', () => {
  test('HU-10-CA9 mientras se arma el PDF: botón «Preparando…», aria-busy y campos de solo lectura', async ({ page }) => {
    await page.route(/NotoSans-Bold.*\.ttf/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await route.continue();
    });
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await fillNames(page, 'Ana', 'Pérez');
    const downloadPromise = page.waitForEvent('download');
    await downloadButton(page).click();
    const busy = page.getByRole('button', { name: F.estados.preparando });
    await expect(busy).toBeVisible();
    await expect(busy).toHaveAttribute('aria-busy', 'true');
    await expect(busy).toHaveAttribute('aria-disabled', 'true');
    await expect(nameField(page)).toHaveAttribute('readonly', '');
    await expect(page.locator('form')).toHaveAttribute('aria-busy', 'true');
    await downloadPromise;
    await expect(page.getByText(F.estados.exito)).toBeVisible();
  });

  test('HU-10-CA9 si falla la creación: aviso de error, nada guardado y «Probar de nuevo» funciona', async ({ page }) => {
    // Falla al armar el archivo (sin ruido en la consola): se rompe la creación del enlace de descarga.
    let downloads = 0;
    page.on('download', () => downloads++);
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await page.evaluate(() => {
      const original = URL.createObjectURL.bind(URL);
      (window as unknown as { restoreBlob: () => void }).restoreBlob = () => {
        URL.createObjectURL = original;
      };
      URL.createObjectURL = () => {
        throw new Error('falla simulada');
      };
    });
    await fillNames(page, 'Ana', 'Pérez');
    await downloadButton(page).click();
    const alert = page.getByRole('alert').filter({ hasText: F.estados.error });
    await expect(alert).toBeVisible();
    expect(downloads).toBe(0);
    expect(await savedCertificates(page)).toEqual({});
    await page.evaluate(() => (window as unknown as { restoreBlob: () => void }).restoreBlob());
    const pdf = await downloadPdf(page, page.getByRole('button', { name: F.botones.reintentar, exact: true }));
    expect(pdf.lines).toContain('Ana Pérez');
    await expect(alert).toHaveCount(0);
    expect((await savedCertificates(page))['1']).toMatchObject({ nombre: 'Ana', apellido: 'Pérez' });
  });

  test('HU-10-CA9 si el navegador no puede guardar: igual se descarga y se avisa', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    // El navegador deja de guardar recién ahora (con el almacenamiento roto desde el inicio la app arranca en memoria).
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('lleno', 'QuotaExceededError');
      };
    });
    await fillNames(page, 'Ana', 'Pérez');
    const pdf = await downloadPdf(page, downloadButton(page));
    expect(pdf.lines).toContain('Ana Pérez');
    await expect(page.getByText(F.estados.noSeGuardo)).toBeVisible();
    await expect(page.getByText(F.estados.exito)).toBeVisible();
  });

  test('HU-10-CA13 sin internet (franja visible): formulario, vista previa y descarga funcionan', async ({ page, context }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await page.waitForLoadState('networkidle');
    await context.setOffline(true);
    await expect(page.getByText(interfaz.estado.sinConexion)).toBeVisible();
    await fillNames(page, 'Ángel', 'Núñez');
    await expect(preview(page)).toContainText('Ángel Núñez');
    const pdf = await downloadPdf(page, downloadButton(page));
    expect(pdf.lines).toContain('Ángel Núñez');
    expect(pdf.fileName).toBe('Certificado-EnsenaIA-Nivel1-Angel-Nunez.pdf');
    await context.setOffline(false);
  });

  test('HU-10-CA14 esqueleto «Cargando…» mientras llega la pantalla; enlace «Volver a los laboratorios» siempre', async ({ page }) => {
    await seedCompleted(page);
    await page.route(/\/assets\/CertificatePage-.*\.js$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.goto(CERT_PATH, { waitUntil: 'commit' });
    await expect(page.getByText(interfaz.estado.cargando, { exact: true })).toBeVisible();
    await expect(h1(page)).toHaveText(fmt(N.felicitacion.titulo, { nivel: 1 }));
    await expect(page.getByText(interfaz.estado.cargando, { exact: true })).toHaveCount(0);
    const back = page.getByRole('link', { name: N.volver, exact: true });
    await expect(back).toHaveAttribute('href', '/laboratorios');
    await back.click();
    await expect(page).toHaveURL(/\/laboratorios$/);
  });
});

test.describe('HU-10 Rutas: nivel no completado e inexistente', () => {
  test('HU-10-CA5 nivel 1 con menos de 3 aprobados → catálogo con aviso y sin formulario ni descarga', async ({ page }) => {
    await seedProgress(page, allApproved().slice(0, 2));
    await page.goto(CERT_PATH);
    await expect(page).toHaveURL(/\/laboratorios$/);
    await expect(page.getByText(fmt(N.avisoNoCompletado, { nivel: 1 }))).toBeVisible();
    await expect(nameField(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: /certificado/i })).toHaveCount(0);
    await expect(getCertificateLink(page)).toHaveCount(0);
  });

  test('HU-10-CA5 `/niveles/2/certificado` (Nivel 2 sin laboratorios) → catálogo con aviso del Nivel 2', async ({ page }) => {
    await seedCompleted(page);
    await page.goto('/niveles/2/certificado');
    await expect(page).toHaveURL(/\/laboratorios$/);
    await expect(page.getByText(fmt(N.avisoNoCompletado, { nivel: 2 }))).toBeVisible();
    await expect(nameField(page)).toHaveCount(0);
  });

  test('HU-10-CA5 sin progreso alguno también lleva al catálogo con aviso', async ({ page }) => {
    await page.goto(CERT_PATH);
    await expect(page).toHaveURL(/\/laboratorios$/);
    await expect(page.getByText(fmt(N.avisoNoCompletado, { nivel: 1 }))).toBeVisible();
  });

  test('HU-10-CA5 el aviso desaparece al volver al catálogo por un enlace (no es permanente)', async ({ page }) => {
    await page.goto(CERT_PATH);
    await expect(page.getByText(fmt(N.avisoNoCompletado, { nivel: 1 }))).toBeVisible();
    await page.getByRole('link', { name: interfaz.comun.volverAlInicio }).click();
    await page.goto('/laboratorios');
    await expect(h1(page)).toHaveText(L.titulo);
    await expect(page.getByText(fmt(N.avisoNoCompletado, { nivel: 1 }))).toHaveCount(0);
  });

  for (const bad of ['99', 'abc', '0', '-1', '1.5', '01x']) {
    test(`HU-10-CA11 /niveles/${bad}/certificado → página no encontrada (P8), no error inesperado`, async ({ page }) => {
      await seedCompleted(page);
      await page.goto(`/niveles/${bad}/certificado`);
      await expect(h1(page)).toHaveText(interfaz.noEncontrada.general.titulo);
      await expect(page).toHaveTitle(interfaz.comun.tituloPagina.noEncontrada);
      await expect(page.getByText(interfaz.errorInesperado.titulo)).toHaveCount(0);
      await expect(nameField(page)).toHaveCount(0);
    });
  }
});

test.describe('HU-10 Vista ampliada, diseño y accesibilidad', () => {
  test('HU-10-CA15 foco en el h1, título de pestaña, autocomplete y botones de 44 px o más', async ({ page }) => {
    await seedCompleted(page);
    await page.goto('/laboratorios');
    await getCertificateLink(page).click();
    await expect(page).toHaveURL(new RegExp(`${CERT_PATH}$`));
    await expect(h1(page)).toBeFocused();
    await expect(page).toHaveTitle(fmt(interfaz.comun.tituloPagina.certificado, { nivel: 1 }));
    await expect(page.getByRole('heading', { level: 2, name: F.titulo })).toBeVisible();
    await fillNames(page, 'Ana', 'Pérez');
    expect((await downloadButton(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await zoomButton(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await nameField(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });

  test('HU-10-CA15 una columna en celular y dos en escritorio (formulario a la izquierda, vista previa a la derecha)', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    const form = (await nameField(page).boundingBox())!;
    const sheet = (await preview(page).boundingBox())!;
    if ((page.viewportSize()?.width ?? 0) >= 1024) {
      expect(sheet.x).toBeGreaterThan(form.x + form.width);
      expect(sheet.width).toBeGreaterThan(form.width);
    } else {
      expect(sheet.y).toBeGreaterThan(form.y);
      expect(Math.abs(sheet.x - form.x)).toBeLessThan(40);
    }
    // D-22 d: «Ver más grande» está en todos los anchos (la función no depende del mouse).
    await expect(zoomButton(page)).toBeVisible();
  });

  test('HU-10-CA15 «Ver más grande»: diálogo con foco en «Cerrar», foco atrapado, Esc y «Cerrar» devuelven el foco', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await fillNames(page, 'Ana', 'Pérez');
    await zoomButton(page).click();
    const dialog = page.getByRole('dialog', { name: F.vistaPrevia.ampliadaEtiqueta });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog).toContainText(fmt(F.vistaPrevia.seIncluye, { total: 3 }));
    const close = dialog.getByRole('button', { name: F.vistaPrevia.cerrar, exact: true });
    await expect(close).toBeFocused();
    expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const zoomed = page.getByTestId('certificate-preview-zoomed');
    await expect(zoomed).toContainText('Ana Pérez');
    await expectZoomedSheetSize(page);
    // Foco atrapado: Tab pasa por el área desplazable y vuelve a «Cerrar»; Mayús+Tab al revés.
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('region', { name: F.vistaPrevia.ampliadaEtiqueta })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(close).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByRole('region', { name: F.vistaPrevia.ampliadaEtiqueta })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(close).toBeFocused();
    // Esc cierra y devuelve el foco.
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(zoomButton(page)).toBeFocused();
    // «Cerrar» también.
    await zoomButton(page).click();
    await dialog.getByRole('button', { name: F.vistaPrevia.cerrar, exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(zoomButton(page)).toBeFocused();
    await noOverflow(page);
  });

  test('HU-10-CA15 «Ver más grande» sigue disponible con el certificado ya emitido', async ({ page }) => {
    await seedIssued(page, ISSUED);
    await page.goto(CERT_PATH);
    await zoomButton(page).click();
    await expect(page.getByTestId('certificate-preview-zoomed')).toContainText(ISSUED.codigo);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('D-22 doble clic sobre la vista previa abre la vista ampliada; doble clic sobre la hoja ampliada la cierra', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await expect(preview(page)).toHaveCSS('cursor', 'zoom-in');
    await preview(page).dblclick();
    const dialog = page.getByRole('dialog', { name: F.vistaPrevia.ampliadaEtiqueta });
    await expect(dialog).toBeVisible();
    const zoomed = page.getByTestId('certificate-preview-zoomed');
    await expect(zoomed).toHaveCSS('cursor', 'zoom-out');
    await expectZoomedSheetSize(page);
    await zoomed.dblclick();
    await expect(dialog).toHaveCount(0);
    await expect(zoomButton(page)).toBeFocused();
    await noOverflow(page);
  });

  test('HU-13-CA13 vista ampliada: textos solo para lectores, «Cerrar» abajo a la derecha y página sin desplazamiento', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await zoomButton(page).click();
    const dialog = page.getByRole('dialog', { name: F.vistaPrevia.ampliadaEtiqueta });
    await expect(dialog).toBeVisible();
    // Título y «Se va a incluir…» siguen en el árbol de accesibilidad, pero ocultos a la vista (1 × 1 px recortado).
    const title = dialog.getByRole('heading', { level: 2, name: F.vistaPrevia.ampliadaEtiqueta });
    const description = dialog.getByText(fmt(F.vistaPrevia.seIncluye, { total: 3 }), { exact: true });
    for (const hidden of [title, description]) {
      const box = (await hidden.boundingBox())!;
      expect(box.width).toBeLessThanOrEqual(1);
      expect(box.height).toBeLessThanOrEqual(1);
    }
    await expect(dialog).toHaveAccessibleDescription(fmt(F.vistaPrevia.seIncluye, { total: 3 }));
    // «Cerrar» debajo de la hoja, alineado a la derecha del diálogo, ≥ 44 × 44 px y con el foco inicial.
    const close = dialog.getByRole('button', { name: F.vistaPrevia.cerrar, exact: true });
    await expect(close).toBeFocused();
    const area = dialog.getByRole('region', { name: F.vistaPrevia.ampliadaEtiqueta });
    const dialogBox = (await dialog.boundingBox())!;
    const areaBox = (await area.boundingBox())!;
    const closeBox = (await close.boundingBox())!;
    expect(closeBox.y).toBeGreaterThanOrEqual(areaBox.y + areaBox.height);
    expect(Math.abs(closeBox.x + closeBox.width - (areaBox.x + areaBox.width))).toBeLessThanOrEqual(2);
    expect(closeBox.x).toBeGreaterThan(dialogBox.x + dialogBox.width / 2);
    expect(closeBox.width).toBeGreaterThanOrEqual(44);
    expect(closeBox.height).toBeGreaterThanOrEqual(44);
    // A-5: con el diálogo abierto la página de atrás no se desplaza; al cerrar se restaura.
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });

  test('HU-13-CA12 en celular la hoja ampliada queda arriba, sin blanco de más; en escritorio, completa y centrada', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await zoomButton(page).click();
    const dialog = page.getByRole('dialog', { name: F.vistaPrevia.ampliadaEtiqueta });
    const area = dialog.getByRole('region', { name: F.vistaPrevia.ampliadaEtiqueta });
    const zoomed = page.getByTestId('certificate-preview-zoomed');
    await expectZoomedSheetSize(page);
    const viewport = page.viewportSize()!;
    const dialogBox = (await dialog.boundingBox())!;
    const areaBox = (await area.boundingBox())!;
    const sheetBox = (await zoomed.boundingBox())!;
    if (isMobile(page)) {
      // Hoja pegada arriba a la izquierda del área y el área ajustada al alto de la hoja (+ barra de desplazamiento).
      expect(Math.abs(sheetBox.y - areaBox.y)).toBeLessThanOrEqual(2);
      expect(Math.abs(sheetBox.x - areaBox.x)).toBeLessThanOrEqual(2);
      expect(areaBox.height - sheetBox.height).toBeLessThanOrEqual(24);
      // El diálogo va arriba y toma el alto de su contenido (no toda la pantalla).
      expect(dialogBox.y).toBeLessThanOrEqual(20);
      expect(dialogBox.y + dialogBox.height).toBeLessThan(viewport.height - 40);
    } else {
      // D-22 sin cambios: diálogo casi a pantalla completa y la hoja centrada en el área.
      expect(dialogBox.height).toBeGreaterThan(viewport.height - 40);
      const left = sheetBox.x - areaBox.x;
      const right = areaBox.x + areaBox.width - (sheetBox.x + sheetBox.width);
      expect(Math.abs(left - right)).toBeLessThanOrEqual(3);
    }
    await noOverflow(page);
  });

  test('HU-13-CA12 en celular horizontal la hoja ampliada entra con desplazamiento propio y «Cerrar» visible', async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await zoomButton(page).click();
    const dialog = page.getByRole('dialog', { name: F.vistaPrevia.ampliadaEtiqueta });
    const close = dialog.getByRole('button', { name: F.vistaPrevia.cerrar, exact: true });
    await expect(close).toBeInViewport({ ratio: 1 });
    const dialogBox = (await dialog.boundingBox())!;
    expect(dialogBox.y + dialogBox.height).toBeLessThanOrEqual(375);
    expect(Math.round((await page.getByTestId('certificate-preview-zoomed').boundingBox())!.width)).toBe(640);
    await noOverflow(page);
  });

  for (const width of [320, 375, 768, 1280]) {
    test(`HU-09-CA6 / HU-10-CA15 a ${width} px sin scroll horizontal (formulario, con errores, emitido, éxito y catálogo)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await seedCompleted(page);
      await page.goto('/laboratorios');
      await noOverflow(page);
      await page.goto(CERT_PATH);
      await noOverflow(page);
      await downloadButton(page).click({ force: true });
      await expect(page.getByText(F.errores.nombreVacio)).toBeVisible();
      await noOverflow(page);
      await fillNames(page, 'A'.repeat(40), 'Ñ'.repeat(40));
      await noOverflow(page);
      await downloadPdf(page, downloadButton(page));
      await noOverflow(page);
      await page.reload();
      await noOverflow(page);
      await changeName(page).click();
      await noOverflow(page);
      await page.goto('/laboratorios');
      await noOverflow(page);
    });
  }

  test('HU-10-CA15 con zoom del texto al 200 % (ventana de 640 px) no hay scroll horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 800 });
    await seedIssued(page, ISSUED);
    await page.goto(CERT_PATH);
    await noOverflow(page);
  });

  test('HU-10 los textos visibles del certificado salen de content/ (el PDF también)', async ({ page }) => {
    await seedCompleted(page);
    await page.goto(CERT_PATH);
    await expect(page.getByText(F.intro, { exact: true })).toBeVisible();
    await expect(page.getByText(F.ayudaCampos, { exact: true })).toBeVisible();
    await expect(page.getByText(F.privacidad, { exact: true })).toBeVisible();
    await expect(page.getByText(CERT.formulario.vistaPrevia.notaReducida, { exact: true })).toBeVisible();
  });
});
