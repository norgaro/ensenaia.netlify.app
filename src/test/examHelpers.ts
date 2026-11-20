// Ayudas de test para el examen: progreso con videos vistos y responder preguntas como una persona.
import { screen } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import interfaz from '@content/interfaz.json';
import type { Lab } from '@/content/schemas.ts';
import { PROGRESS_KEY, emptyProgress, type LabProgress, type Progress } from '@/progress/progressSchema.ts';
import { createProgressStore } from '@/progress/progressStore.ts';
import { FakeStorage } from './fakeStorage.ts';

const NOW = new Date('2026-11-20T12:00:00.000Z');

/** Almacén con el progreso indicado por laboratorio (por defecto: video visto, sin intentos). */
export function storeWithLabs(labs: Record<string, Partial<LabProgress>>) {
  const laboratorios: Progress['laboratorios'] = {};
  for (const [id, partial] of Object.entries(labs)) {
    laboratorios[id] = { videoVisto: true, intentos: 0, aprobado: false, ...partial };
  }
  const storage = new FakeStorage({ [PROGRESS_KEY]: JSON.stringify({ ...emptyProgress(NOW), laboratorios }) });
  return { storage, store: createProgressStore({ storage, now: () => NOW }) };
}

/** La pregunta que se ve ahora (por su enunciado, que es el <h1>). */
export function visibleQuestion(lab: Lab) {
  const heading = screen.getByRole('heading', { level: 1 });
  const question = lab.examen.preguntas.find((item) => item.enunciado === heading.textContent);
  if (question === undefined) throw new Error(`No se encontró la pregunta «${heading.textContent ?? ''}».`);
  return question;
}

/** Elige la opción correcta o una incorrecta de la pregunta visible, sin avanzar. */
export async function choose(user: UserEvent, lab: Lab, right: boolean): Promise<void> {
  const question = visibleQuestion(lab);
  const option = question.opciones.find((item) => (item.id === question.correcta) === right);
  if (option === undefined) throw new Error('La pregunta no tiene la opción buscada.');
  await user.click(screen.getByRole('radio', { name: option.texto }));
}

/** Botón principal del examen: «Siguiente» o «Ver mi resultado». */
export function nextButton(): HTMLElement {
  return (
    screen.queryByRole('button', { name: interfaz.examen.botonSiguiente }) ??
    screen.getByRole('button', { name: interfaz.examen.botonVerResultado })
  );
}

/** Responde todo el examen: las primeras `correct` preguntas bien y el resto mal. */
export async function answerExam(user: UserEvent, lab: Lab, correct: number): Promise<void> {
  const total = lab.examen.preguntas.length;
  for (let index = 0; index < total; index += 1) {
    await choose(user, lab, index < correct);
    await user.click(nextButton());
  }
}
