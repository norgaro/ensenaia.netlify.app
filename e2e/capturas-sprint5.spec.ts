import { copyFileSync, mkdirSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { test, expect, lab1, h1, interfaz } from './helpers';
import { CERT_PATH, downloadButton, downloadPdf, fillNames, seedCompleted, zoomButton } from './certificado-helpers';

// Capturas del Sprint 5 para el manual (solo Chrome). Se generan con: npm run capturas
// El ejemplar del PDF del certificado se copia aquí (y no en cada corrida de la suite normal).
const DIR = 'docs/sprints/sprint-05/capturas';

type Scene = { name: string; size?: { width: number; height: number }; run: (page: Page) => Promise<void>; fit?: boolean };

const openZoom = async (page: Page) => {
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await fillNames(page, 'María José', 'Núñez Güemes');
  await zoomButton(page).click();
  await page.getByRole('dialog').waitFor();
};

const scenes: Scene[] = [
  { name: 'certificado-ampliado', run: openZoom },
  { name: 'certificado-ampliado-horizontal', size: { width: 667, height: 375 }, run: openZoom },
  { name: 'certificado-ampliado-zoom200', size: { width: 640, height: 400 }, run: openZoom },
  {
    name: 'catalogo',
    fit: true,
    run: async (page) => { await page.goto('/laboratorios'); await h1(page).waitFor(); },
  },
  {
    name: 'catalogo-zoom200',
    size: { width: 640, height: 400 },
    run: async (page) => { await page.goto('/laboratorios'); await h1(page).waitFor(); },
  },
  {
    name: 'video-ventana-baja',
    size: { width: 0, height: 400 },
    run: async (page) => {
      await page.goto(`/laboratorios/${lab1.id}`);
      await expect(page.locator('iframe')).toHaveCount(1);
      await expect(page.getByText(interfaz.video.cargando)).toHaveCount(0);
    },
  },
  {
    name: 'certificado-formulario-zoom200',
    size: { width: 640, height: 400 },
    run: async (page) => { await seedCompleted(page); await page.goto(CERT_PATH); await downloadButton(page).waitFor(); },
  },
];

for (const scene of scenes) {
  test(`@captura sprint5 ${scene.name}`, async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('chrome'), 'solo Chrome');
    const width = info.project.name.endsWith('375') ? 375 : 1280;
    const isFixedSize = scene.size && scene.size.width > 0;
    // Las variantes de tamaño fijo se sacan una sola vez (en el proyecto de 1280).
    test.skip(Boolean(isFixedSize) && width === 375, 'tamaño fijo: solo se saca en el proyecto de 1280');
    await page.setViewportSize(scene.size ? { width: scene.size.width || width, height: scene.size.height } : { width, height: 800 });
    await scene.run(page);
    if (scene.fit) {
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width, height: Math.max(height, 667) });
    }
    const suffix = isFixedSize ? '' : `-${width}`;
    await page.screenshot({ path: `${DIR}/${scene.name}${suffix}.png` });
  });
}

test('@captura sprint5 ejemplar del PDF del certificado', async ({ page }, info) => {
  test.skip(info.project.name !== 'chrome-1280', 'solo Chrome de escritorio');
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await fillNames(page, 'María José', 'Núñez Güemes');
  const pdf = await downloadPdf(page, downloadButton(page));
  mkdirSync(DIR, { recursive: true });
  copyFileSync(pdf.path, `${DIR}/${pdf.fileName}`);
});
