import type { Page } from '@playwright/test';
import { test, interfaz, labs } from './helpers';
import { openExamFromLab, takeExam, questionsOf } from './examen-helpers';
import {
  CERT_PATH, F, downloadButton, downloadAgain, changeName, zoomButton, fillNames, seedCompleted, seedIssued, downloadPdf,
  getCertificateLink,
} from './certificado-helpers';

// Capturas del Sprint 4 para el manual (solo Chrome). Se generan con: npm run capturas
const DIR = 'docs/sprints/sprint-04/capturas';
const ISSUED = { nombre: 'María José', apellido: 'Núñez Güemes', codigo: 'EIA-N1-7K3M-Q9XD', emitidoEn: '2026-11-23T12:00:00.000Z' };

async function shot(page: Page, name: string, width: number) {
  // Se agranda la ventana al alto del contenido para que nada quede tapado.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width, height: Math.max(height, 667) });
  await page.screenshot({ path: `${DIR}/${name}-${width}.png` });
}

const scenes: { name: string; run: (page: Page) => Promise<void> }[] = [
  {
    name: 'resultado-nivel-completo',
    run: async (page) => {
      const last = labs[2];
      await openExamFromLab(page, last, [{ id: labs[0].id, aprobado: true }, { id: labs[1].id, aprobado: true }]);
      await takeExam(page, last, questionsOf(last).length);
    },
  },
  {
    name: 'catalogo-nivel-completado',
    run: async (page) => {
      await seedCompleted(page);
      await page.goto('/laboratorios');
      await getCertificateLink(page).waitFor();
    },
  },
  {
    name: 'catalogo-ver-mi-certificado',
    run: async (page) => {
      await seedIssued(page, ISSUED);
      await page.goto('/laboratorios');
      await page.getByRole('link', { name: interfaz.laboratorios.botonVerCertificado }).waitFor();
    },
  },
  {
    name: 'catalogo-aviso-nivel-no-completado',
    run: async (page) => {
      await page.goto(CERT_PATH);
      await page.getByRole('heading', { level: 1, name: interfaz.laboratorios.titulo }).waitFor();
    },
  },
  {
    name: 'certificado-formulario-vacio',
    run: async (page) => {
      await seedCompleted(page);
      await page.goto(CERT_PATH);
      await downloadButton(page).waitFor();
    },
  },
  {
    name: 'certificado-errores',
    run: async (page) => {
      await seedCompleted(page);
      await page.goto(CERT_PATH);
      await downloadButton(page).click({ force: true });
      await page.getByText(F.errores.nombreVacio).waitFor();
    },
  },
  {
    name: 'certificado-vista-previa',
    run: async (page) => {
      await seedCompleted(page);
      await page.goto(CERT_PATH);
      await fillNames(page, 'María José', 'Núñez Güemes');
      await page.getByTestId('certificate-preview').getByText('María José Núñez Güemes').waitFor();
    },
  },
  {
    name: 'certificado-exito',
    run: async (page) => {
      await seedCompleted(page);
      await page.goto(CERT_PATH);
      await fillNames(page, 'María José', 'Núñez Güemes');
      await downloadPdf(page, downloadButton(page));
      await page.getByText(F.estados.exito).waitFor();
    },
  },
  {
    name: 'certificado-ya-emitido',
    run: async (page) => {
      await seedIssued(page, ISSUED);
      await page.goto(CERT_PATH);
      await downloadAgain(page).waitFor();
    },
  },
  {
    name: 'certificado-cambiar-nombre',
    run: async (page) => {
      await seedIssued(page, ISSUED);
      await page.goto(CERT_PATH);
      await changeName(page).click();
      await page.getByText(F.cambiarNombreAyuda).waitFor();
    },
  },
  {
    name: 'certificado-ver-mas-grande',
    run: async (page) => {
      await seedCompleted(page);
      await page.goto(CERT_PATH);
      await fillNames(page, 'María José', 'Núñez Güemes');
      await zoomButton(page).click();
      await page.getByRole('dialog').waitFor();
    },
  },
];

for (const scene of scenes) {
  test(`@captura sprint4 ${scene.name}`, async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('chrome'), 'solo Chrome');
    const width = info.project.name.endsWith('375') ? 375 : 1280;
    await page.setViewportSize({ width, height: 800 });
    await scene.run(page);
    await shot(page, scene.name, width);
  });
}
