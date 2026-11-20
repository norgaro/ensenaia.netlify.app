import type { Page } from '@playwright/test';
import { test, interfaz, labs, lab1, seedProgress } from './helpers';
import {
  questionsOf, openExamFromLab, currentQuestion, choose, takeExam, examNext, examExit, counter, requiredFor, labPath, LB, R,
} from './examen-helpers';

// Capturas del Sprint 3 para el manual (solo Chrome). Se generan con: npm run capturas
const DIR = 'docs/sprints/sprint-03/capturas';
const TOTAL = questionsOf(lab1).length;
const REQUIRED = requiredFor(TOTAL);

async function shot(page: Page, name: string, width: number) {
  // Se agranda la ventana al alto del contenido para que nada quede tapado.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width, height: Math.max(height, 667) });
  await page.screenshot({ path: `${DIR}/${name}-${width}.png` });
}

const scenes: { name: string; run: (page: Page) => Promise<void> }[] = [
  { name: 'examen-pregunta-1', run: async (page) => openExamFromLab(page, lab1) },
  {
    name: 'examen-opcion-elegida',
    run: async (page) => {
      await openExamFromLab(page, lab1);
      await choose(page, await currentQuestion(page, lab1), 'correct');
    },
  },
  {
    name: 'examen-pregunta-2-anterior',
    run: async (page) => {
      await openExamFromLab(page, lab1);
      await choose(page, await currentQuestion(page, lab1), 'correct');
      await examNext(page).click();
      await counter(page, 2, TOTAL).waitFor();
    },
  },
  {
    name: 'examen-ultima-pregunta',
    run: async (page) => {
      await openExamFromLab(page, lab1);
      for (let i = 1; i < TOTAL; i++) {
        await choose(page, await currentQuestion(page, lab1), 'correct');
        await examNext(page).click();
        await counter(page, i + 1, TOTAL).waitFor();
      }
      await choose(page, await currentQuestion(page, lab1), 'correct');
    },
  },
  {
    name: 'examen-salir-dialogo',
    run: async (page) => {
      await openExamFromLab(page, lab1);
      await choose(page, await currentQuestion(page, lab1), 'correct');
      await examExit(page).click();
      await page.getByRole('dialog').waitFor();
    },
  },
  {
    name: 'resultado-aprobado',
    run: async (page) => {
      await openExamFromLab(page, lab1);
      await takeExam(page, lab1, REQUIRED);
    },
  },
  {
    name: 'resultado-todas-bien',
    run: async (page) => {
      await openExamFromLab(page, lab1);
      await takeExam(page, lab1, TOTAL);
    },
  },
  {
    name: 'resultado-no-aprobado',
    run: async (page) => {
      await openExamFromLab(page, lab1);
      await takeExam(page, lab1, REQUIRED - 1);
    },
  },
  {
    name: 'resultado-mejor-nota-sigue',
    run: async (page) => {
      await seedProgress(page, [{ id: lab1.id, aprobado: true, nota: 100 }]);
      await page.goto(labPath(lab1));
      await page.getByRole('link', { name: LB.aprobado.botonRepetir }).click();
      await counter(page, 1, TOTAL).waitFor();
      await takeExam(page, lab1, REQUIRED - 1);
    },
  },
  {
    name: 'laboratorio-aprobado',
    run: async (page) => {
      await seedProgress(page, [{ id: lab1.id, aprobado: true, nota: 86 }]);
      await page.goto(labPath(lab1));
      await page.getByText(LB.aprobado.botonRepetir).waitFor();
    },
  },
  {
    name: 'resultado-aviso-recarga',
    run: async (page) => {
      await openExamFromLab(page, lab1);
      await takeExam(page, lab1, REQUIRED);
      await page.reload();
      await page.getByText(R.noDisponible).waitFor();
    },
  },
  {
    name: 'catalogo-uno-de-tres',
    run: async (page) => {
      await seedProgress(page, [{ id: labs[0].id, aprobado: true, nota: 86 }, { id: labs[1].id }, { id: labs[2].id }]);
      await page.goto('/laboratorios');
      await page.getByRole('heading', { level: 1 }).waitFor();
    },
  },
  {
    name: 'catalogo-tres-aprobados-activar',
    run: async (page) => {
      await seedProgress(page, labs.map((l) => ({ id: l.id, aprobado: true, nota: 90 })));
      await page.goto('/laboratorios');
      await page.getByRole('link', { name: interfaz.laboratorios.nivelDisponible.botonActivar }).waitFor();
    },
  },
];

for (const scene of scenes) {
  test(`@captura sprint3 ${scene.name}`, async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('chrome'), 'solo Chrome');
    const width = info.project.name.endsWith('375') ? 375 : 1280;
    await page.setViewportSize({ width, height: 800 });
    await scene.run(page);
    await shot(page, scene.name, width);
  });
}
