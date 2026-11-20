// Auditoría axe del Sprint 3: P5 (examen), D2 (salir del examen), P6 (resultado) y P4 aprobado.
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { test, expect, lab1, seedProgress } from './helpers';
import {
  questionsOf, openExamFromLab, currentQuestion, choose, takeExam, examNext, examExit, counter, requiredFor, dialogStay,
  labPath, LB, R,
} from './examen-helpers';

const TOTAL = questionsOf(lab1).length;
const REQUIRED = requiredFor(TOTAL);

async function audit(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
}

test('@a11y axe P5 examen, primera pregunta sin responder', async ({ page }) => {
  await openExamFromLab(page, lab1);
  await audit(page);
});

test('@a11y axe P5 examen, opción elegida y pregunta intermedia', async ({ page }) => {
  await openExamFromLab(page, lab1);
  await choose(page, await currentQuestion(page, lab1), 'correct');
  await audit(page);
  await examNext(page).click();
  await counter(page, 2, TOTAL).waitFor();
  await choose(page, await currentQuestion(page, lab1), 'wrong');
  await audit(page);
});

test('@a11y axe P5 examen, última pregunta con «Ver mi resultado»', async ({ page }) => {
  await openExamFromLab(page, lab1);
  for (let i = 1; i < TOTAL; i++) {
    await choose(page, await currentQuestion(page, lab1), 'correct');
    await examNext(page).click();
    await counter(page, i + 1, TOTAL).waitFor();
  }
  await choose(page, await currentQuestion(page, lab1), 'correct');
  await audit(page);
});

test('@a11y axe D2 diálogo «Salir del examen» abierto', async ({ page }) => {
  await openExamFromLab(page, lab1);
  await examExit(page).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(dialogStay(page)).toBeFocused();
  await audit(page);
});

test('@a11y axe P6 resultado aprobado con errores para repasar', async ({ page }) => {
  await openExamFromLab(page, lab1);
  await takeExam(page, lab1, REQUIRED);
  await audit(page);
});

test('@a11y axe P6 resultado no aprobado', async ({ page }) => {
  await openExamFromLab(page, lab1);
  await takeExam(page, lab1, 0);
  await expect(page.getByText(R.noAprobaste.titulo).first()).toBeVisible();
  await audit(page);
});

test('@a11y axe P6 resultado 100 % sin lista de repaso', async ({ page }) => {
  await openExamFromLab(page, lab1);
  await takeExam(page, lab1, TOTAL);
  await audit(page);
});

test('@a11y axe P6 no aprobado en un laboratorio que ya estaba aprobado (la mejor nota sigue)', async ({ page }) => {
  await seedProgress(page, [{ id: lab1.id, aprobado: true, nota: 100 }]);
  await page.goto(labPath(lab1));
  await page.getByRole('link', { name: LB.aprobado.botonRepetir }).click();
  await counter(page, 1, TOTAL).waitFor();
  await takeExam(page, lab1, 0);
  await audit(page);
});

test('@a11y axe P4 laboratorio aprobado con la mejor nota', async ({ page }) => {
  await seedProgress(page, [{ id: lab1.id, aprobado: true, nota: 83 }]);
  await page.goto(labPath(lab1));
  await expect(page.getByText(/83/).first()).toBeVisible();
  await audit(page);
});
