// Utilidades de los E2E del examen (Sprint 3). Las preguntas y las respuestas correctas se leen del
// JSON del laboratorio: los tests no dependen del texto ni de la cantidad exacta de preguntas.
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Locator, Page } from '@playwright/test';
import { expect, fmt, h1, interfaz, niveles, seedProgress } from './helpers';

export const X = interfaz.examen;
export const R = interfaz.resultado;
export const LB = interfaz.laboratorio;
export const CAT = interfaz.laboratorios;

export const questionsOf = (lab: any): any[] => lab.examen.preguntas;
export const labPath = (lab: any): string => `/laboratorios/${lab.id}`;
export const examPath = (lab: any): string => `${labPath(lab)}/examen`;
export const resultPath = (lab: any): string => `${labPath(lab)}/resultado`;

/** Respuestas correctas mínimas para aprobar (70 %, aritmética entera: correctas × 10 ≥ total × 7). */
export const requiredFor = (total: number): number => Math.floor((total * 7 + 9) / 10);
export const percentOf = (correct: number, total: number): number => Math.round((correct / total) * 100);

export const counterText = (n: number, total: number): string => fmt(X.contador, { actual: n, total });
export const examNext = (page: Page): Locator => page.getByRole('button', { name: X.botonSiguiente, exact: true });
export const examSeeResult = (page: Page): Locator => page.getByRole('button', { name: X.botonVerResultado, exact: true });
export const examPrevious = (page: Page): Locator => page.getByRole('button', { name: X.botonAnterior, exact: true });
export const examExit = (page: Page): Locator => page.getByRole('button', { name: X.botonSalir, exact: true });
export const dialogStay = (page: Page): Locator => page.getByRole('button', { name: X.dialogoSalir.botonQuedarse });
export const dialogLeave = (page: Page): Locator => page.getByRole('button', { name: X.dialogoSalir.botonSalir });
export const counter = (page: Page, n: number, total: number): Locator =>
  page.getByText(counterText(n, total), { exact: true }).first();
export const examLinkIn = (page: Page): Locator => page.getByRole('main').getByRole('link', { name: LB.botonExamen, exact: true });

/** Progreso guardado de un laboratorio (objeto) o undefined. */
export async function savedLab(page: Page, lab: any): Promise<any> {
  const text = await page.evaluate(() => localStorage.getItem('ensenaia.progreso'));
  return text === null ? undefined : JSON.parse(text).laboratorios?.[lab.id];
}

export async function noHorizontalScroll(page: Page): Promise<void> {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}

/** Video visto en el laboratorio, entra por P4 y toca «Hacer el examen» (queda historial real). */
export async function openExamFromLab(page: Page, lab: any, extra: { id: string; aprobado?: boolean; nota?: number }[] = []): Promise<void> {
  await seedProgress(page, [{ id: lab.id }, ...extra]);
  await page.goto(labPath(lab));
  const link = page.getByRole('main').getByRole('link', { name: new RegExp(`^(${LB.botonExamen}|${LB.aprobado.botonRepetir})$`) });
  await link.click();
  await expect(page).toHaveURL(new RegExp(`${examPath(lab)}$`));
  await counter(page, 1, questionsOf(lab).length).waitFor();
}

/** Abre el examen directo por URL con el video visto. */
export async function openExamDirect(page: Page, lab: any, seed?: Parameters<typeof seedProgress>[1]): Promise<void> {
  await seedProgress(page, seed ?? [{ id: lab.id }]);
  await page.goto(examPath(lab));
  await counter(page, 1, questionsOf(lab).length).waitFor();
}

/** La pregunta que se ve ahora (el h1 es el enunciado). */
export async function currentQuestion(page: Page, lab: any): Promise<any> {
  await expect(h1(page)).toBeVisible();
  const text = ((await h1(page).innerText()) ?? '').trim();
  const q = questionsOf(lab).find((item) => item.enunciado === text);
  expect(q, `enunciado desconocido: «${text}»`).toBeDefined();
  return q;
}

/** Elige una opción: 'correct', 'wrong' (la primera incorrecta) o el id de una opción. Devuelve la opción. */
export async function choose(page: Page, q: any, which: 'correct' | 'wrong' | string): Promise<any> {
  const option = q.opciones.find((o: any) =>
    which === 'correct' ? o.id === q.correcta : which === 'wrong' ? o.id !== q.correcta : o.id === which,
  );
  const radio = page.getByRole('radio', { name: option.texto, exact: true });
  await page.locator('label').filter({ has: radio }).click();
  await expect(radio).toBeChecked();
  return option;
}

/** Recorre todo el examen con `correctCount` aciertos (las primeras) y termina. Devuelve los errores cometidos. */
export async function takeExam(page: Page, lab: any, correctCount: number): Promise<{ q: any; chosen: any }[]> {
  const total = questionsOf(lab).length;
  const mistakes: { q: any; chosen: any }[] = [];
  for (let i = 0; i < total; i++) {
    const q = await currentQuestion(page, lab);
    const right = i < correctCount;
    const chosen = await choose(page, q, right ? 'correct' : 'wrong');
    if (!right) mistakes.push({ q, chosen });
    if (i === total - 1) {
      await examSeeResult(page).click();
    } else {
      await examNext(page).click();
      await counter(page, i + 2, total).waitFor();
    }
  }
  await expect(page).toHaveURL(new RegExp(`${resultPath(lab)}$`));
  await expect(h1(page)).toHaveText(fmt(R.titulo, { tituloLaboratorio: lab.titulo }));
  return mistakes;
}

/** Lee el orden de preguntas y opciones de un intento, respondiendo la primera opción (no termina). */
export async function readOrder(page: Page, lab: any): Promise<string[]> {
  const total = questionsOf(lab).length;
  const order: string[] = [];
  for (let i = 0; i < total; i++) {
    const q = await currentQuestion(page, lab);
    const texts = await page.locator('main label').allInnerTexts();
    order.push(`${q.id}:${texts.map((t) => t.trim()).join('|')}`);
    await page.locator('main label').first().click();
    if (i < total - 1) {
      await examNext(page).click();
      await counter(page, i + 2, total).waitFor();
    }
  }
  return order;
}

/** Sale del examen con el botón y confirma el diálogo D2. */
export async function leaveExam(page: Page): Promise<void> {
  await examExit(page).click();
  await dialogLeave(page).click();
}

export const level1 = (page: Page): Locator => page.getByRole('region', { name: niveles.niveles[0].titulo });
export const level2 = (page: Page): Locator => page.getByRole('region', { name: niveles.niveles[1].titulo });
