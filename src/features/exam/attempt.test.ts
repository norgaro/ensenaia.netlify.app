// Intento de examen: mezcla, respuestas, navegación y corrección (HU-07-CA3, CA4, CA6; HU-08-CA2).
import { describe, expect, it } from 'vitest';
import type { Lab } from '@/content/schemas.ts';
import { seededRandom } from '@/lib/shuffle.ts';
import { realContent } from '@/test/renderApp.tsx';
import {
  answerQuestion,
  createAttempt,
  currentQuestion,
  goToNext,
  goToPrevious,
  gradeAttempt,
  isComplete,
  isCurrentAnswered,
  isLastQuestion,
  type ExamAttempt,
} from './attempt.ts';

const labs = realContent().laboratorios ?? [];
const lab = labs[0] as Lab;

const questionOrder = (attempt: ExamAttempt) => attempt.questions.map((q) => q.id);
const optionOrders = (attempt: ExamAttempt) => attempt.questions.map((q) => q.opciones.map((o) => o.id).join(''));

/** Responde todas las preguntas: las primeras `correct` bien y el resto mal. */
function answerAll(attempt: ExamAttempt, correct: number): ExamAttempt {
  return attempt.questions.reduce((acc, question, index) => {
    const wrong = question.opciones.find((option) => option.id !== question.correcta);
    const optionId = index < correct ? question.correcta : (wrong?.id ?? '');
    return answerQuestion(acc, question.id, optionId);
  }, attempt);
}

describe('createAttempt (HU-07-CA4)', () => {
  it('mezcla preguntas y opciones de forma determinista con el generador inyectado', () => {
    const a = createAttempt(lab, seededRandom(1));
    const b = createAttempt(lab, seededRandom(1));
    expect(questionOrder(a)).toEqual(questionOrder(b));
    expect(optionOrders(a)).toEqual(optionOrders(b));
  });

  it('dos intentos con distinto aleatorio dan órdenes distintos', () => {
    const first = createAttempt(lab, seededRandom(1));
    const second = createAttempt(lab, seededRandom(2));
    expect(questionOrder(first)).not.toEqual(questionOrder(second));
    expect(optionOrders(first)).not.toEqual(optionOrders(second));
  });

  it('conserva todas las preguntas, sus opciones y la correcta; empieza en la 1 sin respuestas', () => {
    const attempt = createAttempt(lab, seededRandom(3));
    expect([...questionOrder(attempt)].sort()).toEqual(lab.examen.preguntas.map((q) => q.id).sort());
    for (const question of attempt.questions) {
      const original = lab.examen.preguntas.find((q) => q.id === question.id);
      expect(question.correcta).toBe(original?.correcta);
      expect([...question.opciones].sort((x, y) => x.id.localeCompare(y.id))).toEqual(
        [...(original?.opciones ?? [])].sort((x, y) => x.id.localeCompare(y.id)),
      );
    }
    expect(attempt.current).toBe(0);
    expect(attempt.answers).toEqual({});
    expect(attempt.labId).toBe(lab.id);
  });

  it('no modifica el contenido original', () => {
    const before = JSON.stringify(lab);
    createAttempt(lab, seededRandom(9));
    expect(JSON.stringify(lab)).toBe(before);
  });
});

