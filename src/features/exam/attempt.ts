// Intento de examen (en memoria, ux.md §8): mezcla al iniciar, respuestas, navegación y corrección.
// Funciones puras: el contexto ExamAttemptContext solo guarda el estado que devuelven.
import type { Lab, Question } from '@/content/schemas.ts';
import { shuffle, type RandomSource } from '@/lib/shuffle.ts';
import { isPassing, requiredCorrect, scorePercent } from './scoring.ts';

export interface ExamAttempt {
  labId: string;
  /** Preguntas en el orden de este intento, cada una con sus opciones ya mezcladas (fijo en el intento). */
  questions: Question[];
  /** Respuesta elegida por id de pregunta (id de opción). */
  answers: Readonly<Record<string, string>>;
  /** Posición de la pregunta que se está viendo (desde 0). */
  current: number;
}

/** Empieza un intento: mezcla preguntas y opciones (HU-07-CA4). */
export function createAttempt(lab: Lab, random: RandomSource): ExamAttempt {
  const questions = shuffle(lab.examen.preguntas, random).map((question) => ({
    ...question,
    opciones: shuffle(question.opciones, random),
  }));
  return { labId: lab.id, questions, answers: {}, current: 0 };
}

/** Pregunta que se está viendo. */
export function currentQuestion(attempt: ExamAttempt): Question {
  const question = attempt.questions[attempt.current];
  if (question === undefined) throw new Error('El intento no tiene la pregunta actual.');
  return question;
}

/** Elige (o cambia) la respuesta de una pregunta. No avanza sola (HU-07-CA3). */
export function answerQuestion(attempt: ExamAttempt, questionId: string, optionId: string): ExamAttempt {
  const question = attempt.questions.find((item) => item.id === questionId);
  if (question === undefined || !question.opciones.some((option) => option.id === optionId)) return attempt;
  if (attempt.answers[questionId] === optionId) return attempt;
  return { ...attempt, answers: { ...attempt.answers, [questionId]: optionId } };
}

/** true si la pregunta actual ya tiene respuesta. */
export function isCurrentAnswered(attempt: ExamAttempt): boolean {
  return attempt.answers[currentQuestion(attempt).id] !== undefined;
}

/** true si se está en la última pregunta. */
export function isLastQuestion(attempt: ExamAttempt): boolean {
  return attempt.current === attempt.questions.length - 1;
}

/** Pasa a la pregunta siguiente; sin respuesta o en la última no hace nada. */
export function goToNext(attempt: ExamAttempt): ExamAttempt {
  if (!isCurrentAnswered(attempt) || isLastQuestion(attempt)) return attempt;
  return { ...attempt, current: attempt.current + 1 };
}

/** Vuelve a la pregunta anterior conservando todas las respuestas (HU-07-CA6). */
export function goToPrevious(attempt: ExamAttempt): ExamAttempt {
  if (attempt.current === 0) return attempt;
  return { ...attempt, current: attempt.current - 1 };
}

/** true si todas las preguntas tienen respuesta. */
export function isComplete(attempt: ExamAttempt): boolean {
  return attempt.questions.every((question) => attempt.answers[question.id] !== undefined);
}

/** Una respuesta incorrecta, para la lista «Para repasar» (HU-08-CA2). */
export interface Mistake {
  /** Número de la pregunta en este intento (desde 1). */
  number: number;
  question: Question;
  chosenText: string;
  correctText: string;
}

export interface ExamScore {
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  /** Correctas necesarias para aprobar. */
  required: number;
  /** Incorrectas, en el orden en que se vieron. */
  mistakes: Mistake[];
}

function optionText(question: Question, optionId: string | undefined): string {
  return question.opciones.find((option) => option.id === optionId)?.texto ?? '';
}

/** Corrige el intento. Una pregunta sin responder cuenta como incorrecta. */
export function gradeAttempt(attempt: ExamAttempt): ExamScore {
  const mistakes: Mistake[] = [];
  attempt.questions.forEach((question, index) => {
    const chosen = attempt.answers[question.id];
    if (chosen === question.correcta) return;
    mistakes.push({
      number: index + 1,
      question,
      chosenText: optionText(question, chosen),
      correctText: optionText(question, question.correcta),
    });
  });
  const total = attempt.questions.length;
  const correct = total - mistakes.length;
  return {
    correct,
    total,
    percent: scorePercent(correct, total),
    passed: isPassing(correct, total),
    required: requiredCorrect(total),
    mistakes,
  };
}
