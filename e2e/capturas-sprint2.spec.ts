import type { Page } from '@playwright/test';
import { test, interfaz, labs, lab1, h1, seedProgress } from './helpers';

// Capturas del Sprint 2 para el manual (solo Chrome). Se generan con: npm run capturas
const DIR = 'docs/sprints/sprint-02/capturas';

async function shot(page: Page, name: string, width: number) {
  // Se agranda la ventana al alto del contenido para que la barra inferior fija no tape texto.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width, height: Math.max(height, 667) });
  await page.screenshot({ path: `${DIR}/${name}-${width}.png` });
}

const scenes: { name: string; run: (page: Page, yt: import('./youtube').FakeYouTube) => Promise<void> }[] = [
  {
    name: 'catalogo-sin-avance',
    run: async (page) => {
      await page.goto('/laboratorios');
      await h1(page).waitFor();
    },
  },
  {
    name: 'catalogo-con-avance',
    run: async (page) => {
      await seedProgress(page, [{ id: labs[0].id, aprobado: true, nota: 90 }, { id: labs[1].id }]);
      await page.goto('/laboratorios');
      await h1(page).waitFor();
    },
  },
  {
    name: 'catalogo-nivel2-disponible',
    run: async (page) => {
      await seedProgress(page, labs.map((l) => ({ id: l.id, aprobado: true, nota: 90 })));
      await page.goto('/laboratorios');
      await page.getByRole('link', { name: interfaz.laboratorios.nivelDisponible.botonActivar }).waitFor();
    },
  },
  {
    name: 'planes',
    run: async (page) => {
      await page.goto('/planes');
      await h1(page).waitFor();
    },
  },
  {
    name: 'catalogo-reiniciar-dialogo',
    run: async (page) => {
      await seedProgress(page, [{ id: labs[0].id }]);
      await page.goto('/laboratorios');
      await page.getByRole('button', { name: interfaz.laboratorios.reiniciar.boton }).click();
      await page.getByRole('dialog').waitFor();
    },
  },
  {
    name: 'catalogo-datos-danados',
    run: async (page) => {
      await page.goto('/');
      await page.evaluate(() => localStorage.setItem('ensenaia.progreso', 'basura'));
      await page.goto('/laboratorios');
      await page.getByText(interfaz.laboratorios.avisos.datosDanados).waitFor();
    },
  },
  {
    name: 'laboratorio-video',
    run: async (page) => {
      await page.goto(`/laboratorios/${lab1.id}`);
      await h1(page).waitFor();
      await page.getByText(interfaz.video.cargando).waitFor({ state: 'detached' });
    },
  },
  {
    name: 'laboratorio-video-terminado',
    run: async (page, yt) => {
      await page.goto(`/laboratorios/${lab1.id}`);
      await page.getByText(interfaz.video.cargando).waitFor({ state: 'detached' });
      await yt.end();
      await page.getByText(interfaz.laboratorio.estadoVideo.terminado).waitFor();
    },
  },
  {
    name: 'laboratorio-error-video',
    run: async (page, yt) => {
      yt.scriptMode = 'fail';
      await page.goto(`/laboratorios/${lab1.id}`);
      await page.getByRole('button', { name: interfaz.video.error.botonYaLoVi }).waitFor();
    },
  },
  {
    name: 'examen-proximamente',
    run: async (page) => {
      await seedProgress(page, [{ id: lab1.id }]);
      await page.goto(`/laboratorios/${lab1.id}/examen`);
      await h1(page).waitFor();
    },
  },
  {
    name: 'laboratorio-no-encontrado',
    run: async (page) => {
      await page.goto('/laboratorios/no-existe');
      await h1(page).waitFor();
    },
  },
];

for (const scene of scenes) {
  test(`@captura sprint2 ${scene.name}`, async ({ page, yt }, info) => {
    test.skip(!info.project.name.startsWith('chrome'), 'solo Chrome');
    const width = info.project.name.endsWith('375') ? 375 : 1280;
    await page.setViewportSize({ width, height: 800 });
    await scene.run(page, yt);
    await shot(page, scene.name, width);
  });
}
