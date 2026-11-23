// Auditoría axe del Sprint 4: P7 (formulario, con errores, éxito, emitido, diálogo «Ver más grande») y P3 con nivel completado.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect, isMobile } from './helpers';
import {
  F, L, CERT_PATH, nameField, downloadButton, downloadAgain, changeName, zoomButton, fillNames, seedCompleted, seedIssued,
  downloadPdf, getCertificateLink, viewCertificateLink,
} from './certificado-helpers';

async function audit(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
}

const ISSUED = { nombre: 'Ana', apellido: 'Pérez', codigo: 'EIA-N1-7K3M-Q9XD', emitidoEn: '2026-03-05T12:00:00.000Z' };

test('@a11y axe P7 formulario vacío', async ({ page }) => {
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await expect(nameField(page)).toBeVisible();
  await audit(page);
});

test('@a11y axe P7 formulario con errores y resumen', async ({ page }) => {
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await downloadButton(page).click({ force: true });
  await expect(page.getByText(F.errores.nombreVacio)).toBeVisible();
  await audit(page);
});

test('@a11y axe P7 formulario completo con aviso de límite y carácter inválido', async ({ page }) => {
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await fillNames(page, 'A'.repeat(40), 'Pérez3');
  await expect(page.getByText(F.limiteAlcanzado)).toBeVisible();
  await expect(page.getByText(F.errores.apellidoCaracteres)).toBeVisible();
  await audit(page);
});

test('@a11y axe P7 éxito tras descargar (código visible)', async ({ page }) => {
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await fillNames(page, 'María José', 'Núñez Güemes');
  await downloadPdf(page, downloadButton(page));
  await expect(page.getByText(F.estados.exito)).toBeVisible();
  await audit(page);
});

test('@a11y axe P7 certificado ya emitido y «Cambiar mi nombre»', async ({ page }) => {
  await seedIssued(page, ISSUED);
  await page.goto(CERT_PATH);
  await expect(downloadAgain(page)).toBeVisible();
  await audit(page);
  await changeName(page).click();
  await expect(page.getByText(F.cambiarNombreAyuda)).toBeVisible();
  await audit(page);
});

test('@a11y axe P7 error al crear el PDF', async ({ page }) => {
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await page.evaluate(() => {
    URL.createObjectURL = () => {
      throw new Error('falla simulada');
    };
  });
  await fillNames(page, 'Ana', 'Pérez');
  await downloadButton(page).click();
  await expect(page.getByRole('alert').filter({ hasText: F.estados.error })).toBeVisible();
  await audit(page);
});

test('@a11y axe P7 diálogo «Ver más grande» abierto', async ({ page }) => {
  test.skip(!isMobile(page), 'El botón solo existe en celular y tablet');
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await fillNames(page, 'Ana', 'Pérez');
  await zoomButton(page).click();
  await expect(page.getByRole('dialog', { name: F.vistaPrevia.ampliadaEtiqueta })).toBeVisible();
  await audit(page);
});

test('@a11y axe P3 catálogo con el nivel completado («Obtener mi certificado»)', async ({ page }) => {
  await seedCompleted(page);
  await page.goto('/laboratorios');
  await expect(getCertificateLink(page)).toBeVisible();
  await expect(page.getByText(L.nivelCompletado, { exact: true })).toBeVisible();
  await audit(page);
});

test('@a11y axe P3 catálogo con el certificado emitido («Ver mi certificado») y aviso de nivel no completado', async ({ page }) => {
  await seedIssued(page, ISSUED);
  await page.goto('/laboratorios');
  await expect(viewCertificateLink(page)).toBeVisible();
  await audit(page);
  // Con el aviso de redirección (nivel 2 no completado).
  await page.goto('/niveles/2/certificado');
  await expect(page).toHaveURL(/\/laboratorios$/);
  await audit(page);
});