describe('respuestas y navegación', () => {
  it('HU-07-CA3: sin respuesta no avanza; elegir no avanza solo', () => {
    let attempt = createAttempt(lab, seededRandom(4));
    expect(isCurrentAnswered(attempt)).toBe(false);
    expect(goToNext(attempt)).toBe(attempt);
    const question = currentQuestion(attempt);
    attempt = answerQuestion(attempt, question.id, question.opciones[0]?.id ?? '');
    expect(attempt.current).toBe(0);
    expect(isCurrentAnswered(attempt)).toBe(true);
    expect(goToNext(attempt).current).toBe(1);
  });

  it('ignora opciones o preguntas inexistentes y la misma respuesta repetida', () => {
    const attempt = createAttempt(lab, seededRandom(4));
    const question = currentQuestion(attempt);
    expect(answerQuestion(attempt, question.id, 'no-existe')).toBe(attempt);
    expect(answerQuestion(attempt, 'no-existe', 'a')).toBe(attempt);
    const answered = answerQuestion(attempt, question.id, question.correcta);
    expect(answerQuestion(answered, question.id, question.correcta)).toBe(answered);
  });

  it('HU-07-CA6: «Anterior» conserva las respuestas y permite cambiarlas; el orden no cambia', () => {
    let attempt = createAttempt(lab, seededRandom(5));
    const order = questionOrder(attempt);
    const [q1, q2] = attempt.questions;
    if (q1 === undefined || q2 === undefined) throw new Error('faltan preguntas');
    attempt = goToNext(answerQuestion(attempt, q1.id, q1.correcta));
    attempt = answerQuestion(attempt, q2.id, q2.correcta);
    attempt = goToPrevious(attempt);
    expect(attempt.current).toBe(0);
    expect(attempt.answers[q1.id]).toBe(q1.correcta);
    const other = q1.opciones.find((o) => o.id !== q1.correcta)?.id ?? '';
    attempt = goToNext(answerQuestion(attempt, q1.id, other));
    expect(attempt.answers).toEqual({ [q1.id]: other, [q2.id]: q2.correcta });
    expect(questionOrder(attempt)).toEqual(order);
    expect(goToPrevious(goToPrevious(attempt)).current).toBe(0);
  });

  it('en la última pregunta no se pasa de largo', () => {
    let attempt = answerAll(createAttempt(lab, seededRandom(6)), lab.examen.preguntas.length);
    while (!isLastQuestion(attempt)) attempt = goToNext(attempt);
    expect(attempt.current).toBe(lab.examen.preguntas.length - 1);
    expect(goToNext(attempt)).toBe(attempt);
    expect(isComplete(attempt)).toBe(true);
  });
});

describe('gradeAttempt (HU-08-CA1, CA2, CA5)', () => {
  it('todas bien: 100 %, aprobado, sin errores', () => {
    const score = gradeAttempt(answerAll(createAttempt(lab, seededRandom(7)), 99));
    expect(score).toMatchObject({ correct: score.total, percent: 100, passed: true, mistakes: [] });
  });

  it('lista solo las incorrectas, con su número en el intento, mi respuesta y la correcta', () => {
    const attempt = answerAll(createAttempt(lab, seededRandom(8)), 2);
    const score = gradeAttempt(attempt);
    expect(score.correct).toBe(2);
    expect(score.mistakes).toHaveLength(score.total - 2);
    const first = score.mistakes[0];
    const question = attempt.questions[2];
    expect(first?.number).toBe(3);
    expect(first?.question.id).toBe(question?.id);
    expect(first?.chosenText).toBe(question?.opciones.find((o) => o.id === attempt.answers[question.id])?.texto);
    expect(first?.correctText).toBe(question?.opciones.find((o) => o.id === question.correcta)?.texto);
  });

  it.each([
    [5, 4],
    [6, 5],
    [7, 5],
    [8, 6],
  ])('con %i preguntas aprueba desde %i correctas', (total, required) => {
    const questions = [...lab.examen.preguntas, ...labs.flatMap((l) => l.examen.preguntas)]
      .map((q, index) => ({ ...q, id: `p-${index}` }))
      .slice(0, total);
    const custom: Lab = { ...lab, examen: { preguntas: questions } };
    const pass = gradeAttempt(answerAll(createAttempt(custom, seededRandom(1)), required));
    const fail = gradeAttempt(answerAll(createAttempt(custom, seededRandom(1)), required - 1));
    expect(pass).toMatchObject({ total, required, passed: true });
    expect(fail).toMatchObject({ total, required, passed: false });
  });

  it('una pregunta sin responder cuenta como incorrecta', () => {
    const score = gradeAttempt(createAttempt(lab, seededRandom(1)));
    expect(score.correct).toBe(0);
    expect(score.mistakes[0]?.chosenText).toBe('');
  });
});
