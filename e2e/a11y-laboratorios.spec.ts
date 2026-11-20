// Auditoría axe del Sprint 2: P3, P4, D1 (diálogo de reinicio), estado de error del video, P5 provisoria y P8 «laboratorio».
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect, interfaz, labs, lab1, h1, seedProgress } from './helpers';

async function audit(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
}

test('@a11y axe P3 catálogo con avance mezclado (aprobado, visto, sin iniciar) y Nivel 2 bloqueado', async ({ page }) => {
  await seedProgress(page, [{ id: labs[0].id, aprobado: true }, { id: labs[1].id }]);
  await page.goto('/laboratorios');
  await h1(page).waitFor();
  await audit(page);
});

test('@a11y axe P3 catálogo con el Nivel 2 «disponible» (3 aprobados, botón Activar)', async ({ page }) => {
  await seedProgress(page, labs.map((l) => ({ id: l.id, aprobado: true })));
  await page.goto('/laboratorios');
  await expect(page.getByRole('link', { name: interfaz.laboratorios.nivelDisponible.botonActivar })).toBeVisible();
  await audit(page);
});

test('@a11y axe P10 /planes «Próximamente»', async ({ page }) => {
  await page.goto('/planes');
  await expect(h1(page)).toHaveText(interfaz.planes.titulo);
  await audit(page);
});

test('@a11y axe P3 catálogo con avisos (datos dañados)', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('ensenaia.progreso', 'basura'));
  await page.goto('/laboratorios');
  await expect(page.getByText(interfaz.laboratorios.avisos.datosDanados)).toBeVisible();
  await audit(page);
});

test('@a11y axe P4 laboratorio con el video listo', async ({ page }) => {
  await page.goto(`/laboratorios/${lab1.id}`);
  await expect(page.getByText(interfaz.video.cargando)).toHaveCount(0);
  await audit(page);
});

test('@a11y axe P4 laboratorio con el video terminado', async ({ page, yt }) => {
  await page.goto(`/laboratorios/${lab1.id}`);
  await expect(page.getByText(interfaz.video.cargando)).toHaveCount(0);
  await yt.end();
  await expect(page.getByText(interfaz.laboratorio.estadoVideo.terminado)).toBeVisible();
  await audit(page);
});

test('@a11y axe P4 estado de error del video', async ({ page, yt }) => {
  yt.scriptMode = 'fail';
  await page.goto(`/laboratorios/${lab1.id}`);
  await expect(page.getByRole('button', { name: interfaz.video.error.botonYaLoVi })).toBeVisible();
  await audit(page);
});

test('@a11y axe D1 diálogo «Reiniciar mi progreso» abierto', async ({ page }) => {
  await page.goto('/laboratorios');
  await page.getByRole('button', { name: interfaz.laboratorios.reiniciar.boton }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await audit(page);
});

test('@a11y axe P5 provisoria «Próximamente» del examen', async ({ page }) => {
  await seedProgress(page, [{ id: lab1.id }]);
  await page.goto(`/laboratorios/${lab1.id}/examen`);
  await expect(h1(page)).toHaveText(interfaz.laboratorio.examenProximamente.titulo);
  await audit(page);
});

test('@a11y axe P8 variante «laboratorio»', async ({ page }) => {
  await page.goto('/laboratorios/no-existe');
  await expect(h1(page)).toHaveText(interfaz.noEncontrada.laboratorio.titulo);
  await audit(page);
});
